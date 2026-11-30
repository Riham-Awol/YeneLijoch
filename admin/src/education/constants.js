/* Mirrors backend/src/modules/education/education.shared.js. */
export const GAME_TYPES = [
  { value: 'CULTURAL_MATCHING', label: 'Cultural matching', help: 'Each picture is matched with its word. Give every picture a word.' },
  { value: 'MEMORY_CARDS', label: 'Memory cards', help: 'Each picture becomes a pair of cards.' },
  { value: 'PICTURE_SORTING', label: 'Picture sorting', help: 'Add 2+ groups, then pictures that each belong to one group.' },
  { value: 'STORY_PUZZLE', label: 'Story puzzle', help: 'Add the pictures in the correct story order. Children put them back in order.' },
  { value: 'COLORING', label: 'Colouring', help: 'Upload a black-and-white line drawing with closed shapes. Children tap a shape to fill it.' },
  { value: 'LISTENING', label: 'Listening', help: 'Each picture needs a real recording of its sound (e.g. an instrument). Children hear it and tap the picture.' },
];
export const QUESTION_TYPES = [
  { value: 'MULTIPLE_CHOICE', label: 'Multiple choice' },
  { value: 'PICTURE_CHOICE', label: 'Picture choice' },
  { value: 'TRUE_FALSE', label: 'True or false' },
  { value: 'AUDIO_CHOICE', label: 'Listen and choose' },
  { value: 'MATCHING', label: 'Matching pairs' },
  { value: 'STORY_COMPREHENSION', label: 'Story question' },
];
export const BANDS = ['3-5', '6-8', '9-10'];
export const BAND_DEFAULTS = {
  CULTURAL_MATCHING: { '3-5': 3, '6-8': 4, '9-10': 6 },
  MEMORY_CARDS: { '3-5': 3, '6-8': 6, '9-10': 8 },
  PICTURE_SORTING: { '3-5': 4, '6-8': 6, '9-10': 8 },
  STORY_PUZZLE: { '3-5': 3, '6-8': 5, '9-10': 6 },
  LISTENING: { '3-5': 3, '6-8': 5, '9-10': 6 },
};
export const DEFAULT_PALETTE = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA', '#6D4C41', '#212121', '#FFFFFF'];
