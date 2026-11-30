import { LANGUAGES } from '../auth/permissions.js';

const blankText = () => ({ en: '', am: '', om: '' });
export const newOption = (extra = {}) => ({ id: undefined, isCorrect: false, side: null, matchKey: null, imageAssetId: null, image: null, text: blankText(), ...extra });

/** Editor state from an API question (or a new one). */
export function toDraft(q) {
  return {
    type: q?.type ?? 'MULTIPLE_CHOICE',
    minAge: String(q?.minAge ?? 3),
    imageAssetId: q?.imageAssetId ?? null,
    image: q?.image ?? null,
    audioAssetId: q?.audioAssetId ?? null,
    audio: q?.audio ?? null,
    answerTrue: q?.answerTrue ?? null,
    prompt: Object.fromEntries(LANGUAGES.map((l) => [l.code, q?.translations?.[l.code]?.prompt ?? ''])),
    explanation: Object.fromEntries(LANGUAGES.map((l) => [l.code, q?.translations?.[l.code]?.explanation ?? ''])),
    promptAudio: Object.fromEntries(LANGUAGES.map((l) => [l.code, q?.promptAudio?.[l.code] ?? null])),
    options: (q?.options ?? [newOption({ isCorrect: true }), newOption()]).map((o) => ({ ...o, text: Object.fromEntries(LANGUAGES.map((l) => [l.code, o.translations?.[l.code]?.text ?? o.text?.[l.code] ?? ''])) })),
  };
}

/** API body from the editor state. Languages without a prompt are removed (null) when editing. */
export function toBody(d, existing) {
  const translations = {};
  for (const { code } of LANGUAGES) {
    if (d.prompt[code].trim()) translations[code] = { prompt: d.prompt[code].trim(), explanation: d.explanation[code].trim() || null, promptAudioAssetId: d.promptAudio[code]?.id ?? null };
    else if (existing?.translations?.[code]) translations[code] = null;
  }
  const options =
    d.type === 'TRUE_FALSE'
      ? []
      : d.options.map((o, i) => {
          const prev = existing?.options?.find((x) => x.id === o.id);
          const tr = {};
          for (const { code } of LANGUAGES) {
            if (o.text[code].trim()) tr[code] = { text: o.text[code].trim() };
            else if (prev?.translations?.[code]) tr[code] = null;
          }
          return {
            ...(o.id ? { id: o.id } : {}),
            isCorrect: d.type === 'MATCHING' ? false : !!o.isCorrect,
            side: d.type === 'MATCHING' ? o.side : null,
            matchKey: d.type === 'MATCHING' ? o.matchKey || `p${Math.floor(i / 2)}` : null,
            imageAssetId: o.imageAssetId ?? null,
            translations: tr,
          };
        });
  return {
    type: d.type,
    minAge: Number(d.minAge),
    imageAssetId: d.imageAssetId,
    audioAssetId: d.type === 'AUDIO_CHOICE' ? d.audioAssetId : null,
    answerTrue: d.type === 'TRUE_FALSE' ? d.answerTrue : null,
    translations,
    options,
  };
}

