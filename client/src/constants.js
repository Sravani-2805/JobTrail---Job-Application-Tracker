export const STATUSES = [
  { id: 'wishlist', label: 'Wishlist', hint: 'Roles you want to apply to', color: 'var(--c-wishlist)' },
  { id: 'applied', label: 'Applied', hint: 'Waiting to hear back', color: 'var(--c-applied)' },
  { id: 'interview', label: 'Interview', hint: 'In conversation', color: 'var(--c-interview)' },
  { id: 'offer', label: 'Offer', hint: 'Decision time', color: 'var(--c-offer)' },
  { id: 'rejected', label: 'Closed', hint: 'Not this time', color: 'var(--c-rejected)' },
];

export const PRIORITIES = ['low', 'medium', 'high'];

export const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label ?? id;

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
