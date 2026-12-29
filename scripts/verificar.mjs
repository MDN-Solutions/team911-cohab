// Confere o site gerado: links, títulos, descrições, imagens e vazamento de conteúdo pendente.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pasta = process.argv[2] ?? 'dist';
const previa = process.env.PREVIA === '1' || pasta.includes('previa');
const erros = [], avisos = [];
const html = readdirSync(pasta, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const titulos = new Map(), descricoes = new Map();
const pendentes = ['resultados', 'pessoas', 'turmas'].flatMap((n) => JSON.parse(readFileSync(`src/conteudo/${n}.json`)).filter((i) => i.status === 'pendente').map((i) => ({ ...i, arquivo: n })));

// Nome de pessoa ainda não validada também não pode vazar
const nome = (p) => (p.papel ? p.nome : undefined);

for (const arq of html) {
  const s = readFileSync(join(pasta, arq), 'utf8');
  const e = (m) => erros.push(`${arq}: ${m}`);
  const h1 = s.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) e(`tem ${h1} h1`);
  const t = s.match(/<title>(.*?)<\/title>/)?.[1], d = s.match(/name="description" content="(.*?)"/)?.[1];
  if (!t) e('sem title'); else if (titulos.has(t)) e(`title repetido de ${titulos.get(t)}`); else titulos.set(t, arq);
  if (!d) e('sem description'); else if (descricoes.has(d)) e(`description repetida de ${descricoes.get(d)}`); else descricoes.set(d, arq);
  if (d?.length > 165) avisos.push(`${arq}: description com ${d.length} caracteres`);
  if (!/<html lang="pt-BR"/.test(s)) e('sem lang pt-BR');
  for (const [tag] of s.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt(=|\s|>)/.test(tag)) e('img sem alt');
    if (!/width=/.test(tag) || !/height=/.test(tag)) e('img sem dimensões');
  }
  for (const [, h] of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const [cam, ancora] = h.split('#'); const limpo = cam.split('?')[0];
    const alvo = join(pasta, limpo.endsWith('/') ? limpo + 'index.html' : limpo);
    if (!existsSync(alvo) || statSync(alvo).isDirectory()) e(`link quebrado: ${h}`);
    else if (ancora && !readFileSync(alvo, 'utf8').includes(`id="${ancora}"`)) e(`âncora inexistente: ${h}`);
  }
  if (!previa) {
    if (/class="[^"]*\b(fita|pendente|so-previa|aviso)\b/.test(s)) e('conteúdo pendente no site público');
    for (const p of pendentes) for (const u of [p.arroba, p.local, p.professor, p.pessoa, nome(p)]) if (u && s.includes(u)) e(`"${u}" ainda está pendente em ${p.arquivo}.json`);
    if (/lorem ipsum/i.test(s) || /\b(TODO|XXX)\b/.test(s)) e('texto provisório');
  }
}
avisos.forEach((a) => console.warn('aviso  ' + a));
if (!previa && !process.env.SITE_URL) console.warn('aviso  SITE_URL não definida: o site sai com noindex e sem sitemap');
if (erros.length) { erros.forEach((x) => console.error('ERRO   ' + x)); process.exit(1); }
console.log(`ok     ${html.length} páginas conferidas em ${pasta}`);
