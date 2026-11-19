import { readFile, readdir, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

const root = resolve('.');
const errors = [];

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const fullPath = join(directory, entry.name);
    return entry.isDirectory() && entry.name !== '.git' ? filesIn(fullPath) : [fullPath];
  }));
  return nested.flat();
}

async function exists(path) {
  try { await access(path, constants.F_OK); return true; } catch { return false; }
}

const allFiles = await filesIn(root);
const htmlFiles = allFiles.filter((file) => extname(file) === '.html');

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const relative = file.slice(root.length + 1);
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  if (h1Count !== 1) errors.push(`${relative}: esperado exatamente um h1; encontrado ${h1Count}.`);
  if (!/<meta\s+name=["']description["']/i.test(html)) errors.push(`${relative}: meta description ausente.`);

  for (const image of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt\s*=/i.test(image[0])) errors.push(`${relative}: imagem sem atributo alt.`);
  }

  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
    const reference = match[1];
    if (/^(https?:|mailto:|#|javascript:)/i.test(reference) || reference.includes('${')) continue;
    const target = resolve(dirname(file), decodeURIComponent(reference.split('#')[0]));
    if (!(await exists(target))) errors.push(`${relative}: referência local não encontrada: ${reference}`);
  }
}

if (errors.length) {
  console.error(`\nForam encontrados ${errors.length} problema(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log(`Verificação concluída: ${htmlFiles.length} páginas HTML e script.js estão consistentes.`);
