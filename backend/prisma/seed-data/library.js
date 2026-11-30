/*
 * Cultural library seed (development).
 *
 * Honesty rules for this seed:
 * - Community profiles are PLACEHOLDERS (isPlaceholder) — no unreviewed claims about any community.
 * - Sample facts are short, widely documented statements with a cited reference. They are flagged
 *   isSample=true, and are only PUBLISHED outside production. Every client labels them as samples.
 * - Facts without a solid reference stay in DRAFT ("needs reference") so reviewers can verify them.
 * - Amharic and Afaan Oromoo text is a development draft awaiting Language Reviewer approval.
 */
const t = (en, am, om) => ({ en, am, om });

export const CATEGORIES = [
  ['introduction', 'introduction', '#1F8A5B', t('Introduction', 'መግቢያ', 'Seensa')],
  ['history-and-heritage', 'history', '#8A5A2B', t('History and heritage', 'ታሪክና ቅርስ', 'Seenaa fi Hambaa')],
  ['language-and-greetings', 'language', '#3A86FF', t('Language and greetings', 'ቋንቋና ሰላምታ', 'Afaan fi Nagaa Gaafachuu')],
  ['traditional-clothing', 'clothing', '#C2185B', t('Traditional clothing', 'ባህላዊ አልባሳት', 'Uffata Aadaa')],
  ['food-and-cooking', 'food', '#E8711A', t('Food and cooking', 'ምግብና አዘገጃጀት', 'Nyaata fi Qophii Nyaataa')],
  ['music-and-instruments', 'music', '#7B4FD6', t('Music and instruments', 'ሙዚቃና የሙዚቃ መሣሪያዎች', 'Muuziqaa fi Meeshaalee Muuziqaa')],
  ['dance', 'dance', '#D64533', t('Dance', 'ጭፈራ', 'Shubbisa')],
  ['festivals-and-celebrations', 'festival', '#F2B705', t('Festivals and celebrations', 'በዓላትና ክብረ በዓላት', 'Ayyaanota fi Kabaja')],
  ['family-and-everyday-life', 'family', '#2E9E8F', t('Family and everyday life', 'ቤተሰብና የዕለት ተዕለት ኑሮ', 'Maatii fi Jireenya Guyyaa Guyyaa')],
  ['homes-and-architecture', 'home', '#9C6B3C', t('Homes and architecture', 'ቤቶችና የኪነ ሕንፃ ጥበብ', 'Manneen fi Ijaarsa')],
  ['occupations-and-traditional-skills', 'skills', '#5D7A2E', t('Occupations and traditional skills', 'ሙያዎችና ባህላዊ ክህሎቶች', 'Hojii fi Ogummaa Aadaa')],
  ['arts-and-crafts', 'crafts', '#E05A8A', t('Arts and crafts', 'ኪነ ጥበብና የእጅ ሥራዎች', 'Aartii fi Hojii Harkaa')],
  ['geography-and-landmarks', 'landmark', '#2B7BB9', t('Geography and landmarks', 'ጂኦግራፊና ታዋቂ ቦታዎች', 'Jiograafii fi Bakkeewwan Beekamoo')],
  ['cultural-values-and-practices', 'values', '#B5651D', t('Cultural values and practices', 'ባህላዊ እሴቶችና ልማዶች', 'Duudhaalee fi Aadaa')],
];

export const REGIONS = [
  ['oromia', t('Oromia', 'ኦሮሚያ', 'Oromiyaa')],
  ['amhara', t('Amhara', 'አማራ', 'Amaaraa')],
  ['tigray', t('Tigray', 'ትግራይ', 'Tigraay')],
  ['somali', t('Somali', 'ሶማሌ', 'Somaalee')],
  ['sidama', t('Sidama', 'ሲዳማ', 'Sidaamaa')],
  ['addis-ababa', t('Addis Ababa', 'አዲስ አበባ', 'Finfinnee')],
  ['dire-dawa', t('Dire Dawa', 'ድሬዳዋ', 'Dirree Dhawaa')],
];

export const LOCATIONS = [
  ['adama', 'oromia', 'CITY', t('Adama', 'አዳማ', 'Adaamaa')],
  ['bahir-dar', 'amhara', 'CITY', t('Bahir Dar', 'ባሕር ዳር', 'Baahir Daar')],
  ['lalibela', 'amhara', 'TOWN', t('Lalibela', 'ላሊበላ', 'Laalibalaa')],
  ['mekelle', 'tigray', 'CITY', t('Mekelle', 'መቀሌ', 'Maqalee')],
  ['aksum', 'tigray', 'TOWN', t('Aksum', 'አክሱም', 'Aksum')],
  ['jigjiga', 'somali', 'CITY', t('Jigjiga', 'ጅግጅጋ', 'Jigjigaa')],
  ['hawassa', 'sidama', 'CITY', t('Hawassa', 'ሐዋሳ', 'Hawaasaa')],
];

export const COMMUNITIES = [
  { slug: 'oromo', sortOrder: 1, names: t('Oromo', 'ኦሮሞ', 'Oromoo'), places: [['oromia', 'adama'], ['addis-ababa'], ['dire-dawa']], categories: ['introduction', 'language-and-greetings', 'cultural-values-and-practices', 'festivals-and-celebrations'] },
  { slug: 'amhara', sortOrder: 2, names: t('Amhara', 'አማራ', 'Amaaraa'), places: [['amhara', 'bahir-dar'], ['amhara', 'lalibela'], ['addis-ababa']], categories: ['introduction', 'language-and-greetings', 'geography-and-landmarks', 'history-and-heritage'] },
  { slug: 'tigrayan', sortOrder: 3, names: t('Tigrayan', 'ትግራዋይ', 'Tigraayota'), places: [['tigray', 'mekelle'], ['tigray', 'aksum']], categories: ['introduction', 'language-and-greetings', 'history-and-heritage', 'festivals-and-celebrations'] },
  { slug: 'somali', sortOrder: 4, names: t('Somali', 'ሶማሌ', 'Somaalee'), places: [['somali', 'jigjiga'], ['dire-dawa']], categories: ['introduction', 'language-and-greetings', 'homes-and-architecture'] },
  { slug: 'sidama', sortOrder: 5, names: t('Sidama', 'ሲዳማ', 'Sidaamaa'), places: [['sidama', 'hawassa']], categories: ['introduction', 'festivals-and-celebrations', 'occupations-and-traditional-skills'] },
];

export const PLACEHOLDER_OVERVIEW = t(
  'This profile is being prepared with community members and cultural reviewers. Check back soon to learn more!',
  'ይህ መግለጫ ከማኅበረሰቡ አባላትና ከባህል ገምጋሚዎች ጋር እየተዘጋጀ ነው። ተጨማሪ ለማወቅ በቅርቡ ይመለሱ!',
  "Ibsi kun miseensota hawaasaa fi gamaaggamtoota aadaa waliin qophaa'aa jira. Dabalata baruuf dhiyootti deebi'aa!",
);

const VERIFY = 'Development seed reference. A reviewer must verify it before this content is approved for release.';

export const SOURCES = [
  { key: 'brit-oromo', title: 'Oromo language', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/Oromo-language', sourceType: 'WEBSITE' },
  { key: 'brit-amharic', title: 'Amharic language', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/Amharic-language', sourceType: 'WEBSITE' },
  { key: 'brit-tigrinya', title: 'Tigrinya language', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/Tigrinya-language', sourceType: 'WEBSITE' },
  { key: 'brit-somali', title: 'Somali language', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/Somali-language', sourceType: 'WEBSITE' },
  { key: 'unesco-gada', title: 'Gada system, an indigenous democratic socio-political system of the Oromo', publisher: 'UNESCO Intangible Cultural Heritage', url: 'https://ich.unesco.org/en/RL/gada-system-an-indigenous-democratic-socio-political-system-of-the-oromo-01164', sourceType: 'WEBSITE', publishedYear: 2016 },
  { key: 'unesco-fichee', title: 'Fichee-Chambalaalla, New Year festival of the Sidama people', publisher: 'UNESCO Intangible Cultural Heritage', url: 'https://ich.unesco.org/en/RL/fichee-chambalaalla-new-year-festival-of-the-sidama-people-01073', sourceType: 'WEBSITE', publishedYear: 2015 },
  { key: 'unesco-lalibela', title: 'Rock-Hewn Churches, Lalibela', publisher: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/en/list/18', sourceType: 'WEBSITE', publishedYear: 1978 },
  { key: 'unesco-aksum', title: 'Aksum', publisher: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/en/list/15', sourceType: 'WEBSITE', publishedYear: 1980 },
].map((s) => ({ ...s, notes: VERIFY }));

/** Sample facts: published (dev only), flagged isSample, each with a reference. */
export const SAMPLE_FACTS = [
  {
    key: 'oromo-qubee', community: 'oromo', category: 'language-and-greetings', source: 'brit-oromo',
    text: t(
      ['Writing Afaan Oromoo', 'Afaan Oromoo is written with Qubee, an alphabet that uses Latin letters.'],
      ['አፋን ኦሮሞን መጻፍ', 'አፋን ኦሮሞ በላቲን ፊደላት ላይ በተመሠረተው ቁቤ ይጻፋል።'],
      ['Afaan Oromoo barreessuu', 'Afaan Oromoo Qubeedhaan barreeffama; Qubeen qubee Laatiinii fayyadama.'],
    ),
  },
  {
    key: 'oromo-gadaa', community: 'oromo', category: 'cultural-values-and-practices', source: 'unesco-gada', minAge: 6,
    text: t(
      ['The Gadaa system', 'Gadaa is a traditional system the Oromo people use to choose leaders and make decisions together. In 2016, UNESCO recognised it as Intangible Cultural Heritage.'],
      ['የገዳ ሥርዓት', 'ገዳ የኦሮሞ ሕዝብ መሪዎችን የሚመርጥበትና በጋራ ውሳኔ የሚሰጥበት ባህላዊ ሥርዓት ነው። በ2016 (እ.ኤ.አ.) ዩኔስኮ የማይዳሰስ ባህላዊ ቅርስ አድርጎ መዝግቦታል።'],
      ['Sirna Gadaa', "Gadaan sirna aadaa ummanni Oromoo ittiin hoggantoota filatuu fi waliin murtee kennuudha. Bara 2016 UNESCO'n Hambaa Aadaa Hin Tuqamne jedhee galmeesseera."],
    ),
  },
  {
    key: 'sidama-fichee', community: 'sidama', category: 'festivals-and-celebrations', source: 'unesco-fichee',
    text: t(
      ['Fichee-Chambalaalla', 'Fichee-Chambalaalla is the New Year festival of the Sidama people. In 2015, UNESCO recognised it as Intangible Cultural Heritage.'],
      ['ፍቼ ጨምበላላ', 'ፍቼ ጨምበላላ የሲዳማ ሕዝብ የዘመን መለወጫ በዓል ነው። በ2015 (እ.ኤ.አ.) ዩኔስኮ የማይዳሰስ ባህላዊ ቅርስ አድርጎ መዝግቦታል።'],
      ['Fichee-Cambalaallaa', "Fichee-Cambalaallaan ayyaana Waggaa Haaraa ummata Sidaamaati. Bara 2015 UNESCO'n Hambaa Aadaa Hin Tuqamne jedhee galmeesseera."],
    ),
  },
  {
    key: 'amhara-lalibela', community: 'amhara', category: 'geography-and-landmarks', source: 'unesco-lalibela',
    text: t(
      ['The churches of Lalibela', 'The rock-hewn churches of Lalibela were carved out of solid rock. They are in the Amhara region and became a UNESCO World Heritage Site in 1978.'],
      ['የላሊበላ ውቅር አብያተ ክርስቲያናት', 'የላሊበላ ውቅር አብያተ ክርስቲያናት ከአንድ ወጥ አለት ተፈልፍለው የተሠሩ ናቸው። በአማራ ክልል የሚገኙ ሲሆን በ1978 (እ.ኤ.አ.) የዓለም ቅርስ ሆነው ተመዝግበዋል።'],
      ['Manneen amantaa Laalibalaa', "Manneen amantaa Laalibalaa kattaa jabaa keessaa qotamanii hojjetaman. Naannoo Amaaraa keessatti argamu; bara 1978 Hambaa Addunyaa UNESCO ta'anii galmeeffaman."],
    ),
  },
  {
    key: 'amhara-fidel', community: 'amhara', category: 'language-and-greetings', source: 'brit-amharic',
    text: t(
      ['Writing Amharic', "Amharic is written in the Ge'ez script, which is also called Fidel."],
      ['አማርኛን መጻፍ', 'አማርኛ ፊደል ተብሎም በሚጠራው የግዕዝ ጽሕፈት ይጻፋል።'],
      ['Afaan Amaaraa barreessuu', "Afaan Amaaraa qubee Ge'eziin, kan Fidal jedhamuun barreeffama."],
    ),
  },
  {
    key: 'tigrayan-aksum', community: 'tigrayan', category: 'history-and-heritage', source: 'unesco-aksum', minAge: 6,
    text: t(
      ['Ancient Aksum', 'Aksum, an ancient city in the Tigray region, was the centre of a powerful kingdom. It became a UNESCO World Heritage Site in 1980.'],
      ['ጥንታዊቷ አክሱም', 'አክሱም በትግራይ ክልል የምትገኝ ጥንታዊ ከተማ ስትሆን የኃያል መንግሥት ማዕከል ነበረች። በ1980 (እ.ኤ.አ.) የዓለም ቅርስ ሆና ተመዝግባለች።'],
      ['Aksum durii', 'Aksum magaalaa durii Naannoo Tigraay keessatti argamtu yoo taatu, giddugala mootummaa cimaa turte. Bara 1980 Hambaa Addunyaa UNESCO taatee galmeeffamte.'],
    ),
  },
  {
    key: 'tigrayan-script', community: 'tigrayan', category: 'language-and-greetings', source: 'brit-tigrinya',
    text: t(
      ['Writing Tigrinya', "Tigrinya is written in the Ge'ez script, also called Fidel."],
      ['ትግርኛን መጻፍ', 'ትግርኛ ፊደል ተብሎም በሚጠራው የግዕዝ ጽሕፈት ይጻፋል።'],
      ['Afaan Tigrinyaa barreessuu', "Afaan Tigrinyaa qubee Ge'eziin, kan Fidal jedhamuun barreeffama."],
    ),
  },
  {
    key: 'somali-script', community: 'somali', category: 'language-and-greetings', source: 'brit-somali',
    text: t(
      ['Writing Somali', 'The Somali language has been written with Latin letters since 1972.'],
      ['ሶማሊኛን መጻፍ', 'የሶማሊኛ ቋንቋ ከ1972 (እ.ኤ.አ.) ጀምሮ በላቲን ፊደላት ይጻፋል።'],
      ['Afaan Somaalee barreessuu', 'Afaan Somaalee bara 1972 irraa jalqabee qubee Laatiiniin barreeffama.'],
    ),
  },
];

/** Drafts for reviewers: plausible topics that still need a verified reference. Never shown to children. */
export const DRAFT_FACTS = [
  { key: 'oromo-irreecha', community: 'oromo', category: 'festivals-and-celebrations', title: 'Irreecha (needs reference)', body: 'Irreecha is a thanksgiving celebration held at the end of the rainy season. NEEDS A REVIEWED REFERENCE.' },
  { key: 'sidama-coffee', community: 'sidama', category: 'occupations-and-traditional-skills', title: 'Coffee growing (needs reference)', body: 'Many families in Sidama grow coffee. NEEDS A REVIEWED REFERENCE.' },
  { key: 'tigrayan-ashenda', community: 'tigrayan', category: 'festivals-and-celebrations', title: 'Ashenda (needs reference)', body: 'Ashenda is a festival celebrated by girls and young women in August. NEEDS A REVIEWED REFERENCE.' },
  { key: 'somali-aqal', community: 'somali', category: 'homes-and-architecture', title: 'The aqal (needs reference)', body: 'The aqal is a traditional portable, dome-shaped house. NEEDS A REVIEWED REFERENCE.' },
];
