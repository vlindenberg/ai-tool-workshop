# Database plan: accounts, wardrobe and looks in Supabase

Written before anything is applied. "RLS" (Row Level Security) is the database's own lock on every
table: each rule below says who may read or change a row, and the database enforces it no matter
what the app asks for.

## Stage 1: what the app stores today, and who should see it

| Feature (where in the code) | What it stores today | Where | Who should see it |
| --- | --- | --- | --- |
| Wardrobe pieces (`src/routes/index.tsx`, `lib/wardrobe.ts`) | photo, category (tops, bottoms, dresses, outerwear, shoes, accessories), optional name, "where it's from" note, sample flag, date added | IndexedDB `pieces` | Only the owner, **except** pieces worn in a look they published: anyone can see that piece's photo, name and where it's from (that's what the look page shows) |
| Sample pieces ("See how it works") | the six drawn samples, copied into your pieces with `sample` set | IndexedDB `pieces` | Only the owner |
| Saved looks (Save look on the figure) | name, occasion, which piece is in each slot (top, bottom, dress, layer, shoes, extra), date | IndexedDB `outfits` | Only the owner while unpublished |
| Publishing (Save & publish, Publish/Unpublish on Profile) | published flag and date on the look | IndexedDB `outfits` | Everyone, once published; back to owner-only when unpublished |
| Profile (`routes/profile.tsx`, `lib/profile.ts`) | name, handle, bio | localStorage | Everyone (it's shown on published looks) |
| Likes (heart on a look) | the set of look ids you liked | localStorage | Who liked what: only you. How many likes a published look has: everyone |
| Following (Follow button, Following feed) | the handles you follow | localStorage | Who you follow: only you. How many followers someone has: everyone |
| Folders (Save to folder, Profile tabs) | folder names, and the looks in each (yours or anyone's, incl. demo) | localStorage | Only you |
| Measurements (`MeasurementsPanel`, `lib/body.ts`) | height, bust, waist, hips (cm) and your cm/in choice | localStorage | Only you. `PRODUCT.md` promises they stay on your device (decision below) |
| Demo community (`lib/community.ts`, `lib/garments.ts`) | six made-up people, twelve looks | code + `public/samples` | Stays in the code, still labelled demo. You can still like, follow, and file demo looks |

## Stage 2: the tables

Every table has RLS switched on. `you` below means the signed-in person (`auth.uid()`).
Ids are random UUIDs. Deleting your account deletes everything you own (cascade).

### `profiles` — one per account, public
| column | type | notes |
| --- | --- | --- |
| id | uuid, primary key | = the account id (`auth.users.id`) |
| handle | text, unique | lowercase letters, numbers, dots, up to 24 |
| name | text | up to 40 |
| bio | text | up to 80 |
| followers_count | int | kept up to date by the database; nobody can type it in |
| created_at | timestamptz | |

Created automatically when someone signs up (name from the sign-up form, handle made from it, with a
number added if it's taken).
- **Read:** everyone.
- **Change:** only your own row, and only name, handle, bio.
- **Create / delete:** done by sign-up and account deletion, not by the app.

### `pieces` — your clothes, private
| column | type | notes |
| --- | --- | --- |
| id | uuid, primary key | |
| owner_id | uuid → profiles.id | |
| category | text | one of the six categories |
| image_path | text | where the photo is in Storage: `<your id>/<piece id>.jpg` |
| label | text, optional | |
| from_note | text, optional | "where it's from", up to 60, in your words, never a link |
| back_image_path | text, optional | a photo of the piece's back (`<your id>/...`), shown when the figure turns around |
| is_sample | boolean | |
| created_at | timestamptz | |

- **Read:** you, for your own. Anyone else only if the piece is in one of your **published** looks.
- **Add / change / delete:** only you, only your own.

### `looks` — saved outfits, private until published
| column | type | notes |
| --- | --- | --- |
| id | uuid, primary key | |
| owner_id | uuid → profiles.id | |
| name | text | up to 60 |
| occasion | text, optional | one of the seven occasions |
| published | boolean | |
| published_at | timestamptz, optional | |
| likes_count | int | kept by the database |
| created_at | timestamptz | |

- **Read:** you, for your own; everyone, for published ones.
- **Add / change / delete:** only you, only your own (you can't edit the like count).

### `look_pieces` — which piece is in which slot of a look
| column | type | notes |
| --- | --- | --- |
| look_id | uuid → looks.id | primary key with slot |
| slot | text | top, bottom, dress, layer, shoes, extra |
| piece_id | uuid → pieces.id | deleting a piece takes it out of its looks |

- **Read:** whoever can read the look.
- **Add / change / delete:** only you, and only your own pieces into your own looks.

### `likes` — private list, public count
| column | type | notes |
| --- | --- | --- |
| user_id | uuid → profiles.id | |
| look_id | uuid → looks.id, optional | a real look |
| demo_look_id | text, optional | a demo look (`c1`…`c12`) |
| created_at | timestamptz | |

Exactly one of `look_id` / `demo_look_id` is filled. You can only like looks you can see.
- **Read / add / delete:** only your own rows. Others see only the count on the look.

### `follows` — private list, public count
| column | type | notes |
| --- | --- | --- |
| follower_id | uuid → profiles.id | |
| followee_id | uuid → profiles.id, optional | a real person |
| demo_handle | text, optional | a demo person |
| created_at | timestamptz | |

Exactly one of the two is filled; you can't follow yourself.
- **Read / add / delete:** only your own rows. Others see only the follower count.

### `folders` and `folder_items` — private
`folders`: id, owner_id, name (up to 40), created_at.
`folder_items`: folder_id, look_id (real look, optional) or demo_look_id (optional), added_at.
- **Everything:** only you, only your own. You can file your own looks and published looks.
  If someone later unpublishes a look you filed, it disappears from your folder view.

### `measurements` — private (only if you choose to sync them, see decision 3)
user_id (primary key → profiles.id), height, bust, waist, hips (cm), unit (`cm`/`in`), updated_at.
- **Everything:** only you. Nobody else, ever. Other people's looks are drawn on the standard figure.

### Storage bucket `piece-photos` — private
- Photos live at `<your id>/<piece id>.jpg`, JPEG/PNG/WebP, up to 5 MB.
- **Upload / replace / delete:** only inside your own folder.
- **View:** you, for your own folder; anyone, for a photo of a piece in a published look.
- The app shows photos through short-lived signed links, so the bucket itself is never public.

## What was applied
Migrations in `supabase/migrations/` (applied to project `vmlfgeymaeljrznwoecq`):
1. `…_wardrobe_schema.sql`: the tables, triggers and RLS rules above.
2. `…_piece_photos_storage.sql`: the private `piece-photos` bucket and its folder rules.
3. `…_fix_piece_policy_recursion.sql`: the "pieces in published looks" rule now asks a small helper
   (`private.piece_in_published_look`) instead of re-entering the look rules, which Postgres refused as a loop.
   The helper sits in a `private` schema the API doesn't expose.
4. `…_piece_back_photos.sql`: optional back photo per piece; back photos of pieces in published looks
   are viewable like front photos.

Decisions: measurements live in the account (private); accounts start fresh (nothing imported from the
browser); everything is behind sign-in, though the rules already allow signed-out reading of published looks.

## How it's checked
- Supabase's security advisor must report nothing.
- `supabase/tests/rls_test.sql` (SQL editor; rolls itself back): as user B, A's private pieces, looks,
  likes, follows, folders, measurements and photos are invisible and can't be written to; A's published
  look, its pieces and photo are visible; signed-out visitors see only published looks.
- `supabase/tests/rls_api_test.mjs` (`node supabase/tests/rls_api_test.mjs`, needs `.env.test.local`
  with two test accounts): through the public API, B can't read, change, publish or delete A's rows or
  photo, then can see the look once A publishes it. Cleans up after itself.
- The app holds only the project URL and the public key (`.env`, which git ignores).
