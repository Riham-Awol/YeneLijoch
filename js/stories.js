/* YeneLijoch — content: words and picture stories. */
const A = Art;

/* Every tappable thing in a picture points to a word here.
   am = Amharic (Ge'ez script), tr = how to say it, en = meaning. */
const WORDS = {
  selam:    { am: 'ሰላም', tr: 'se-LAM', en: 'Hello / Peace', fact: 'Ethiopians greet each other with "Selam", which also means peace.' },
  ameseginalehu: { am: 'አመሰግናለሁ', tr: 'a-me-seg-NA-le-hu', en: 'Thank you', fact: 'Say it after someone gives you something!' },
  ayat:     { am: 'አያት', tr: 'a-YAT', en: 'Grandparent', fact: 'Grandparents are honoured and often lead family traditions.' },
  buna:     { am: 'ቡና', tr: 'BU-na', en: 'Coffee', fact: 'Coffee was first found in Ethiopia! It grows in the forests of Kaffa.' },
  jebena:   { am: 'ጀበና', tr: 'je-BE-na', en: 'Clay coffee pot', fact: 'The jebena is made of clay and has a round belly and a long neck.' },
  sini:     { am: 'ሲኒ', tr: 'SI-ni', en: 'Little cup', fact: 'Sini have no handles. They are small so everyone gets many sips.' },
  rekebot:  { am: 'ረከቦት', tr: 're-ke-BOT', en: 'Coffee tray stand', fact: 'The rekebot is a wooden stand that holds the little cups.' },
  ketema:   { am: 'ቄጠማ', tr: 'KE-te-ma', en: 'Fresh grass', fact: 'Long fresh grass is spread on the floor to welcome guests and celebrate.' },
  etan:     { am: 'ዕጣን', tr: 'ET-an', en: 'Incense', fact: 'Sweet smelling incense smoke fills the room during coffee.' },
  fendisha: { am: 'ፈንዲሻ', tr: 'fen-DI-sha', en: 'Popcorn', fact: 'Popcorn is the favourite coffee snack. Pop, pop!' },
  kesel:    { am: 'ከሰል', tr: 'KE-sel', en: 'Charcoal', fact: 'Glowing charcoal in a small stove heats the coffee.' },
  menkeshkesha: { am: 'መንከሽከሻ', tr: 'men-kesh-KE-sha', en: 'Roasting pan', fact: 'Green beans turn dark brown as they roast in this flat pan.' },
  mukecha:  { am: 'ሙቀጫ', tr: 'mu-KE-cha', en: 'Wooden mortar', fact: 'Roasted beans are pounded into powder in the mukecha.' },
  abol:     { am: 'አቦል', tr: 'a-BOL', en: '1st cup', fact: 'Abol is the first and strongest round of coffee.' },
  tona:     { am: 'ቶና', tr: 'TO-na', en: '2nd cup', fact: 'Tona is the second round. More water, more chatting!' },
  bereka:   { am: 'በረካ', tr: 'be-RE-ka', en: '3rd cup — blessing', fact: 'Bereka means blessing. The third cup blesses everyone.' },
  tef:      { am: 'ጤፍ', tr: 'TEFF', en: 'Teff grain', fact: 'Teff is the tiniest grain in the world, and it is very healthy.' },
  mitad:    { am: 'ምጣድ', tr: 'MIT-ad', en: 'Big clay griddle', fact: 'Injera is baked on a big round mitad.' },
  injera:   { am: 'እንጀራ', tr: 'in-JE-ra', en: 'Injera bread', fact: 'Injera is soft, spongy and full of little holes called "eyes".' },
  mesob:    { am: 'መሶብ', tr: 'ME-sob', en: 'Woven basket table', fact: 'A mesob is a colourful woven basket. Families eat together around it.' },
  wot:      { am: 'ወጥ', tr: 'WOT', en: 'Stew', fact: 'Wot is a tasty stew. Doro wot is made with chicken and spices.' },
  shiro:    { am: 'ሽሮ', tr: 'SHI-ro', en: 'Chickpea stew', fact: 'Shiro is a smooth, warm stew made from chickpeas.' },
  gomen:    { am: 'ጎመን', tr: 'GO-men', en: 'Greens', fact: 'Gomen are leafy greens cooked with garlic.' },
  gursha:   { am: 'ጉርሻ', tr: 'GUR-sha', en: 'A loving bite', fact: 'A gursha is when you feed someone a bite with your hand to show love.' },
  wuha:     { am: 'ውሃ', tr: 'WU-ha', en: 'Water', fact: 'Everyone washes their hands before eating with injera.' },
  enat:     { am: 'እናት', tr: 'in-AT', en: 'Mother', fact: '' },
  abat:     { am: 'አባት', tr: 'a-BAT', en: 'Father', fact: '' },
  lij:      { am: 'ልጅ', tr: 'LIJ', en: 'Child', fact: 'Yene Lijoch means "My Children"!' },
  enkutatash: { am: 'እንቁጣጣሽ', tr: 'in-ku-TA-tash', en: 'New Year', fact: 'Ethiopian New Year is on September 11, when the rains end.' },
  adey:     { am: 'አደይ አበባ', tr: 'a-DEY a-BE-ba', en: 'Yellow daisy', fact: 'These bright yellow flowers bloom all over the hills at New Year.' },
  abeba:    { am: 'አበባ', tr: 'a-BE-ba', en: 'Flower', fact: '' },
  tsehay:   { am: 'ፀሐይ', tr: 'TSE-hay', en: 'Sun', fact: 'Ethiopia is called the "Land of 13 Months of Sunshine".' },
  zinab:    { am: 'ዝናብ', tr: 'zi-NAB', en: 'Rain', fact: 'The big rainy season is called Kiremt.' },
  kiremt:   { am: 'ክረምት', tr: 'ki-REMT', en: 'Rainy season', fact: 'Kiremt lasts from June to September.' },
  abebayehosh: { am: 'አበባየሆሽ', tr: 'a-be-ba-YE-hosh', en: 'New Year song', fact: 'Girls sing "Abebayehosh" door to door to wish people a happy new year.' },
  sel:      { am: 'ስዕል', tr: 'SI-el', en: 'Drawing', fact: 'Children give colourful drawings to neighbours at New Year.' },
  dabo:     { am: 'ዳቦ', tr: 'DA-bo', en: 'Bread', fact: 'Neighbours thank the singers with bread, snacks or coins.' },
  bet:      { am: 'ቤት', tr: 'BET', en: 'House', fact: '' },
  gojo:     { am: 'ጎጆ', tr: 'GO-jo', en: 'Round hut', fact: 'A gojo (tukul) is a round house with a pointed grass roof.' },
  meskel:   { am: 'መስቀል', tr: 'mes-KEL', en: 'Meskel (cross)', fact: 'Meskel is celebrated every September 27 and is on the UNESCO list of world treasures.' },
  demera:   { am: 'ደመራ', tr: 'de-ME-ra', en: 'Bonfire tower', fact: 'The Demera is a tall tower of sticks decorated with yellow flowers.' },
  isat:     { am: 'እሳት', tr: 'I-sat', en: 'Fire', fact: 'People say the way the smoke falls tells a story about the year ahead.' },
  shama:    { am: 'ሻማ', tr: 'SHA-ma', en: 'Candle', fact: 'Everyone carries candles and walks around the Demera.' },
  chilada:  { am: 'ጭላዳ', tr: 'chi-LA-da', en: 'Gelada monkey', fact: 'Geladas live only in Ethiopia and have a red heart shape on their chest!' },
  walia:    { am: 'ዋልያ', tr: 'WAL-ya', en: 'Walia ibex', fact: 'The Walia lives only in the Simien Mountains. Ethiopia\'s football team is named after it!' },
  kebero:   { am: 'ቀይ ቀበሮ', tr: 'KEY ke-BE-ro', en: 'Ethiopian wolf', fact: 'The Ethiopian wolf is one of the rarest wolves in the world.' },
  terara:   { am: 'ተራራ', tr: 'te-RA-ra', en: 'Mountain', fact: 'Ras Dashen in the Simien Mountains is Ethiopia\'s tallest peak.' },
  sar:      { am: 'ሳር', tr: 'SAR', en: 'Grass', fact: 'Geladas eat grass almost all day long!' },
  abay:     { am: 'ዓባይ', tr: 'a-BAY', en: 'The Blue Nile', fact: 'The Blue Nile starts at Lake Tana in Ethiopia.' },
  tisisat:  { am: 'ጢስ ዓባይ', tr: 'TIS a-BAY', en: 'Blue Nile Falls', fact: 'Its name means "smoking water" because of the misty spray.' },
  kestedemena: { am: 'ቀስተ ደመና', tr: 'kes-te-DE-me-na', en: 'Rainbow', fact: 'Rainbows often shine in the mist of the falls.' },
};

/* Characters keep the same look across stories */
const KID = {
  hana: o => A.person({ skin: A.P.skin[1], outfit: A.P.white, hair: 'puffs', s: 0.75, ...o }),
  dawit: o => A.person({ skin: A.P.skin[0], outfit: '#3a8fd6', dress: false, hair: 'short', s: 0.78, ...o }),
  grandma: o => A.person({ skin: A.P.skin[2], outfit: A.P.white, hair: 'hood', netela: true, s: 0.95, ...o }),
  mom: o => A.person({ skin: A.P.skin[3], outfit: '#fff7e8', hair: 'braids', ...o }),
  dad: o => A.person({ skin: A.P.skin[2], outfit: '#e8f1ff', dress: false, hair: 'short', netela: true, pants: '#2f3b52', ...o }),
};
const H = A.hot;

const STORIES = [
  {
    id: 'buna',
    title: "Grandma's Coffee Ceremony",
    am: 'የአያቴ ቡና',
    color: '#8a4b2a',
    cover: () => A.svg(A.room('#f6e2bd') + A.ketema(60, 400, 680) + A.rekebot(260, 470, 1, 5, true) + A.jebena(470, 460, 1.3) + KID.grandma({ x: 600, y: 470, sit: true, armL: 'hold' }) + A.popcorn(160, 470, 0.9)),
    slides: [
      {
        text: 'Hana and her brother Dawit visit Grandma. Fresh green grass is spread on the floor. "Selam!" says Grandma. "Today we make coffee together."',
        say: 'selam',
        art: () => A.svg(A.room() + H('ketema', A.ketema(40, 410, 720)) +
          H('ayat', KID.grandma({ x: 520, y: 450, armL: 'wave', armR: 'out' })) +
          H('lij', KID.hana({ x: 280, y: 460, armL: 'wave', mouth: 'open' }) + KID.dawit({ x: 190, y: 465, armR: 'wave', flip: true })), 'Grandma greets the children'),
      },
      {
        text: 'First, Grandma washes the green coffee beans. Then she roasts them in a flat pan over glowing charcoal. Sizzle, crackle!',
        say: 'buna',
        art: () => A.svg(A.room() + A.ketema(40, 420, 720) +
          KID.grandma({ x: 520, y: 460, sit: true, armL: 'out', armR: 'hold' }) +
          H('kesel', A.stove(380, 460, 1.2)) + H('menkeshkesha', A.pan(370, 386, 1.15, 0.8)) +
          `<g class="steam">${[0, 1, 2].map(i => `<path d="M${340 + i * 22} 360 q-8 -14 0 -28 q8 -14 0 -28" stroke="#bbb" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`).join('')}</g>` +
          KID.hana({ x: 190, y: 470, armL: 'hip', armR: 'hip' }), 'Roasting coffee beans'),
      },
      {
        text: 'The beans turn dark brown and smell wonderful. Grandma walks the smoking pan around so everyone can smell. Then Dawit helps pound them in the mukecha. Thump, thump!',
        say: 'mukecha',
        art: () => A.svg(A.room() + A.ketema(40, 420, 720) +
          H('mukecha', A.mukecha(330, 470, 1.2)) +
          KID.dawit({ x: 250, y: 470, armR: 'hold', armL: 'hold' }) +
          KID.grandma({ x: 560, y: 470, armL: 'give' }) + H('menkeshkesha', A.pan(470, 380, 0.9, 1)), 'Pounding the coffee'),
      },
      {
        text: 'The coffee boils in the jebena, a round clay pot. Sweet incense smoke curls up, and the popcorn goes pop, pop, pop!',
        say: 'jebena',
        art: () => A.svg(A.room() + A.ketema(40, 420, 720) +
          H('kesel', A.stove(400, 470, 1.1)) + H('jebena', A.jebena(400, 412, 1.2)) +
          H('etan', A.incense(560, 460, 1.3)) + H('fendisha', A.popcorn(220, 460, 1.3)) +
          KID.hana({ x: 110, y: 470, armL: 'up', armR: 'up', mouth: 'open' }), 'Coffee boiling'),
      },
      {
        text: 'Grandma pours the coffee into little cups called sini, high from the pot in one long stream. The children get milk tea, or a sip of very sweet coffee.',
        say: 'sini',
        art: () => A.svg(A.room() + A.ketema(40, 420, 720) +
          H('rekebot', A.rekebot(360, 470, 1.2, 6, true)) +
          `<path d="M456 234 Q460 300 450 372" stroke="#4a2a17" stroke-width="5" fill="none" class="pour"/>` +
          H('jebena', A.jebena(560, 270, 1.1, -35, false, true)) +
          KID.grandma({ x: 600, y: 470, sit: true, armL: 'out', armR: 'hold' }) +
          KID.dawit({ x: 150, y: 470, armL: 'hold', armR: 'hold' }), 'Pouring coffee'),
      },
      {
        text: 'Coffee comes in three rounds: Abol, Tona and Bereka, the blessing. Tap each cup! Coffee time is really about being together and talking.',
        say: 'bereka',
        art: () => A.svg(A.room() + A.ketema(40, 420, 720) +
          H('abol', A.sini(300, 300, 2.4, true) + `<text x="300" y="340" class="lbl">1</text>`) +
          H('tona', A.sini(400, 300, 2.4, true) + `<text x="400" y="340" class="lbl">2</text>`) +
          H('bereka', A.sini(500, 300, 2.4, true) + `<text x="500" y="340" class="lbl">3</text>`) +
          KID.hana({ x: 160, y: 470, armL: 'wave' }) + KID.dawit({ x: 240, y: 475, flip: true }) +
          KID.grandma({ x: 620, y: 470, sit: true, armL: 'hold' }) + KID.mom({ x: 720, y: 470, s: 0.9, flip: true }), 'Three rounds of coffee'),
      },
    ],
    quiz: [
      { q: 'What is the round clay coffee pot called?', options: ['jebena', 'mesob', 'mitad'], a: 0 },
      { q: 'What snack do people often eat with coffee?', options: ['fendisha', 'shiro', 'dabo'], a: 0 },
      { q: 'What is the third round of coffee called?', options: ['abol', 'tona', 'bereka'], a: 2 },
    ],
  },

  {
    id: 'injera',
    title: 'Injera and the Gursha',
    am: 'እንጀራና ጉርሻ',
    color: '#c27a2c',
    cover: () => A.svg(A.room('#f8e7c4') + A.mesob(400, 470, 1.6) + A.injeraPlate(400, 345, 0.95) + KID.hana({ x: 210, y: 470 }) + KID.dad({ x: 600, y: 470, flip: true, s: 0.95, armR: 'give' })),
    slides: [
      {
        text: 'Far away in the countryside, a golden field of teff sways in the wind. Teff is the tiniest grain in the whole world!',
        say: 'tef',
        art: () => A.svg(A.sky('day') + A.sun(680, 90) + A.cloud(180, 90) + A.hills('#9cc96b', '#86b85a', 300) +
          A.tukul(120, 330, 0.8) + H('tef', A.teff(0, 500, 800, 150)) + KID.dawit({ x: 520, y: 430, armL: 'wave' }), 'Teff field'),
      },
      {
        text: 'Mama mixes teff flour with water and waits for it to bubble. Then she swirls it onto the hot mitad. Little holes called "eyes" pop up!',
        say: 'mitad',
        art: () => A.svg(A.room('#f5d9a8') + H('mitad', A.mitad(380, 450, 1.5)) + H('injera', `<ellipse cx="380" cy="387" rx="128" ry="34" fill="transparent"/>`) +
          KID.mom({ x: 610, y: 470, armR: 'give', flip: true }) + KID.hana({ x: 140, y: 470, mouth: 'o', armL: 'up' }), 'Baking injera'),
      },
      {
        text: 'Time to eat! Everyone washes their hands with warm water. We eat injera with our right hand.',
        say: 'wuha',
        art: () => A.svg(A.room('#f8e7c4') + H('wuha', A.jug(390, 300, 1.4)) + `<ellipse cx="440" cy="440" rx="60" ry="16" fill="#9aa3ad"/><ellipse cx="440" cy="436" rx="50" ry="10" fill="#7cc4ff"/>` +
          H('lij', KID.dawit({ x: 520, y: 470, armR: 'give', flip: true })) + H('enat', KID.mom({ x: 300, y: 470, armR: 'give' })), 'Washing hands'),
      },
      {
        text: 'The family sits around the mesob, a colourful woven basket table. On the injera there is wot, shiro and gomen. Tap the food!',
        say: 'mesob',
        art: () => A.svg(A.room('#f8e7c4') + H('mesob', A.mesob(400, 480, 1.9)) + A.injeraPlate(400, 330, 1.25) +
          KID.hana({ x: 170, y: 480 }) + H('abat', KID.dad({ x: 650, y: 480, flip: true })) + KID.dawit({ x: 90, y: 485, flip: true }), 'Eating around the mesob'),
      },
      {
        text: 'Papa wraps a bite of injera and gently feeds it to Hana. This is a gursha, a bite given with love. Tap Papa to give a gursha!',
        say: 'gursha',
        art: () => A.svg(A.room('#f8e7c4') + A.mesob(400, 490, 1.5) + A.injeraPlate(400, 375, 0.95) +
          KID.hana({ x: 300, y: 470, mouth: 'open', s: 0.85 }) +
          H('gursha', KID.dad({ x: 470, y: 480, flip: true, armR: 'give' }) + `<circle cx="400" cy="372" r="9" fill="#e2d4b0" stroke="#c7b48a" class="bite"/>`) +
          `<g class="float-hearts"><path d="M330 300 c-6 -10 -20 -4 -14 6 l14 12 l14 -12 c6 -10 -8 -16 -14 -6z" fill="#ff5a7a"/></g>`, 'Giving a gursha'),
      },
    ],
    quiz: [
      { q: 'Injera is made from which tiny grain?', options: ['tef', 'buna', 'adey'], a: 0 },
      { q: 'What is a gursha?', options: ['gursha', 'wuha', 'mitad'], a: 0, custom: ['A loving bite fed by hand', 'A cup of water', 'A clay griddle'] },
      { q: 'What do we call the woven basket table?', options: ['rekebot', 'mesob', 'jebena'], a: 1 },
    ],
  },

  {
    id: 'enkutatash',
    title: 'Flowers for the New Year',
    am: 'እንቁጣጣሽ',
    color: '#e0a800',
    cover: () => A.svg(A.sky('day') + A.sun(650, 90) + A.hills('#8fcf6a', '#78bb55', 300) + A.flowerField(330, 40, 1, 160) + KID.hana({ x: 330, y: 450, mouth: 'open', armL: 'up' }) + A.person({ x: 450, y: 455, s: 0.72, skin: A.P.skin[3], hair: 'braids', mouth: 'open', armR: 'up' })),
    slides: [
      {
        text: 'For months it rains and rains. This is the big rainy season, called Kiremt. The hills drink up all the water.',
        say: 'kiremt',
        art: () => A.svg(A.sky('rain') + H('zinab', A.cloud(200, 90, 1.4, '#aab4c3') + A.cloud(560, 70, 1.6, '#9aa5b5') + A.rain(80, 140, 640)) +
          A.hills('#6aa35a', '#5a9450', 330) + A.tukul(600, 400, 0.9) + KID.dawit({ x: 300, y: 450, armL: 'up', armR: 'up', mouth: 'o' }), 'Rainy season'),
      },
      {
        text: 'Then, in September, the sun comes out! The hills turn bright yellow with Adey Abeba flowers. It is almost New Year: Enkutatash!',
        say: 'adey',
        art: () => A.svg(A.sky('day') + H('tsehay', A.sun(640, 100, 50)) + A.rainbow(220, 330, 200) + A.hills('#8fcf6a', '#78bb55', 300) +
          H('adey', A.flowerField(310, 46, 1, 180)) + KID.hana({ x: 360, y: 460, armL: 'up', armR: 'up', mouth: 'open' }), 'Hills of yellow flowers'),
      },
      {
        text: 'Hana and her friends wear new white dresses. They pick flowers and go door to door singing "Abebayehosh!" Tap the girls to hear the song name.',
        say: 'abebayehosh',
        art: () => A.svg(A.sky('day') + A.hills('#8fcf6a', '#78bb55', 320) + A.tree(690, 330, 0.9) + A.flowerField(380, 18, 3, 100) +
          H('abebayehosh', KID.hana({ x: 260, y: 450, mouth: 'open', armR: 'up' }) +
            A.person({ x: 370, y: 455, s: 0.72, skin: A.P.skin[3], hair: 'braids', mouth: 'open', armL: 'up' }) +
            A.person({ x: 470, y: 452, s: 0.74, skin: A.P.skin[0], hair: 'afro', mouth: 'open', armR: 'out' })) +
          `<g class="notes"><text x="300" y="200" class="note">♪</text><text x="420" y="170" class="note">♫</text><text x="520" y="210" class="note">♪</text></g>` +
          H('abeba', A.adey(215, 340, 0.9, 30)), 'Girls singing Abebayehosh'),
      },
      {
        text: 'Dawit and the boys give their neighbours bright drawings they painted. "Happy New Year!" The neighbours say thank you with bread and coins.',
        say: 'sel',
        art: () => A.svg(A.sky('day') + A.hills('#8fcf6a', '#78bb55', 330) + H('gojo', A.tukul(620, 420, 1.2)) +
          H('sel', A.drawing(330, 300, 1.2, 0, -8) + A.drawing(420, 290, 1, 1, 6)) +
          KID.dawit({ x: 280, y: 460, armR: 'give' }) + A.person({ x: 390, y: 462, s: 0.72, skin: A.P.skin[2], dress: false, outfit: '#e0473c', hair: 'afro', armR: 'give' }) +
          A.person({ x: 520, y: 460, flip: true, skin: A.P.skin[1], outfit: '#fff3df', hair: 'hood', netela: true, armR: 'give' }) +
          H('dabo', A.dabo(530, 360, 0.6)) + A.coin(475, 345) + A.coin(490, 352), 'Giving drawings to neighbours'),
      },
      {
        text: 'Did you know? The Ethiopian calendar has 13 months! Twelve months have 30 days, and the little 13th month, Pagume, has 5 or 6. Melkam Addis Amet, Happy New Year!',
        say: 'enkutatash',
        art: () => {
          let cal = '';
          for (let i = 0; i < 13; i++) {
            const x = 150 + (i % 7) * 82, y = 120 + Math.floor(i / 7) * 110;
            cal += `<g class="pop" style="animation-delay:${i * 0.08}s"><rect x="${x - 34}" y="${y - 40}" width="68" height="80" rx="10" fill="${i === 12 ? '#e0473c' : '#fff'}" stroke="#e0a800" stroke-width="4"/><rect x="${x - 34}" y="${y - 40}" width="68" height="20" rx="8" fill="${i === 12 ? '#9c2a22' : A.P.green}"/><text x="${x}" y="${y + 24}" class="calnum" fill="${i === 12 ? '#fff' : '#333'}">${i + 1}</text></g>`;
          }
          return A.svg(A.sky('day') + A.flowerField(400, 30, 7, 80) + H('enkutatash', cal) + KID.hana({ x: 690, y: 470, armL: 'wave', mouth: 'open' }), '13 months calendar');
        },
      },
    ],
    quiz: [
      { q: 'What colour are the Adey Abeba flowers?', options: ['adey', 'gomen', 'wot'], a: 0, custom: ['Yellow', 'Green', 'Red'] },
      { q: 'How many months are in the Ethiopian calendar?', options: ['a', 'b', 'c'], a: 2, custom: ['10', '12', '13'] },
      { q: 'What song do girls sing at New Year?', options: ['abebayehosh', 'selam', 'gursha'], a: 0 },
    ],
  },

  {
    id: 'meskel',
    title: 'Meskel: The Great Bonfire',
    am: 'መስቀል',
    color: '#d9473c',
    cover: () => A.svg(A.sky('dusk') + A.hills('#3d5a3a', '#2f4a30', 360) + A.demera(400, 470, 1.05, true) + KID.hana({ x: 200, y: 480 }) + KID.dawit({ x: 600, y: 480, flip: true })),
    slides: [
      {
        text: 'At the end of September, people build a tall tower of sticks called the Demera. Children help tie on yellow Meskel flowers.',
        say: 'demera',
        art: () => A.svg(A.sky('day') + A.hills('#8fcf6a', '#78bb55', 330) + A.demera(400, 470, 1.25) +
          KID.dawit({ x: 220, y: 470, armR: 'up' }) + KID.hana({ x: 580, y: 470, armR: 'give', flip: true }) + H('adey', A.adey(540, 380, 0.8, 4)), 'Building the Demera'),
      },
      {
        text: 'In the evening, families gather in the town square in their white clothes. Everyone holds a candle and walks around the Demera, singing.',
        say: 'shama',
        art: () => {
          let crowd = '';
          const sk = A.P.skin;
          for (let i = 0; i < 7; i++) crowd += A.person({ x: 90 + i * 105, y: 480, s: 0.62 + (i % 2) * 0.08, skin: sk[i % 4], hair: ['hood', 'short', 'afro', 'braids'][i % 4], netela: true, armL: 'hold', flip: i > 3 });
          let candles = '';
          for (let i = 0; i < 7; i++) candles += A.candle(90 + i * 105 + (i > 3 ? 3 : -3), 420 - (i % 2) * 6, 1);
          return A.svg(A.sky('dusk') + A.hills('#3d5a3a', '#2f4a30', 340) + A.demera(400, 380, 0.8) + crowd + H('shama', candles), 'Crowd with candles');
        },
      },
      {
        text: 'Then the Demera is lit! The fire leaps up into the night sky. Whoosh! Tap the fire to make sparks fly.',
        say: 'isat',
        art: () => A.svg(A.sky('night') + `<g class="twinkle"><circle cx="90" cy="70" r="2.5" fill="#fff"/><circle cx="700" cy="60" r="2" fill="#fff"/><circle cx="620" cy="120" r="2.5" fill="#fff"/><circle cx="170" cy="140" r="2" fill="#fff"/></g>` +
          A.hills('#24382a', '#1c2e22', 380) + A.demera(400, 470, 1.15, true) +
          KID.hana({ x: 140, y: 480, mouth: 'o', armL: 'up' }) + KID.dawit({ x: 660, y: 480, flip: true, mouth: 'open', armR: 'up' }), 'The bonfire is lit'),
      },
      {
        text: 'Meskel is so special that it is on the UNESCO list of world treasures. It is a time for families, friends and neighbours to come together.',
        say: 'meskel',
        art: () => A.svg(A.sky('dawn') + A.hills('#8fcf6a', '#78bb55', 340) + A.flowerField(380, 20, 5, 80) +
          H('meskel', `<g transform="translate(400 210)"><g class="bob"><rect x="-10" y="-110" width="20" height="200" rx="6" fill="#e9c46a"/><rect x="-80" y="-60" width="160" height="20" rx="6" fill="#e9c46a"/><circle cy="-110" r="16" fill="#e9c46a"/><circle cx="-80" cy="-50" r="14" fill="#e9c46a"/><circle cx="80" cy="-50" r="14" fill="#e9c46a"/><circle cy="90" r="14" fill="#e9c46a"/><circle r="22" fill="none" stroke="#c9961a" stroke-width="6"/></g></g>`) +
          KID.hana({ x: 200, y: 470, armL: 'wave' }) + KID.dawit({ x: 600, y: 470, armR: 'wave', flip: true }), 'Meskel cross'),
      },
    ],
    quiz: [
      { q: 'What is the tall tower of sticks called?', options: ['demera', 'mesob', 'gojo'], a: 0 },
      { q: 'What do people carry as they walk around it?', options: ['dabo', 'shama', 'sini'], a: 1 },
    ],
  },

  {
    id: 'simien',
    title: 'Animals of the High Mountains',
    am: 'የሰሜን ተራሮች እንስሳት',
    color: '#2f8f5b',
    cover: () => A.svg(A.sky('day') + A.mountains() + A.walia(560, 420, 0.9, true) + A.gelada(230, 460, 1.1)),
    slides: [
      {
        text: 'Hana and Dawit travel north to the Simien Mountains. The cliffs are so high that clouds float below them!',
        say: 'terara',
        art: () => A.svg(A.sky('day') + A.cloud(160, 260, 1.2) + A.cloud(600, 240, 1) + H('terara', A.mountains()) + A.cloud(120, 330, 0.9) + A.cloud(640, 300, 1.1) + A.cloud(400, 360, 0.7) +
          KID.hana({ x: 330, y: 470, armL: 'out' }) + KID.dawit({ x: 420, y: 472, armR: 'up' }), 'Simien Mountains'),
      },
      {
        text: 'Look, geladas! These monkeys have a bright red heart shape on their chests. They munch grass all day long, sitting in big friendly groups.',
        say: 'chilada',
        art: () => A.svg(A.sky('day') + A.mountains() + H('sar', `<g>${A.ketema(0, 470, 800)}</g>`) +
          H('chilada', A.gelada(230, 470, 1.2) + A.gelada(470, 450, 0.8, true) + A.gelada(640, 470, 1)), 'Gelada monkeys'),
      },
      {
        text: 'High on a rocky ledge stands a Walia ibex with giant curved horns. Walias live nowhere else on Earth, only here in Ethiopia!',
        say: 'walia',
        art: () => A.svg(A.sky('day') + A.mountains() + `<path d="M330 330 L640 300 L720 500 L280 500Z" fill="#7d6f63"/><path d="M330 330 L640 300 L650 320 L340 350Z" fill="#9c8d80"/>` +
          H('walia', A.walia(470, 330, 1.05)) + KID.dawit({ x: 150, y: 480, mouth: 'o', armL: 'out' }), 'Walia ibex'),
      },
      {
        text: 'Shhh... An Ethiopian wolf trots across the meadow. Its fur is red like a sunset. It is one of the rarest wolves in the world.',
        say: 'kebero',
        art: () => A.svg(A.sky('day') + A.mountains() + `<path d="M0 430 Q400 400 800 430 V500 H0Z" fill="#9cbf63"/>` + H('kebero', A.wolf(380, 470, 1.25)) +
          A.flowerField(450, 10, 11, 40), 'Ethiopian wolf'),
      },
      {
        text: 'On the way home they visit the Blue Nile Falls. People call it Tis Abay, "smoking water", because of all the mist. A rainbow shines in the spray!',
        say: 'tisisat',
        art: () => A.svg(A.sky('day') + H('tisisat', A.waterfall()) + H('kestedemena', A.rainbow(400, 440, 210)) +
          KID.hana({ x: 90, y: 470, armL: 'wave' }) + KID.dawit({ x: 720, y: 470, armR: 'up', flip: true }), 'Blue Nile Falls'),
      },
    ],
    quiz: [
      { q: 'Which animal has a red heart on its chest?', options: ['chilada', 'walia', 'kebero'], a: 0 },
      { q: 'Which animal has big curved horns?', options: ['kebero', 'walia', 'chilada'], a: 1 },
      { q: 'Tis Abay means...', options: ['a', 'b', 'c'], a: 1, custom: ['Big mountain', 'Smoking water', 'Red wolf'] },
    ],
  },
];

/* Picture icons for word cards & the matching game (viewBox 200x200) */
const ICONS = {
  jebena: () => A.icon(A.jebena(95, 180, 1.2, 0, false)),
  sini: () => A.icon(A.sini(100, 150, 4, true)),
  fendisha: () => A.icon(A.popcorn(100, 150, 1.8)),
  buna: () => A.icon(A.pan(90, 130, 1.6, 1)),
  mukecha: () => A.icon(A.mukecha(100, 190, 1.2)),
  etan: () => A.icon(A.incense(100, 180, 1.7)),
  rekebot: () => A.icon(A.rekebot(100, 160, 0.95, 5, true)),
  injera: () => A.icon(A.mitad(100, 160, 0.9)),
  mitad: () => A.icon(A.mitad(100, 170, 0.9)),
  mesob: () => A.icon(A.mesob(100, 190, 1.3, false)),
  dabo: () => A.icon(A.dabo(100, 140, 1.6)),
  tef: () => A.icon(A.teff(30, 190, 140, 140)),
  adey: () => A.icon(A.adey(100, 190, 2.2, 50)),
  tsehay: () => A.icon(A.sun(100, 100, 50, '')),
  zinab: () => A.icon(A.cloud(100, 70, 1.3, '#aab4c3') + A.rain(40, 100, 140)),
  gojo: () => A.icon(A.tukul(100, 190, 0.95)),
  demera: () => A.icon(A.demera(100, 195, 0.6)),
  shama: () => A.icon(A.candle(100, 160, 3)),
  chilada: () => A.icon(A.gelada(100, 190, 1.3)),
  walia: () => A.icon(A.walia(70, 190, 0.8)),
  kebero: () => A.icon(A.wolf(80, 180, 0.95)),
  wuha: () => A.icon(A.jug(80, 170, 1.8)),
  sel: () => A.icon(A.drawing(100, 100, 2, 1)),
  ayat: () => A.icon(KID.grandma({ x: 100, y: 200, s: 0.95 })),
  lij: () => A.icon(KID.hana({ x: 100, y: 200, s: 0.95, armL: 'wave' })),
  kestedemena: () => A.icon(A.rainbow(100, 160, 90)),
  isat: () => A.icon(`<g transform="translate(100 190) scale(.6)"><path d="M-110 0 Q-120 -120 -60 -180 Q-70 -110 -20 -150 Q-30 -240 20 -290 Q20 -200 60 -170 Q70 -230 90 -240 Q80 -150 120 -100 Q130 -40 110 0Z" fill="#ff7b1c"/><path d="M-70 0 Q-80 -90 -30 -130 Q-20 -80 10 -110 Q20 -180 40 -200 Q50 -120 80 -80 Q90 -30 70 0Z" fill="#ffb627"/></g>`),
};
