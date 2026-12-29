import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Regra de ouro do conteúdo: nada entra como "publicado" sem fonte.
 * E1 fonte oficial (federação, diretório) · E2 perfil da equipe · E3 pessoa ligada · E4 secundária · E5 hipótese
 */
const base = {
  status: z.enum(['publicado', 'pendente']),
  nivel: z.enum(['E1', 'E2', 'E3', 'E4', 'E5']),
  fonte: z.url(),
  fonteNome: z.string().optional(),
  pergunta: z.string().optional(),
};
const json = (nome: string) => file(`src/conteudo/${nome}.json`);

export const collections = {
  marcos: defineCollection({
    loader: json('marcos'),
    schema: z.object({ ...base, ano: z.string(), quando: z.string().optional(), titulo: z.string(), texto: z.string() }),
  }),
  modalidades: defineCollection({
    loader: json('modalidades'),
    schema: z.object({ nome: z.string(), resumo: z.string(), texto: z.string(), pergunta: z.string().optional() }),
  }),
  pessoas: defineCollection({
    loader: json('pessoas'),
    schema: z.object({ ...base, nome: z.string(), apelido: z.string().optional(), arroba: z.string(), papel: z.string(), texto: z.string() }),
  }),
  resultados: defineCollection({
    loader: json('resultados'),
    schema: z
      .object({
        ...base,
        pessoa: z.string(),
        arroba: z.string().optional(),
        colocacao: z.number().int().min(1),
        /** Mês da competição (AAAA-MM). */
        data: z.string().optional(),
        /** Mês da publicação, quando a data da competição não foi confirmada. */
        publicadoEm: z.string().optional(),
        evento: z.string(),
        categoria: z.string(),
        divisao: z.string().optional(),
        entidade: z.string().optional(),
        origem: z.enum(['oficial', 'relato']),
      })
      .refine((r) => r.status === 'pendente' || r.data, { message: 'Resultado publicado precisa da data da competição, não só da publicação.' }),
  }),
  turmas: defineCollection({
    loader: json('turmas'),
    schema: z
      .object({
        dia: z.enum(['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo']),
        inicio: z.string().regex(/^\d{2}:\d{2}$/),
        modalidade: z.string(),
        turma: z.string(),
        de: z.number().optional(),
        ate: z.number().optional(),
        professor: z.string().optional(),
        status: z.enum(['publicado', 'pendente']),
        /** Data em que a equipe publicou ou confirmou este horário. */
        publicadaEm: z.string(),
        fonte: z.url(),
      })
      .refine((t) => t.status === 'pendente' || /^\d{4}-\d{2}-\d{2}$/.test(t.publicadaEm), { message: 'Turma publicada precisa de "publicadaEm" (AAAA-MM-DD).' }),
  }),
};
