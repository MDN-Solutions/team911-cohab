# Site da TEAM911 / COHAB 911

Site estático em Astro. Conteúdo em JSON, com fonte e status de cada fato. Não coleta dados e não depende de serviço externo.

## Rodar

Precisa de Node 22.23.4 ou mais novo.

```sh
npm install
npm run dev      # desenvolvimento, com as pendências visíveis
npm run previa   # gera dist-previa: tudo, com a etiqueta "A confirmar"
npm run build    # gera dist: só o que está publicado
```

`build` e `previa` terminam com uma conferência automática (`scripts/verificar.mjs`). Ela para o processo se achar link quebrado, título repetido, imagem sem texto alternativo ou qualquer dado pendente no site público.

## Como mudar uma informação

Tudo fica em `src/conteudo/`. Cada item tem `status`: `pendente` aparece só na prévia, `publicado` aparece no site.

| O que mudou | Arquivo | O que fazer |
|---|---|---|
| Horário de uma turma | `turmas.json` | Edite `dia`, `inicio`, `modalidade` e `turma`. Atualize `publicadaEm`. A grade, a página de modalidades e a contagem de treinos mudam sozinhas. |
| Data da grade | `site.json` | `grade.publicadaEm` e `grade.fonte`. |
| WhatsApp, endereço, Instagram | `site.json` | `whatsapp` no formato país + DDD + número (`5581993022709`) e `telefone` como deve ser lido. |
| Professor | `pessoas.json` | Texto aprovado por ele e `"status": "publicado"`. |
| Resultado de atleta | `resultados.json` | Com autorização: `"data": "AAAA-MM"` da competição, categoria e status. Sem a data da competição o build falha. |
| Marco da história | `marcos.json` | Novo item com `fonte` e `nivel`. O `id` define a ordem. |

Níveis de evidência: E1 fonte oficial, E2 perfil da equipe, E3 pessoa ligada, E4 fonte secundária, E5 hipótese.

O campo `pergunta` só aparece na prévia. As perguntas para a administração ficam em `validacao.json` e viram a página `/validacao/` da prévia.

## Identidade

- **Cores:** preto, branco e vermelho, do logo. As variáveis estão no começo de `src/estilos/global.css`.
- **Logo:** `src/components/Marca.astro` e `public/icone.svg`. Foi redesenhado sobre a foto do perfil, que tem 150 pixels. Troque pelo vetor original quando a equipe mandar.
- **Corte inclinado** dos botões e blocos: a ponta das barras do logo.
- **All for a Dream:** `src/imagens/lema.webp`, letreiro feito para o site no espírito do pôster da equipe.
- **Imagens:** ilustrações 3D próprias, em `src/imagens/`. Os scripts estão em `ilustracoes/` (Blender, `bpy` 5.3). Para trocar por foto autorizada, substitua o arquivo com o mesmo nome e ajuste o texto alternativo na página.

## Publicar na Vercel

1. Importe o repositório ou solte a pasta em vercel.com/drop. A Vercel reconhece o Astro.
2. Quando houver domínio final, crie `SITE_URL` em Production. Até lá o site usa o endereço da Vercel e sai com `noindex`, para o Google não indexar o endereço provisório.
3. Em Preview, crie `PREVIA=1`. Assim cada branch mostra as pendências, com `noindex`, e a produção nunca mostra.

## Antes de divulgar

- [ ] A equipe confirmou grade, endereço e WhatsApp
- [ ] Logo original em vetor no lugar do redesenhado
- [ ] Autorização de imagem de cada pessoa, e dos responsáveis no caso de menores
- [ ] Texto da história e do perfil do professor aprovados por ele
- [ ] Responsável pelos dados e e-mail na página de privacidade
- [ ] Teste em um iPhone e um Android de verdade
