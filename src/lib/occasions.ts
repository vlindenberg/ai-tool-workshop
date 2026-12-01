// What a look is for. Used to tag looks when saving and to filter the Looks feed.

export const OCCASIONS = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'work', label: 'Work' },
  { id: 'date', label: 'Date night' },
  { id: 'girls-night', label: "Girls' night" },
  { id: 'party', label: 'Party' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'travel', label: 'Travel' },
] as const

export type OccasionId = (typeof OCCASIONS)[number]['id']

export const occasionLabel = (id?: string) => OCCASIONS.find((o) => o.id === id)?.label
