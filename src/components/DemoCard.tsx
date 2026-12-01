import type { CommunityLook } from '../lib/community'
import { personByHandle } from '../lib/community'
import type { useLooks } from '../lib/useLooks'
import { FolderPicker } from './FolderPicker'
import { FollowButton } from './FollowButton'
import { LookCard } from './LookCard'

export type LooksCtx = ReturnType<typeof useLooks>

/** A demo person's look in a feed or on their page. */
export function DemoCard({ look, at, ctx, showFollow = true }: { look: CommunityLook; at: number; ctx: LooksCtx; showFollow?: boolean }) {
  const person = personByHandle(look.handle)
  if (!person) return null
  const liked = ctx.likes.has(look.id)
  return (
    <LookCard
      id={look.id}
      title={look.title}
      dressing={look.dressing}
      urls={ctx.demoUrls}
      body={person.body}
      occasion={look.occasion}
      author={{ name: person.name, handle: person.handle, demo: true }}
      postedAt={at}
      likes={look.likes + (liked ? 1 : 0)}
      liked={liked}
      onLike={() => ctx.toggleLike(look.id)}
      follow={
        showFollow ? (
          <FollowButton
            name={person.name}
            size="sm"
            following={ctx.following.has(person.handle)}
            onToggle={() => ctx.toggleFollow(person.handle)}
          />
        ) : undefined
      }
      save={
        <FolderPicker
          lookId={look.id}
          lookTitle={look.title}
          folders={ctx.folders}
          onToggle={ctx.toggleFolder}
          onCreate={(name, id) => ctx.createFolder(name, id)}
        />
      }
    />
  )
}
