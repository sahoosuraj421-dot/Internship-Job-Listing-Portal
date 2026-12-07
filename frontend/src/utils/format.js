const AVATAR_PALETTES = [
  'bg-teal-50 text-teal-800 border-teal-200',
  'bg-indigo-50 text-indigo-800 border-indigo-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-emerald-50 text-emerald-800 border-emerald-200',
  'bg-sky-50 text-sky-800 border-sky-200',
  'bg-rose-50 text-rose-800 border-rose-200',
];

export function getCompanyInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'IB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getCompanyAvatarClass(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_PALETTES.length;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return 'Recently';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export const APPLICATION_STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  REVIEWED: 'bg-sky-50 text-sky-800 border-sky-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
};

export const LISTING_STATUS_STYLES = {
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DRAFT: 'bg-amber-50 text-amber-800 border-amber-200',
  EXPIRED: 'bg-slate-100 text-slate-600 border-slate-200',
};
