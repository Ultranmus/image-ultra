import { describe, expect, it } from 'vitest';
import { defaultLabels, formatCount, mergeLabels } from './i18n';

describe('labels', () => {
  it('merges groups key by key, keeping the other defaults', () => {
    const labels = mergeLabels({
      filterNames: { vivid: 'Lebendig' },
      steps: { crop: 'Zuschneiden' },
    });
    expect(labels.filterNames['vivid']).toBe('Lebendig');
    expect(labels.filterNames['noir']).toBe(defaultLabels.filterNames['noir']);
    expect(labels.steps.crop).toBe('Zuschneiden');
    expect(labels.steps.rotate).toBe('Rotate');
    expect(labels.undo).toBe('Undo');
  });

  it('has an English name for every built-in filter, size and sticker', () => {
    expect(Object.keys(defaultLabels.filterNames)).toHaveLength(28);
    expect(Object.values(defaultLabels.sizePresetNames)).toContain('Instagram 1:1');
    expect(defaultLabels.stickerNames['star']).toBe('Star');
  });

  it('picks plural forms by the language rules, falling back to `other`', () => {
    const forms = {
      one: '{count} файл',
      few: '{count} файла',
      many: '{count} файлов',
      other: '{count} файла',
    };
    expect([1, 3, 5, 21, 22, 25, 111].map((n) => formatCount(forms, n, 'ru'))).toEqual([
      '1 файл',
      '3 файла',
      '5 файлов',
      '21 файл',
      '22 файла',
      '25 файлов',
      '111 файлов',
    ]);
    expect(formatCount({ one: '{count} item', other: '{count} items' }, 1)).toBe('1 item');
    expect(formatCount({ other: '{count} x' }, 1, 'en')).toBe('1 x');
    expect(formatCount({ one: 'a', other: '{count} b' }, 1, 'not a locale!')).toBe('1 b');
  });

  it('merges plural forms and `locale` as single values, not groups', () => {
    const labels = mergeLabels({ locale: 'pl', selectedCount: { one: 'jeden', other: '{count}' } });
    expect(labels.locale).toBe('pl');
    expect(labels.selectedCount).toEqual({ one: 'jeden', other: '{count}' });
  });

  it('fills count labels from a template or a plural function', () => {
    expect(formatCount('{count} selected', 3)).toBe('3 selected');
    const arabic = (n: number) => (n === 2 ? 'عنصران محددان' : `${n} عناصر محددة`);
    expect(formatCount(arabic, 2)).toBe('عنصران محددان');
    expect(formatCount(mergeLabels({ selectedCount: arabic }).selectedCount, 5)).toBe(
      '5 عناصر محددة',
    );
  });
});
