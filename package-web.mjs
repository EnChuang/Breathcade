import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// This game has one entry module and no lazy chunks. Fail if a new external
// asset appears so the offline file isn't silently shipped with broken URLs.
const read = (file) => readFile(join('dist', file), 'utf8');
let html = await read('index.html');
const moduleTag = /<script [^>]*src="([^"]+)"[^>]*><\/script>/;
const styleTag = /<link [^>]*href="([^"]+\.css)"[^>]*>/;
const js = await read(html.match(moduleTag)[1]);
const css = await read(html.match(styleTag)[1]);
if (/assets\/[^"' ]+\.(png|webp|svg|js|woff2?)/i.test(js + css)) {
  throw Error('External assets detected. Update the standalone packager.');
}
html = html.replace(moduleTag, () => '<script type="module">' +
  js.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(styleTag, () => '<style>' + css + '</style>');
await mkdir('release', { recursive: true });
await writeFile('release/Breathcade.html', html);
