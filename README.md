# Eduardo Drozda — Portfólio v2 (Retrowave Neon Horizon)

Portfólio pessoal em **Next.js 16 (App Router)**, gerado estaticamente, bilíngue (pt-BR em `/`, inglês em `/en`), com design tokens derivados do Figma e conteúdo tipado como fonte única de verdade para a interface, os dados estruturados e os arquivos para IAs.

Design: Figma `ftvK2ROPozJzuIBw7LPePw`, página **"V2 — Retrowave Neon Horizon"**. Planejamento e specs: [`openspec/`](openspec/).

## Requisitos

- Node.js **>= 20.9**
- npm

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento em `http://localhost:3000` |
| `npm run build` | Build de produção (páginas estáticas) |
| `npm run start` | Serve o build de produção |
| `npm run lint` | ESLint + verificação de cores literais em CSS |
| `npm run typecheck` | TypeScript em modo estrito |
| `npm test` | Testes unitários e de componentes (Vitest + Testing Library) |
| `npm run test:e2e` | Build + testes end-to-end (Playwright, porta 3100) + e2e do contato |
| `npm run test:e2e:contact` | Build `.next-contact` com o formulário habilitado (transporte `json`) + e2e do envio (portas 3102/3103) |
| `npm run tokens:build` | Gera CSS/TS a partir dos design tokens |
| `npm run tokens:check` | Falha se os arquivos gerados divergirem da fonte de tokens |
| `npm run lhci` | Lighthouse CI (6 URLs × 3 execuções) com os budgets do spec; exige `npm run build` antes |
| `scripts/convert-media.sh` | Converte o GIF da foto em MP4/WebM + pôster (requer ffmpeg) |

Na primeira execução dos testes e2e, instale o navegador: `npx playwright install chromium`. O teste de impressão do currículo usa `pdftotext` (pacote `poppler`). Fora do CI, o Lighthouse precisa de um Chrome: `CHROME_PATH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1) npm run lhci`.

## Estrutura

```
app/
  [lang]/               rotas por idioma (pt-BR servido sem prefixo via proxy.ts)
    layout.tsx          layout raiz: <html lang>, fontes, LocaleProvider, analytics
    page.tsx            home
    cv/                 currículo em HTML (+ imagem de compartilhamento)
    projetos/[slug]/    páginas de projeto (/en/projects/<slug> em inglês)
    [...rest]/page.tsx  404 localizado para caminhos inexistentes
    not-found.tsx       página 404 (pt-BR/en)
  global-not-found.tsx  404 para URLs fora da árvore de idiomas
  globals.css           Tailwind v4 + tokens gerados + estilos base
  sitemap.ts, robots.ts, manifest.ts   convenções de metadados do App Router
  llms.txt/, llms-full.txt/            Markdown para modelos de linguagem (gerado do conteúdo)
components/             componentes React (i18n, UI)
content/                conteúdo tipado e bilíngue (perfil, experiências, projetos, skills, IA, formação)
  index.ts              acessores — única forma de ler o conteúdo
lib/
  i18n.ts               idiomas suportados
  routes.ts             construtor único de URLs + decisões do proxy
  fonts.ts              Orbitron, Space Grotesk e Source Code Pro (next/font)
  seo/                  metadados (buildMetadata), JSON-LD (schema-dts), llms.txt, robôs de IA
  og/                   gerador das imagens de compartilhamento (next/og)
  analytics.ts          lista fechada de eventos (Vercel Analytics)
tokens/
  retrowave.tokens.json fonte DTCG dos design tokens
  figma.snapshot.json   exportação das variáveis/estilos do Figma (referência dos testes de paridade)
styles/tokens.generated.css  @theme do Tailwind + utilitários type-* (gerado)
proxy.ts                rewrite de pt-BR para a raiz e redirects 308 de prefixos
public/                 imagens, PDFs de currículo, ícones (scripts/generate-icons.mjs)
media-src/              arquivos-fonte de mídia (GIF da foto)
e2e/                    testes Playwright (inclui a suíte de SEO/GEO e as baselines visuais)
lighthouserc.json       budgets do Lighthouse CI
.github/workflows/ci.yml  pipeline do CI
openspec/               propostas, specs, designs e tarefas (OpenSpec)
```

## Conteúdo

Todos os fatos (título, métricas, experiências, projetos, email, links) ficam em `content/`. Campos traduzíveis usam `Localized<T>` (`{ 'pt-BR': T; en: T }`), então o compilador exige as duas línguas e os testes garantem que nada fique vazio. Ao mudar fatos, atualize também `content/meta.ts` (`updatedAt`).

Os currículos em PDF ficam em `public/files/` (`Eduardo_Drozda_PT_BR.pdf` e `Eduardo_Drozda_EN.pdf`); os links antigos redirecionam (308) para eles.

## Design tokens

`tokens/retrowave.tokens.json` (formato W3C DTCG) é a fonte única. `npm run tokens:build` gera:

- `styles/tokens.generated.css`: bloco `@theme` (cores `bg-*`, `surface-*`, `neon-*`, `sun-*`, `text-*`, `scene-*`; fontes; espaçamentos; raios; glows; easings; breakpoints) e utilitários tipográficos `type-*` (ex.: `type-display-hero`, `type-mono-label`);
- `tokens/tokens.generated.ts`: os mesmos valores para uso em TypeScript.

Cores literais em componentes ou CSS são bloqueadas pelo lint — use as classes do tema ou `var(--color-*)`.

## Idiomas e rotas

- `/` e subpáginas sem prefixo: pt-BR (rewrite interno para `/pt-BR/...` feito pelo `proxy.ts`).
- `/en/...`: inglês. Projetos usam segmento localizado: `/projetos/<slug>` e `/en/projects/<slug>`.
- `/pt-BR/...` explícito redireciona (308) para a versão sem prefixo.
- Não há redirecionamento automático por idioma do navegador.
- Caminhos inexistentes respondem **404** de verdade.

## Formulário de contato (SMTP)

O formulário envia por qualquer servidor SMTP (Nodemailer), por uma Server Action que funciona também sem JavaScript. Sem configuração completa, a seção mostra um aviso honesto com o email `eduardodrozda@outlook.com` e nenhum botão de envio.

**Configurar** (variáveis em [`.env.example`](.env.example); na Vercel, em *Settings → Environment Variables*, para Production e Preview):

1. Escolha um provedor SMTP transacional (ex.: Resend, Brevo, Amazon SES, Mailgun, Postmark — todos oferecem SMTP). Contas pessoais do Outlook/Gmail costumam bloquear envio automatizado ou exigir senha de app.
2. Verifique no provedor o domínio do remetente e publique os registros **SPF** e **DKIM** (e, de preferência, DMARC) no DNS. `CONTACT_FROM` precisa ser um endereço desse domínio; o visitante vai em `Reply-To`, então responder ao email fala direto com ele.
3. Defina `SMTP_HOST`, `SMTP_PORT` (587 ou 465), `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM`, `CONTACT_TO` (opcional) e `CONTACT_SECRET` (`openssl rand -base64 32`).
4. **Faça um novo deploy** — a home é estática e decide no build se mostra o formulário.
5. No preview, envie uma mensagem para você mesmo e confira: chegada na caixa de entrada (não no spam), assunto `[Portfólio] …`, `Reply-To` do remetente, idioma e horário no corpo.

**Proteções**: validação no cliente e no servidor (zod), honeypot, token `renderedAt` assinado com HMAC (mínimo de 3 s entre começar a preencher e enviar), limite de 5 envios/hora por IP (em memória, por instância — a interface `RateLimiter` permite trocar por um store compartilhado), timeout de 10 s. Nada é armazenado; em falha, o log tem só tipo, código e horário.

**Desligar**: remova `SMTP_HOST` e faça um novo deploy — volta ao estado indisponível sem mudar código.

## SEO e GEO

Tudo é gerado do conteúdo no build — não há texto de SEO escrito à mão fora de `content/seo.ts`.

- **Metadados** (`lib/seo/metadata.ts`): título e descrição por página e idioma, canonical no host `https://www.eduardodrozda.com`, `hreflang` recíproco (`pt-BR`, `en`, `x-default` → pt-BR), Open Graph, Twitter, ícones e manifest.
- **Imagens de compartilhamento**: `opengraph-image.tsx` em home, currículo e projetos (PNG 1200×630, estáticas).
- **Dados estruturados** (`lib/seo/jsonld.ts`): um `@graph` por página com WebSite, Person (6 experiências como `OrganizationRole`, formação, certificações, idiomas, `sameAs`), ProfilePage, projetos (SoftwareApplication; Jaque Rosa como WebSite) e BreadcrumbList. Nenhum telefone é publicado.
- **Sitemap e robots**: `/sitemap.xml` com as 14 URLs; `/robots.txt` libera todos os robôs, inclusive os de IA (lista em `lib/seo/ai-crawlers.ts`).
- **Arquivos para IAs**: `/llms.txt` (índice em inglês com links PT/EN e PDFs) e `/llms-full.txt` (perfil completo EN + PT).
- **Analytics**: Vercel Web Analytics + Speed Insights, sem cookies (dispensa banner). Só são carregados quando o build roda na Vercel. Eventos de CTA via atributo `data-track` (lista fechada em `lib/analytics.ts`), com apenas `lang` e `path`.

### Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `GOOGLE_SITE_VERIFICATION` | Token da meta tag de verificação do Google Search Console (opcional se verificar por DNS) |
| `BING_SITE_VERIFICATION` | Token `msvalidate.01` do Bing Webmaster Tools (opcional se verificar por DNS) |

## CI e budgets

`.github/workflows/ci.yml` roda em todo PR e push na `main`: lint → typecheck → tokens:check → testes unitários → build → e2e (Chromium + baseline visual WebKit) → Lighthouse CI.

Budgets (`lighthouserc.json`, mediana de 3 execuções, emulação mobile): Performance ≥ 95, LCP < 2 s, CLS < 0,05, TBT < 150 ms, SEO 100, Acessibilidade e Boas práticas ≥ 95; na home, JS ≤ 170 KB e total ≤ 500 KB comprimidos.

**Baselines visuais**: as de Chromium foram geradas localmente. No CI, um navegador sem baseline é pulado com aviso. Para gerar ou atualizar as baselines no ambiente do CI (necessário para WebKit e se a renderização do Ubuntu divergir): *Actions → CI → Run workflow* com `update_snapshots` marcado, baixar o artefato `visual-baselines`, revisar as imagens e commitar em `e2e/visual.spec.ts-snapshots/`.

## Publicação — ações manuais

Feitas uma vez, por quem administra as contas (não há como automatizar pelo repositório):

0. **Framework na Vercel**: o projeto foi criado como Angular; o `vercel.json` força o preset Next.js (`framework`, comandos de build e `.next`), então nada precisa mudar no painel. Se quiser deixar o painel coerente: *Settings → Build & Deployment → Framework Preset → Next.js*.
1. **Domínio na Vercel**: *Project → Settings → Domains* → em `eduardodrozda.com`, *Redirect to* `www.eduardodrozda.com` com status **308 (Permanent)** (hoje é 307).
2. **Google Search Console**: adicionar a propriedade `https://www.eduardodrozda.com` (ou de domínio, via DNS), verificar (DNS ou `GOOGLE_SITE_VERIFICATION` na Vercel + redeploy) e enviar `https://www.eduardodrozda.com/sitemap.xml`. Usar *Inspeção de URL* na home, `/en` e `/cv`.
3. **Bing Webmaster Tools**: importar do Search Console ou verificar com `BING_SITE_VERIFICATION`; enviar o mesmo sitemap.
4. **Vercel Analytics**: *Project → Analytics → Enable* e *Speed Insights → Enable*.
5. **Proteção de branch no GitHub**: *Settings → Branches → main* → exigir PR e o check **CI / lint · typecheck · tokens · unit · build · e2e · lighthouse**.
6. **Depois do deploy de preview**: validar home, `/cv` e um projeto no [Rich Results Test](https://search.google.com/test/rich-results) e no [Schema Markup Validator](https://validator.schema.org/); conferir a imagem de compartilhamento no [Post Inspector do LinkedIn](https://www.linkedin.com/post-inspector/).
7. **Acompanhamento**: após 28 dias, revisar no Speed Insights se o p75 de LCP < 2,5 s, INP < 200 ms e CLS < 0,1.
