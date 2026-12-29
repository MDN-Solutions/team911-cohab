// Junta as páginas de dist-previa em um único HTML navegável (para mostrar a prévia em qualquer hospedagem simples).
// Uso: node scripts/previa-unica.mjs <pasta de saída>
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const de = 'dist-previa', para = process.argv[2] ?? 'previa-unica';
const rotas = ['inicio', 'historia', 'modalidades', 'horarios', 'equipe', 'projeto-social', 'contato', 'privacidade', 'validacao'];
const ler = (r) => readFileSync(join(de, r === 'inicio' ? '' : r, 'index.html'), 'utf8');
const arquivo = (h) => readFileSync(join(de, h), 'utf8');

const css = new Set(), scripts = new Set(), titulos = {};
const link = (s) => s
  .replace(/href="\/contato\/\?modalidade=[\w-]+"/g, 'href="#contato"')
  .replace(/href="\/modalidades\/#([\w-]+)"/g, 'href="#$1"')
  .replace(/href="\/([\w-]+)\/"/g, 'href="#$1"')
  .replace(/href="\/"/g, 'href="#inicio"')
  .replace(/([ "(,])\/ativos\//g, '$1ativos/');

let secoes = '', casca = '';
for (const r of rotas) {
  let s = ler(r);
  titulos[r] = s.match(/<title>(.*?)<\/title>/)[1];
  for (const [, h] of s.matchAll(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g)) css.add(arquivo(h));
  for (const [, c] of s.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css.add(c);
  for (const [, at, c] of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/ld\+json/.test(at)) continue;
    const src = at.match(/src="([^"]+)"/)?.[1];
    scripts.add(src ? arquivo(src) : c);
  }
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');
  const m = s.match(/(<main[^>]*>)([\s\S]*)<\/main>/);
  secoes += `<div data-rota="${r}"${r === 'inicio' ? '' : ' hidden'}>${m[2]}</div>\n`;
  if (r === 'inicio') casca = s.replace(m[2], '%%PAGINAS%%');
}

const corpo = casca.match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace('%%PAGINAS%%', () => secoes);
const roteador = `
const titulos=${JSON.stringify(titulos)};
const main=document.getElementById('conteudo');
const ir=(primeira)=>{
  let h=decodeURIComponent(location.hash.slice(1));
  if(h==='conteudo')return main.focus();
  if(!h)h='inicio';
  let alvo=null,p=main.querySelector(':scope>[data-rota="'+CSS.escape(h)+'"]');
  if(!p){alvo=document.getElementById(h);p=alvo&&alvo.closest('[data-rota]')}
  if(!p)return;
  const r=p.dataset.rota;
  for(const o of main.children)o.hidden=o!==p;
  document.title=titulos[r];
  document.querySelectorAll('.topo nav a').forEach(a=>a.getAttribute('href')==='#'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(alvo)alvo.scrollIntoView();else if(primeira!==true){scrollTo(0,0);main.focus({preventScroll:true})}
};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  if(a.dataset.modalidade)document.dispatchEvent(new CustomEvent('escolher-modalidade',{detail:a.dataset.modalidade}));
  if(a.getAttribute('href')===location.hash)ir();
});
addEventListener('hashchange',ir);ir(true);`;

// Repõe o que a pessoa marcou no formulário se a página recarregar por causa de uma versão nova
const memoria = existsSync('scripts/memoria.txt') ? readFileSync('scripts/memoria.txt', 'utf8') : '';

const html = link(`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Site da TEAM911 (prévia)</title>
<meta name="claude:search" content="Prévia navegável do site da TEAM911 / COHAB 911, equipe de artes marciais de Olinda. Tem início, história, modalidades, horários, equipe, projeto social, contato e a lista do que falta confirmar. Preto, branco e vermelho do logo, letreiro All for a Dream e grade da semana. Site institucional de academia, landing page.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#000000">
<style>${[...css].join('\n').replace(/url\(\/ativos\//g, 'url(ativos/')}
[data-rota][hidden]{display:none}</style>
</head>
<body>
${corpo}
${[...scripts].map((c) => `<script type="module">${c}</script>`).join('\n')}
<script type="module">${roteador}</script>
${memoria}
</body>
</html>`);

rmSync(para, { recursive: true, force: true });
mkdirSync(para, { recursive: true });
cpSync(join(de, 'ativos'), join(para, 'ativos'), { recursive: true });
writeFileSync(join(para, 'index.html'), html);
const usados = new Set([...html.matchAll(/ativos\/[\w.\-]+/g)].map((m) => m[0]));
const { readdirSync } = await import('node:fs');
for (const f of readdirSync(join(para, 'ativos'))) if (!usados.has('ativos/' + f)) rmSync(join(para, 'ativos', f));
const sobra = html.match(/(?:href|src|srcset)="\/[^"]*"/g);
if (sobra) console.warn('caminhos absolutos restantes:', sobra.slice(0, 5));
console.log('prévia única em', para, Math.round(html.length / 1024) + ' KB,', usados.size, 'arquivos');
