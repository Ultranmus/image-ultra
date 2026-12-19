import { describe, expect, it } from 'vitest';
import { defaultLabels, formatCount, type Labels } from '../i18n';
import * as arModule from './ar';
import * as deDEModule from './de-DE';
import * as esESModule from './es-ES';
import * as frFRModule from './fr-FR';
import * as hiINModule from './hi-IN';
import * as idIDModule from './id-ID';
import * as itITModule from './it-IT';
import * as jaJPModule from './ja-JP';
import * as koKRModule from './ko-KR';
import * as nlNLModule from './nl-NL';
import * as plPLModule from './pl-PL';
import * as ptBRModule from './pt-BR';
import * as ruRUModule from './ru-RU';
import * as trTRModule from './tr-TR';
import * as ukUAModule from './uk-UA';
import * as viVNModule from './vi-VN';
import * as zhCNModule from './zh-CN';
import * as zhTWModule from './zh-TW';

/** Every built-in language module, by file name (= its import path and `exports` key). */
const MODULES: Record<string, Record<string, Labels>> = {
  ar: arModule,
  'de-DE': deDEModule,
  'es-ES': esESModule,
  'fr-FR': frFRModule,
  'hi-IN': hiINModule,
  'id-ID': idIDModule,
  'it-IT': itITModule,
  'ja-JP': jaJPModule,
  'ko-KR': koKRModule,
  'nl-NL': nlNLModule,
  'pl-PL': plPLModule,
  'pt-BR': ptBRModule,
  'ru-RU': ruRUModule,
  'tr-TR': trTRModule,
  'uk-UA': ukUAModule,
  'vi-VN': viVNModule,
  'zh-CN': zhCNModule,
  'zh-TW': zhTWModule,
};
/** Each module exports one language, named after its file (zh-CN → zhCN). */
const LOCALES: Record<string, Labels> = Object.fromEntries(
  Object.entries(MODULES).map(([code, mod]) => [code, mod[code.replace('-', '')] as Labels]),
);

/**
 * Strings that may stay as in English: brand names, symbols, units, size letters, and words that are
 * spelled the same in that language. Anything else equal to English is an untranslated string.
 */
const SAME_EVERYWHERE = new Set([
  'unitPx',
  'keys.ctrl',
  'keys.tab',
  'keys.esc',
  'sizeSmall',
  'sizeMedium',
  'sizeLarge',
  'sizeHuge',
  'curveChannels.rgb',
  'sizePresetNames.ig-square',
  'sizePresetNames.ig-portrait',
]);
const SAME_IN: Record<string, string[]> = {
  ar: [],
  'de-DE': [
    'filterNames.warm',
    'filterNames.golden',
    'filterNames.teal-orange',
    'filterNames.film',
    'filterNames.retro',
    'filterNames.sepia',
    'filterNames.mono',
    'filterNames.noir',
    'sizePresetNames.story',
    'stickerNames.smile',
    'fontNames.serif',
    'fontNames.mono',
    'shapeNames.ellipse',
    'shapeNames.polygon',
    'shapeNames.text',
    'historyOriginal',
    'tools.filter',
    'tools.sticker',
    'tiltHorizontal',
    'aspectOriginal',
    'finetune.gamma',
    'finetune.vignette',
    'auto',
    'annotateModes.ellipse',
    'annotateModes.polygon',
    'annotateModes.text',
    'zoomCrop',
    'textDefault',
    'stickerTabs.emoji',
    'emojiGroups.smileys',
    'watermarkKinds.text',
    'watermarkKinds.logo',
    'watermarkPosition',
    'frameStyles.plus',
    'frameStyles.polaroid',
    'filterNone',
  ],
  'es-ES': [
    'filterNames.pastel',
    'filterNames.retro',
    'filterNames.sepia',
    'filterNames.mono',
    'filterNames.noir',
    'fontNames.serif',
    'fontNames.mono',
    'historyOriginal',
    'shortcutsGeneral',
    'tiltVertical',
    'tiltHorizontal',
    'aspectOriginal',
    'finetune.gamma',
    'auto',
    'zoomCrop',
    'stickers',
    'stickerTabs.stickers',
    'watermarkKinds.logo',
    'frameStyles.plus',
    'frameStyles.polaroid',
    'filterNone',
  ],
  'fr-FR': [
    'filterNames.chrome',
    'filterNames.teal-orange',
    'filterNames.pastel',
    'filterNames.mono',
    'filterNames.noir',
    'filterNames.cyanotype',
    'sizePresetNames.story',
    'stickerNames.smile',
    'fontNames.serif',
    'fontNames.mono',
    'shapeNames.rectangle',
    'shapeNames.ellipse',
    'shapeNames.image',
    'historyOriginal',
    'photoLabel',
    'tiltVertical',
    'tiltHorizontal',
    'aspectOriginal',
    'finetune.saturation',
    'finetune.vibrance',
    'finetune.gamma',
    'finetune.grain',
    'finetune.vignette',
    'auto',
    'annotateModes.rect',
    'annotateModes.ellipse',
    'zoomCrop',
    'redactStyle',
    'stickers',
    'stickerTabs.stickers',
    'stickerTabs.emoji',
    'emojiGroups.smileys',
    'watermarkKinds.logo',
    'watermarkPosition',
    'frameStyles.plus',
    'frameStyles.polaroid',
    'fillKinds.image',
    'filterNone',
  ],
  'hi-IN': [],
  'id-ID': [
    'filterNames.pastel',
    'filterNames.matte',
    'filterNames.film',
    'filterNames.retro',
    'filterNames.sepia',
    'filterNames.mono',
    'filterNames.noir',
    'fontNames.sans',
    'fontNames.serif',
    'fontNames.mono',
    'announceZoom',
    'tools.filter',
    'tiltHorizontal',
    'finetune.gamma',
    'font',
    'zoomCrop',
    'stickerTabs.emoji',
    'watermarkKinds.logo',
    'frameStyles.plus',
    'frameStyles.polaroid',
  ],
  'it-IT': [
    'filterNames.mono',
    'filterNames.noir',
    'fontNames.mono',
    'finetune.gamma',
    'auto',
    'font',
    'zoomCrop',
    'stickerTabs.emoji',
    'watermarkKinds.logo',
    'frameStyles.plus',
    'frameStyles.polaroid',
  ],
  'ja-JP': [],
  'ko-KR': [],
  'nl-NL': [
    'filterNames.warm',
    'filterNames.pastel',
    'filterNames.film',
    'filterNames.retro',
    'filterNames.sepia',
    'filterNames.mono',
    'filterNames.noir',
    'filterNames.amber',
    'sizePresetNames.story',
    'stickerNames.smile',
    'fontNames.mono',
    'announceZoom',
    'finetune.contrast',
    'finetune.tint',
    'finetune.gamma',
    'auto',
    'annotateModes.pen',
    'zoomCrop',
    'resizeModeCanvas',
    'stickers',
    'stickerTabs.stickers',
    'stickerTabs.emoji',
    'emojiGroups.smileys',
    'watermarkKinds.logo',
    'frameStyles.plus',
    'frameStyles.polaroid',
    'filters',
  ],
  'pl-PL': [
    'filterNames.retro',
    'filterNames.sepia',
    'filterNames.mono',
    'filterNames.noir',
    'fontNames.mono',
    'finetune.gamma',
    'auto',
    'stickerTabs.emoji',
    'watermarkKinds.logo',
    'frameStyles.plus',
    'frameStyles.polaroid',
  ],
  'pt-BR': [
    'filterNames.pastel',
    'filterNames.mono',
    'filterNames.noir',
    'sizePresetNames.story',
    'fontNames.mono',
    'historyOriginal',
    'tiltVertical',
    'tiltHorizontal',
    'aspectOriginal',
    'auto',
    'zoomCrop',
    'watermarkKinds.logo',
    'frameStyles.plus',
    'frameStyles.polaroid',
    'filterNone',
  ],
  'ru-RU': [],
  'tr-TR': [
    'filterNames.pastel',
    'filterNames.retro',
    'filterNames.mono',
    'filterNames.noir',
    'stickerTabs.emoji',
    'watermarkKinds.logo',
    'frameStyles.polaroid',
  ],
  'uk-UA': [],
  'vi-VN': [
    'filterNames.pastel',
    'filterNames.noir',
    'finetune.gamma',
    'watermarkKinds.logo',
    'frameStyles.polaroid',
  ],
  'zh-CN': [],
  'zh-TW': [],
};

type Flat = Map<string, unknown>;
/** Label paths → values; `locale` is left out, plural forms (`selectedCount`) count as one value. */
const flatten = (value: object, prefix = '', out: Flat = new Map()): Flat => {
  for (const [key, item] of Object.entries(value)) {
    if (!prefix && key === 'locale') continue;
    if (item && typeof item === 'object' && key !== 'selectedCount')
      flatten(item, `${prefix}${key}.`, out);
    else out.set(`${prefix}${key}`, item);
  }
  return out;
};
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

const english = flatten(defaultLabels);

describe.each(Object.entries(LOCALES))('%s', (code, labels) => {
  const flat = flatten(labels);

  it('is plain data, so a Server Component can pass it to the editor (no functions)', () => {
    expect(() => structuredClone(labels)).not.toThrow();
    expect(JSON.parse(JSON.stringify(labels))).toEqual(labels);
  });

  it('names its language in `locale` (used for plural rules)', () => {
    expect(labels.locale).toBe(code);
    expect(() => new Intl.PluralRules(code)).not.toThrow();
  });

  it('has exactly the English keys (groups included)', () => {
    expect([...flat.keys()].sort()).toEqual([...english.keys()].sort());
  });

  it('keeps every {placeholder} of the English text', () => {
    const wrong = [...english].filter(
      ([key, text]) =>
        typeof text === 'string' &&
        typeof flat.get(key) === 'string' &&
        placeholders(text).join() !== placeholders(flat.get(key) as string).join(),
    );
    expect(wrong.map(([key]) => key)).toEqual([]);
  });

  it('translates every string (except brand names, symbols and same-spelled words)', () => {
    const allowed = new Set([...SAME_EVERYWHERE, ...(SAME_IN[code] ?? [])]);
    const untranslated = [...flat]
      .filter(([key, text]) => text === english.get(key) && !allowed.has(key))
      .map(([key]) => key);
    expect(untranslated).toEqual([]);
  });

  it('lists only strings that really are the same as English as allowed', () => {
    const stale = (SAME_IN[code] ?? []).filter((key) => flat.get(key) !== english.get(key));
    expect(stale).toEqual([]);
  });

  it('writes the count into the count label (1 and 2 may be words, as in Arabic)', () => {
    const format = (count: number) => formatCount(labels.selectedCount, count, labels.locale);
    for (const count of [1, 2]) expect(format(count)).not.toBe('');
    for (const count of [0, 5, 11, 21, 22, 100, 101])
      expect(format(count)).toContain(String(count));
    expect(format(5)).not.toContain('{count}');
  });
});

// That every file here is built and listed in package.json `exports` is checked by `pnpm check:package`.
describe('packaging', () => {
  it('names each export after its file (zh-CN → zhCN), one export per file', () => {
    for (const [code, mod] of Object.entries(MODULES))
      expect(Object.keys(mod)).toEqual([code.replace('-', '')]);
  });
});
