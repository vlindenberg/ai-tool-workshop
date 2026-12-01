type Props = { name: string; following: boolean; onToggle: () => void; size?: 'sm' | 'md' }

export function FollowButton({ name, following, onToggle, size = 'md' }: Props) {
  return (
    <button
      type="button"
      className={`btn follow ${following ? 'btn--ink' : 'btn--line'} follow--${size}`}
      aria-pressed={following}
      aria-label={`${following ? 'Unfollow' : 'Follow'} ${name}`}
      onClick={onToggle}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  )
}
