import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, URL } from 'node:url';
import { parse } from 'parse5';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const origin = 'https://taste.naufaldi.com';
const pages = new Map(readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((file) => file.isFile() && file.name === 'index.html')
  .map(({ parentPath, name }) => {
    const directory = relative(dist, parentPath).split(sep).join('/');
    return [directory ? `/${directory}/` : '/', join(parentPath, name)];
  }));

function* elements(node) {
  for (const child of node.childNodes ?? []) {
    if (child.tagName) yield child;
    yield* elements(child);
  }
}

const attribute = (element, name) => element.attrs.find((attr) => attr.name === name)?.value;

test('the sitemap lists each built page once at its canonical URL', () => {
  const xml = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.ok(pages.has('/'), 'No home page in the build');
  assert.deepEqual(urls.sort(), [...pages.keys()].map((path) => origin + path).sort());
});

test('built pages agree with the sitemap URL form in metadata and internal page links', () => {
  for (const [path, file] of pages) {
    const canonical = origin + path;
    const tags = [...elements(parse(readFileSync(file, 'utf8')))];
    const canonicals = tags.filter((tag) => tag.tagName === 'link' && attribute(tag, 'rel') === 'canonical');
    const socialUrls = tags.filter((tag) => tag.tagName === 'meta' && attribute(tag, 'property') === 'og:url');
    assert.deepEqual(canonicals.map((tag) => attribute(tag, 'href')), [canonical], `${path} canonical`);
    assert.deepEqual(socialUrls.map((tag) => attribute(tag, 'content')), [canonical], `${path} og:url`);

    for (const tag of tags) {
      const href = tag.tagName === 'a' && attribute(tag, 'href');
      if (!href) continue;
      const target = new URL(href, canonical);
      if (target.origin === origin && !extname(target.pathname)) {
        assert.ok(pages.has(target.pathname), `${path} links to a noncanonical or missing page: ${href}`);
      }
    }
  }
});

test('every Index card shows a lazy local image of the save, or the palette strip for a color save', () => {
  const covers = [...elements(parse(readFileSync(pages.get('/'), 'utf8')))]
    .filter((tag) => attribute(tag, 'class')?.split(' ').includes('save-cover'));
  const savePages = [...pages.keys()].filter((path) => /^\/(component|blog|website|color|source)\/[^/]+\/$/.test(path));
  assert.equal(covers.length, savePages.length);

  for (const cover of covers) {
    if (attribute(cover, 'class').includes('palthumb')) continue;
    assert.equal(cover.tagName, 'img', 'A save card has an empty image area; give the save a real thumb');
    assert.equal(attribute(cover, 'loading'), 'lazy');
    assert.ok(readFileSync(join(dist, attribute(cover, 'src'))).length > 0);
  }
});

for (const [path, source, count] of [
  ['/source/ten-hero-sections/', 'https://x.com/1Aakib/status/2129559480958611794', 10],
  ['/source/tulytix-landing/', 'https://x.com/uihashir/status/2129739462309724333', 4],
]) {
  test(`${path} keeps every source image beside its lesson without eager loading`, () => {
    const tags = [...elements(parse(readFileSync(pages.get(path), 'utf8')))];
    const figures = tags.filter((tag) => tag.tagName === 'figure');
    assert.equal(figures.length, count);
    const titles = new Set();

    for (const [index, figure] of figures.entries()) {
      const parts = [...elements(figure)];
      const [title] = parts.find((tag) => tag.tagName === 'h3').childNodes;
      titles.add(title.value);
      assert.equal(attribute(parts.find((tag) => tag.tagName === 'a'), 'href'), `${source}/photo/${index + 1}`);
      assert.ok(parts.find((tag) => tag.tagName === 'p').childNodes[0].value.trim());
      const image = parts.find((tag) => tag.tagName === 'img');
      assert.equal(attribute(image, 'loading'), 'lazy');
      assert.ok(attribute(image, 'alt'));
      assert.ok(Number(attribute(image, 'width')) > 0 && Number(attribute(image, 'height')) > 0);
      for (const candidate of attribute(image, 'srcset').split(',')) {
        const [url] = candidate.trim().split(' ');
        assert.ok(readFileSync(join(dist, url)).length > 0);
      }
    }
    assert.equal(titles.size, count);
  });
}
