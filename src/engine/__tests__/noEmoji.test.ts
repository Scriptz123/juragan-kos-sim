import { describe, expect, it } from 'vitest';

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

const rawSourceFiles = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('Zero-Emoji Policy Enforcement', () => {
  it('contains zero Unicode emoji characters anywhere in src/', () => {
    const entries = Object.entries(rawSourceFiles).filter(
      ([filePath]) => !filePath.endsWith('noEmoji.test.ts'),
    );
    expect(entries.length).toBeGreaterThan(10);

    const violations: string[] = [];
    for (const [filePath, content] of entries) {
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (EMOJI_REGEX.test(line)) {
          violations.push(`${filePath}:${idx + 1} -> ${line.trim()}`);
        }
      });
    }

    expect(violations).toEqual([]);
  });
});
