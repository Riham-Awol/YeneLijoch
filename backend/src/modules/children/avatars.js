/*
 * Avatars are chosen from this fixed list. Child photos are never uploaded.
 * The mobile app renders each key; keep the list in sync with mobile/lib/features/profiles/domain/avatars.dart.
 */
export const AVATARS = [
  { key: 'lion', label: 'Lion' },
  { key: 'gelada', label: 'Gelada monkey' },
  { key: 'walia', label: 'Walia ibex' },
  { key: 'wolf', label: 'Ethiopian wolf' },
  { key: 'crane', label: 'Wattled crane' },
  { key: 'tortoise', label: 'Tortoise' },
  { key: 'adey_abeba', label: 'Adey Abeba flower' },
  { key: 'coffee', label: 'Coffee plant' },
  { key: 'kebero', label: 'Kebero drum' },
  { key: 'mountain', label: 'Mountain' },
  { key: 'sun', label: 'Sun' },
  { key: 'star', label: 'Star' },
];

export const AVATAR_KEYS = AVATARS.map((a) => a.key);
