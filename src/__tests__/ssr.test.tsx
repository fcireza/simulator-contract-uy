// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from '../entry-server';
import { guideIntroContent, structureDataList } from '../data/guideData';

const h1s = (html: string) => [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map((match) => match[1]);

describe('server render', () => {
  it.each([
    ['/', 'Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay'],
    ['/guia', 'Guía para contractors IT en Uruguay'],
    ['/acerca', 'Acerca del Simulador'],
  ] as const)('renders %s with one h1 and without browser globals', (path, title) => {
    expect(typeof window).toBe('undefined');

    expect(h1s(render(path))).toEqual([title]);
  });

  it('includes the text of collapsed guide sections', () => {
    const html = render('/guia');

    expect(html).toContain(guideIntroContent.split('\n')[0]);
    // Unipersonal starts collapsed.
    expect(html).toContain(structureDataList[0].description);
  });
});
