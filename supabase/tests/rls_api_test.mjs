// Row Level Security test, part 2 (through the public API, like the app):
// signed in as B, try to read, change and delete A's private rows and photo.
// Needs .env (project URL + publishable key) and .env.test.local (two test accounts).
// Run: node supabase/tests/rls_api_test.mjs   (cleans up after itself)

import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(
  ['.env', '.env.test.local']
    .flatMap((f) => readFileSync(f, 'utf8').split('\n'))
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]),
)

const client = () =>
  createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })

let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`)
  if (!ok) failures++
}

async function signIn(email, password) {
  const c = client()
  const { data, error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw new Error(`sign-in ${email}: ${error.message}`)
  return { c, id: data.user.id }
}

const A = await signIn(env.TEST_A_EMAIL, env.TEST_A_PASSWORD)
const B = await signIn(env.TEST_B_EMAIL, env.TEST_B_PASSWORD)

// A: a private piece with a photo, in a private look; measurements; a folder.
const photo = `${A.id}/api-test.jpg`
const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64')
let r = await A.c.storage.from('piece-photos').upload(photo, jpeg, { contentType: 'image/jpeg', upsert: true })
check(!r.error, 'A uploads a photo to their own folder')
const piece = await A.c.from('pieces').insert({ owner_id: A.id, category: 'tops', image_path: photo, from_note: 'secret' }).select().single()
check(!piece.error, 'A adds a piece')
const backPhoto = `${A.id}/api-test-back.jpg`
r = await A.c.storage.from('piece-photos').upload(backPhoto, jpeg, { contentType: 'image/jpeg', upsert: true })
check(!r.error, 'A uploads a back photo')
r = await A.c.from('pieces').update({ back_image_path: backPhoto }).eq('id', piece.data.id)
check(!r.error, 'A sets the back photo on the piece')
const look = await A.c.from('looks').insert({ owner_id: A.id, name: 'API private look' }).select().single()
check(!look.error, 'A saves a private look')
r = await A.c.from('look_pieces').insert({ look_id: look.data.id, slot: 'top', piece_id: piece.data.id })
check(!r.error, 'A puts the piece in the look')
r = await A.c.from('measurements').upsert({ user_id: A.id, height: 170, bust: 90, waist: 72, hips: 97 })
check(!r.error, 'A saves measurements')
const folder = await A.c.from('folders').insert({ owner_id: A.id, name: 'API folder' }).select().single()
check(!folder.error, 'A makes a folder')

// B: can't see A's private things.
for (const [table, col, val] of [
  ['pieces', 'id', piece.data.id],
  ['looks', 'id', look.data.id],
  ['look_pieces', 'look_id', look.data.id],
  ['measurements', 'user_id', A.id],
  ['folders', 'owner_id', A.id],
]) {
  const { data } = await B.c.from(table).select('*').eq(col, val)
  check(data?.length === 0, `B can't read A's ${table}`)
}
r = await B.c.storage.from('piece-photos').download(photo)
check(!!r.error, "B can't download A's private photo")
r = await B.c.storage.from('piece-photos').createSignedUrl(photo, 60)
check(!!r.error, "B can't make a link to A's private photo")
r = await B.c.storage.from('piece-photos').createSignedUrl(backPhoto, 60)
check(!!r.error, "B can't make a link to A's private back photo")

// B: can't change or delete A's things (RLS makes these match zero rows).
r = await B.c.from('pieces').update({ from_note: 'hacked' }).eq('id', piece.data.id).select()
check(r.data?.length === 0 || !!r.error, "B can't change A's piece")
r = await B.c.from('looks').update({ published: true }).eq('id', look.data.id).select()
check(r.data?.length === 0 || !!r.error, "B can't publish A's look")
r = await B.c.from('profiles').update({ bio: 'hacked' }).eq('id', A.id).select()
check(r.data?.length === 0 || !!r.error, "B can't change A's profile")
r = await B.c.from('looks').delete().eq('id', look.data.id).select()
check(r.data?.length === 0 || !!r.error, "B can't delete A's look")
r = await B.c.from('measurements').delete().eq('user_id', A.id).select()
check(r.data?.length === 0 || !!r.error, "B can't delete A's measurements")
r = await B.c.storage.from('piece-photos').remove([photo])
check((r.data?.length ?? 0) === 0, "B can't delete A's photo")
r = await B.c.storage.from('piece-photos').upload(`${A.id}/intruder.jpg`, jpeg, { contentType: 'image/jpeg' })
check(!!r.error, "B can't upload into A's folder")
const bPiece = await B.c.storage.from('piece-photos').upload(`${B.id}/b-front.jpg`, jpeg, { contentType: 'image/jpeg', upsert: true })
r = await B.c.from('pieces').insert({ owner_id: B.id, category: 'tops', image_path: `${B.id}/b-front.jpg`, back_image_path: photo })
check(!!r.error, "B can't claim A's photo as a back photo")
await B.c.storage.from('piece-photos').remove([`${B.id}/b-front.jpg`])
void bPiece
r = await B.c.from('looks').update({ likes_count: 999 }).eq('owner_id', B.id)
check(!!r.error, "B can't set a like count")

// A's things are untouched.
const still = await A.c.from('pieces').select('from_note').eq('id', piece.data.id).single()
check(still.data?.from_note === 'secret', "A's piece is unchanged")
const stillPhoto = await A.c.storage.from('piece-photos').download(photo)
check(!stillPhoto.error, "A's photo is still there")

// A publishes: B can now see the look, its piece and its photo, but nothing else.
r = await A.c.from('looks').update({ published: true, published_at: new Date().toISOString() }).eq('id', look.data.id)
check(!r.error, 'A publishes the look')
r = await B.c.from('looks').select('id').eq('id', look.data.id)
check(r.data?.length === 1, 'B sees the published look')
r = await B.c.from('pieces').select('from_note').eq('id', piece.data.id)
check(r.data?.[0]?.from_note === 'secret', "B sees where the published look's piece is from")
r = await B.c.storage.from('piece-photos').createSignedUrl(photo, 60)
check(!r.error, "B can view the published look's photo")
r = await B.c.storage.from('piece-photos').createSignedUrl(backPhoto, 60)
check(!r.error, "B can view the published look's back photo")
r = await B.c.from('measurements').select('*').eq('user_id', A.id)
check(r.data?.length === 0, "B still can't read A's measurements")
r = await B.c.from('likes').insert({ user_id: B.id, look_id: look.data.id })
check(!r.error, 'B likes the published look')
r = await A.c.from('looks').select('likes_count').eq('id', look.data.id).single()
check(r.data?.likes_count === 1, 'the like count went up by one')
r = await A.c.from('likes').select('*').eq('look_id', look.data.id)
check(r.data?.length === 0, "A can't see who liked it (only the count)")

// Clean up (each person deletes their own things).
await B.c.from('likes').delete().eq('user_id', B.id).eq('look_id', look.data.id)
await A.c.from('looks').delete().eq('id', look.data.id)
await A.c.from('pieces').delete().eq('id', piece.data.id)
await A.c.from('folders').delete().eq('id', folder.data.id)
await A.c.from('measurements').delete().eq('user_id', A.id)
await A.c.storage.from('piece-photos').remove([photo, backPhoto])

console.log(failures === 0 ? '\nAll API RLS checks passed.' : `\n${failures} check(s) FAILED.`)
process.exit(failures === 0 ? 0 : 1)
