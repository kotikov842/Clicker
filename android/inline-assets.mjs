import fs from 'fs';
import path from 'path';

const dist = process.argv[2] ?? 'dist';
const htmlPath = path.join(dist, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

html = html.replace(
  /<script type="module"[^>]*src="\.?\/?([^"]+)"[^>]*><\/script>/g,
  (_, src) => {
    const code = fs.readFileSync(path.join(dist, src), 'utf8');
    return `<script type="module">\n${code.replace(/<\/script>/g, '<\\/script>')}\n</script>`;
  },
);

html = html.replace(
  /<link rel="stylesheet"[^>]*href="\.?\/?([^"]+)"[^>]*>/g,
  (_, href) => {
    const css = fs.readFileSync(path.join(dist, href), 'utf8');
    return `<style>\n${css}\n</style>`;
  },
);

fs.writeFileSync(htmlPath, html);
const external = [...html.matchAll(/(?:src|href)="(?!data:|#)([^"]+)"/g)]
  .map((m) => m[1])
  .filter((u) => !/\.?\/logo\//.test(u));
if (external.length > 0) {
  console.error('Остались внешние ссылки:', external);
  process.exit(1);
}
console.log('assets inlined into index.html');
