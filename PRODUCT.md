# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anyone who wants to organize the clothes they own and plan what to wear. They use it to keep their whole wardrobe in one place online and to put together outfits from those pieces. No narrower audience has been chosen yet.

## Product Purpose

An online wardrobe made from the user's own clothes. People add the pieces they already own, then combine them into outfits. Success means people can see everything they own at a glance and put together an outfit quickly from what is already in their closet.

## Positioning

Two things set it apart, both confirmed by the owner:

- **Fast, fun outfit building.** Putting pieces together into a look should be quick and enjoyable, not a chore of forms and lists.
- **Use what you own.** The product is built around the clothes already in the closet: wear more of them, buy less. It is not a shopping or recommendation feed.

## Operating Context

- Users add each piece of clothing by uploading a photo of it.
- Device split is undecided: the product may be used mostly on a phone in front of the closet, on desktop, or both. Treat this as open until confirmed.

## Capabilities and Constraints

Confirmed:
- Accounts: email + password sign-in (Supabase). Everything is behind sign-in. Pieces, looks, folders, likes, follows and measurements are private to each person (Row Level Security); published looks, the pieces and photos in them, and profiles (name, handle, bio) are visible to everyone signed in. Like and follower counts are public, who liked or followed is not. Data saved in a browser before accounts was not imported: accounts start fresh. See `supabase/SCHEMA.md`.
- Users build a personal wardrobe by uploading photos of their own clothes.
- Users create outfits by combining items from their wardrobe.
- Users can follow other people; the Looks feed has Everyone, Following and Yours views, and can be filtered by occasion (Everyday, Work, Date night, Girls' night, Party, Weekend, Travel). Looks are tagged with an occasion when saved.
- The figure can turn around (a "Turn around" button on the wardrobe and on each look). Seen from the back, a piece shows its optional back photo, which the owner adds under Edit pieces; without one, its front photo is shown mirrored.
- Users can save any look, their own or someone else's, into folders they create, from the feed, the look detail page or when saving.
- Opening a look shows each piece with where it's from, in the owner's words (a shop, secondhand, a gift, how long they've had it). Users note this on their own pieces. It's information, never a buy link (principle 3).
- Users have a profile (name, handle, short bio) and can publish looks they've saved. Published looks appear in a Looks feed, where people can like looks and open each other's profiles. Publishing is a choice made when saving, and can be undone from the profile.
- Users can enter their body measurements (height, bust/chest, waist, hips; cm or inches), and the outfit figure adapts to their proportions. Measurements are optional and personal: they're saved privately to the user's account (no one else can read them; other people's looks are drawn on the standard figure) and the figure remains an abstract sketch, never a realistic body or avatar.

Open decisions (do not assume):
- Whether uploads get background removal or automatic tagging (category, color, season). The owner chose plain photo upload; anything beyond that is undecided.
- Which devices it is designed for first.
- Product name.

## Brand Commitments

None yet. There is no name, logo, voice or identity. The working folder name "AI tool workshop" is not the product name.

## Evidence on Hand

None real. There are no real users, testimonials, product photos or metrics, and future work must not present any as real.

- Sample wardrobe: six hand-drawn SVG garments in `public/samples/`, tagged "sample" in the app and removable.
- Demo community: six made-up people and twelve looks in `src/lib/community.ts`, drawn from recoloured sample garments, kept in the feed beside real published looks. The Looks feed and each person's page say they're demo data.

## Product Principles

1. **The user's own clothes are the content.** Their photos lead; the interface frames them and never competes with them.
2. **Building an outfit should feel like play.** Few steps and quick feedback.
3. **Rediscover, don't acquire.** Help people get more out of what they already own; never nudge toward buying.
4. **Low effort to keep up to date.** Adding a piece must be quick enough that people actually digitize their wardrobe.
