import { STANDARD } from '../lib/body'
import type { PublishedLook } from '../lib/feed'
import type { LooksCtx } from './DemoCard'
import { FolderPicker } from './FolderPicker'
import { FollowButton } from './FollowButton'
import { LookCard } from './LookCard'

/** A look someone with an account published (possibly you). Others' looks use the standard figure: measurements are private. */
export function PublishedCard({ look, ctx, showFollow = true }: { look: PublishedLook; ctx: LooksCtx; showFollow?: boolean }) {
  const self = look.author.id === ctx.profile?.id
  const liked = ctx.likes.has(look.id)
  return (
    <LookCard
      id={look.id}
      title={look.name}
      dressing={look.slots}
      urls={ctx.pieceUrls}
      body={self ? ctx.body : STANDARD}
      occasion={look.occasion}
      author={{ name: look.author.name, handle: look.author.handle, self }}
      postedAt={look.publishedAt}
      likes={ctx.likeCount(look.id)}
      liked={liked}
      onLike={() => ctx.toggleLike(look.id)}
      status={self ? 'yours' : undefined}
      follow={
        showFollow && !self ? (
          <FollowButton
            name={look.author.name}
            size="sm"
            following={ctx.following.has(look.author.id)}
            onToggle={() => ctx.toggleFollow(look.author.id)}
          />
        ) : undefined
      }
      save={
        <FolderPicker
          lookId={look.id}
          lookTitle={look.name}
          folders={ctx.folders}
          onToggle={ctx.toggleFolder}
          onCreate={(name, id) => void ctx.createFolder(name, id)}
        />
      }
    />
  )
}
