import dados from '../conteudo/site.json';

export const site = dados;

/** Na prévia, o que falta confirmar aparece com a etiqueta. No site público, some. */
export const PREVIA = process.env.PREVIA === '1';
/** Só o domínio final pode aparecer no Google. */
export const INDEXAR = !!process.env.SITE_URL && !PREVIA;

export const paginas = [
  { href: '/historia/', nome: 'História' },
  { href: '/modalidades/', nome: 'Modalidades' },
  { href: '/horarios/', nome: 'Horários' },
  { href: '/equipe/', nome: 'Equipe' },
  { href: '/projeto-social/', nome: 'Projeto social' },
  { href: '/contato/', nome: 'Contato' },
];

export const whats = (texto: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(texto)}`;

export const dias = [
  ['segunda', 'Segunda'], ['terca', 'Terça'], ['quarta', 'Quarta'], ['quinta', 'Quinta'],
  ['sexta', 'Sexta'], ['sabado', 'Sábado'], ['domingo', 'Domingo'],
] as const;

const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "2025-11" → "novembro de 2025" · "2026-09-06" → "6 de setembro de 2026" */
export function dataPt(iso: string) {
  const [a, m, d] = iso.split('-');
  return `${d ? `${Number(d)} de ` : ''}${meses[Number(m) - 1]} de ${a}`;
}

/** "18:50" → "18h50" · "19:00" → "19h" */
export const hora = (h: string) => `${Number(h.slice(0, 2))}h${h.slice(3) === '00' ? '' : h.slice(3)}`;

export const lista = (v: string[]) => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} e ${v.at(-1)}`);

type Turma = { dia: string; inicio: string; modalidade: string; turma: string; de?: number; ate?: number };

/** Junta os dias que têm a mesma turma no mesmo horário: "Terça e quinta, 19h". */
export function encontros(turmas: Turma[]) {
  const g = new Map<string, Turma & { dias: string[] }>();
  const n = (d: string) => dias.findIndex(([id]) => id === d);
  for (const t of [...turmas].sort((a, b) => n(a.dia) - n(b.dia) || a.inicio.localeCompare(b.inicio))) {
    const k = `${t.turma}|${t.inicio}`;
    if (!g.has(k)) g.set(k, { ...t, dias: [] });
    g.get(k)!.dias.push(dias.find(([id]) => id === t.dia)![1].toLowerCase());
  }
  return [...g.values()].map((t) => ({ ...t, quando: `${lista(t.dias)}, ${hora(t.inicio)}` }));
}

/** As coleções vêm em ordem de id; isto devolve a ordem do arquivo JSON. */
export const naOrdem = (ids: { id: string }[]) => (a: { id: string }, b: { id: string }) =>
  ids.findIndex((i) => i.id === a.id) - ids.findIndex((i) => i.id === b.id);

export const visivel = (item: { data: { status: string } }) => PREVIA || item.data.status === 'publicado';
export const caixaBaixa = (nome: string) => (nome === 'MMA' ? nome : nome.toLowerCase());
