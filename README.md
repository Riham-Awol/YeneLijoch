# YeneLijoch · የኔ ልጆች

*"My Children"*: an app that teaches kids about Ethiopian culture. It has swipeable, interactive picture stories, Amharic words, the Fidel alphabet and a matching game.

## What's inside

**📚 Picture stories.** Swipe or use the arrows to turn pages. Tap things in the pictures (yellow dots show where) to hear and learn the Amharic word, with a fun fact. Each story ends with a quiz worth up to 3 ⭐.

| Story | Amharic | Learn about |
|---|---|---|
| Grandma's Coffee Ceremony | የአያቴ ቡና | jebena, sini, roasting, the 3 rounds: Abol, Tona, Bereka |
| Injera and the Gursha | እንጀራና ጉርሻ | teff, the mitad, the mesob, wot, sharing a gursha |
| Flowers for the New Year | እንቁጣጣሽ | Kiremt rains, Adey Abeba, Abebayehosh, the 13-month calendar |
| Meskel: The Great Bonfire | መስቀል | the Demera, candles, the bonfire (tap for sparks!) |
| Animals of the High Mountains | የሰሜን ተራሮች እንስሳት | gelada, walia ibex, Ethiopian wolf, Blue Nile Falls |

**🗣️ Words.** About 50 picture word cards, grouped by topic. Tap a card to hear the word.

**ሀ Fidel.** Tap a letter to see its 7 vowel forms.

**🎲 Play.** Look at a picture and pick the matching Amharic word.

Other features:
- Read-aloud (🔊) for one page, or auto-read (▶) for every page.
- Works offline once loaded, and can be installed to a phone's home screen.

## Run it

It needs no build step and no dependencies, just static files:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static host works too, such as GitHub Pages or Netlify.

## Project layout

```
index.html        app shell + shared sky gradients
css/styles.css    layout, animations, tibeb-pattern styling
js/art.js         SVG illustration kit (people, jebena, mesob, animals, scenes…)
js/stories.js     WORDS dictionary, STORIES (slides + quizzes), ICONS
js/app.js         router, swipe reader, word bubbles, quiz, words, fidel, game
sw.js             offline cache
```

## Adding a story

Add an object to `STORIES` in `js/stories.js`:

```js
{
  id: 'timket', title: 'Timket by the Water', am: 'ጥምቀት', color: '#3a7bd5',
  cover: () => A.svg(/* scene */),
  slides: [{ text: '…', say: 'wordKey', art: () => A.svg(A.sky('day') + H('wordKey', /* drawing */)) }],
  quiz: [{ q: '…?', options: ['wordKey', 'other', 'other2'], a: 0 }],
}
```

- Wrap anything tappable with `H('wordKey', svg)`.
- Add any new words to `WORDS`.

## Notes on audio

The app uses the device's built-in speech voice. Most devices don't have an Amharic voice, so for Amharic words the app reads out the pronunciation guide (e.g. "je-BE-na") instead. Recorded audio from a native speaker would be a good improvement.
