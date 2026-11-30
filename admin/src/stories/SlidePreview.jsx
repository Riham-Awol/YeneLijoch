import { Lightbulb } from 'lucide-react';

/** Phone-shaped preview of how a slide looks in the app. */
export function SlidePreview({ slide, lang, characters, compact = false }) {
  const img = slide.illustration?.variants?.['960']?.url || slide.illustration?.url;
  const charName = (id) => {
    const c = characters.find((x) => x.id === id);
    return c?.translations?.[lang]?.name || c?.translations?.en?.name || 'Character';
  };
  const text = slide.translations?.[lang]?.text;
  return (
    <div className={`mx-auto overflow-hidden rounded-[2rem] border-[6px] border-ink bg-ink shadow-lg ${compact ? 'max-w-xs' : 'max-w-sm'}`} lang={lang}>
      <div className="relative aspect-[8/5] bg-stone-800">
        {img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm font-bold text-stone-300">No illustration yet</div>}
        <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-xs font-bold text-white">{slide.position}</span>
      </div>
      <div className="space-y-2 bg-cream p-4">
        {text ? <p className="text-lg font-semibold leading-snug">{text}</p> : <p className="text-sm italic text-ink-muted">No text in this language yet.</p>}
        {slide.dialogue?.map((d, i) => {
          const line = d.translations?.[lang]?.line;
          return line ? (
            <div key={d.id || i} className="rounded-2xl rounded-tl-none bg-white px-3 py-2 shadow-sm">
              <div className="text-xs font-extrabold text-brand-700">{charName(d.characterId)}</div>
              <div className="font-semibold">“{line}”</div>
            </div>
          ) : null;
        })}
        {slide.fact && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sun-400/30 px-3 py-1 text-xs font-bold">
            <Lightbulb className="size-3.5" aria-hidden /> Did you know?
          </div>
        )}
      </div>
    </div>
  );
}
