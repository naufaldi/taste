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
