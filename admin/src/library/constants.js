export const LOCATION_KINDS = [
  { value: 'CITY', label: 'City' },
  { value: 'TOWN', label: 'Town' },
  { value: 'ZONE', label: 'Zone' },
  { value: 'AREA', label: 'Area' },
  { value: 'LANDMARK', label: 'Landmark' },
  { value: 'NATURAL_FEATURE', label: 'Natural feature' },
];

/* Icon keys the mobile app knows how to draw (mobile/lib/features/library/presentation/category_style.dart). */
export const CATEGORY_ICONS = ['introduction', 'history', 'language', 'clothing', 'food', 'music', 'dance', 'festival', 'family', 'home', 'skills', 'crafts', 'landmark', 'values'].map((v) => ({ value: v, label: v }));

export const SOURCE_TYPES = ['BOOK', 'ARTICLE', 'WEBSITE', 'INTERVIEW', 'MUSEUM', 'ARCHIVE', 'OTHER'].map((v) => ({ value: v, label: v.charAt(0) + v.slice(1).toLowerCase() }));

export const STATUS_OPTIONS = ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'].map((s) => ({ value: s, label: s.replace('_', ' ').toLowerCase() }));
