import { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, CircleAlert } from 'lucide-react';
import { LANGUAGES, pickText } from '../auth/permissions.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { WorkflowPanel } from '../library/WorkflowPanel.jsx';
import { SlidePreview } from './SlidePreview.jsx';

export function ReviewStep({ story, onAction, busy }) {
  const [i, setI] = useState(0);
  const [lang, setLang] = useState(story.originalLanguage);
  const slide = story.slides[i];
  const problems = story.checklist || [];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold">{pickText(story.translations, 'title')}</h3>
            <div className="flex gap-1.5" role="tablist" aria-label="Preview language">
              {LANGUAGES.map((l) => (
                <button key={l.code} type="button" role="tab" aria-selected={lang === l.code} onClick={() => setLang(l.code)} className={`rounded-full px-3 py-1 text-sm font-bold ring-2 ${lang === l.code ? 'bg-brand-500 text-white ring-brand-500' : 'ring-line'}`}>{l.native}</button>
              ))}
            </div>
          </div>
          {story.slides.length ? (
            <div className="mt-4">
              <SlidePreview slide={slide} lang={lang} characters={story.characters} />
              <div className="mt-4 flex items-center justify-center gap-4">
                <Button variant="secondary" icon={ChevronLeft} disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Previous slide" />
                <span className="font-bold">{i + 1} / {story.slides.length}</span>
                <Button variant="secondary" icon={ChevronRight} disabled={i >= story.slides.length - 1} onClick={() => setI(i + 1)} aria-label="Next slide" />
              </div>
            </div>
          ) : (
            <p className="mt-3 text-ink-muted">This story has no slides yet.</p>
          )}
        </Card>
      </div>
      <div className="space-y-4">
        <Card>
          <h3 className="font-extrabold">Missing content check</h3>
          {problems.length ? (
            <ul className="mt-3 space-y-2" aria-label="Problems">
              {problems.map((p, n) => (
                <li key={n} className="flex gap-2 text-sm"><CircleAlert className="mt-0.5 size-4 shrink-0 text-berbere-500" aria-hidden />{p.message}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 flex items-center gap-2 text-sm font-bold text-brand-700"><CheckCircle2 className="size-5" aria-hidden /> Everything needed is here.</p>
          )}
          <p className="mt-3 text-xs text-ink-muted">Every change is saved as a draft as you go.</p>
        </Card>
        <WorkflowPanel item={story} kind="story" busy={busy} onAction={onAction} />
      </div>
    </div>
  );
}
