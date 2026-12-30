// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render } from '../entry-server';
import { ROUTE_PATHS } from '../seo/routes';

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('server render of every page', () => {
  it.each(ROUTE_PATHS)('%s has one h1 and skips no heading level', (path) => {
    const levels = [...parse(render(path)).querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));

    expect(levels.filter((level) => level === 1)).toEqual([1]);
    // The footer heading closes every page
    expect(levels.filter((level, i) => level > (levels[i - 1] ?? 0) + 1)).toEqual([]);
  });
});
