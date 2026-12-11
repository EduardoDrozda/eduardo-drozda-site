# Tasks

## 1. Metadados

- [x] 1.1 Criar `lib/seo/metadata.ts` (`buildMetadata`) com `metadataBase` www, canonical, hreflang (`pt-BR`, `en`, `x-default`), Open Graph, Twitter e verificação por env; verificar com testes unitários os valores para home, cv e um projeto nos dois idiomas
- [x] 1.2 Escrever títulos e descrições por página e idioma no conteúdo e ligar `generateMetadata` em home, cv e projetos; verificar com teste que todos são únicos e respeitam 60/70–160 caracteres
- [x] 1.3 Adicionar `noindex` ao `not-found` e garantir que rotas de desenvolvimento não existem em produção; verificar com e2e o 404 com `noindex`

## 2. Imagens de compartilhamento

- [x] 2.1 Implementar o gerador `next/og` no tema v2 (home, cv, projeto) usando os tokens e fontes locais; verificar com e2e que cada `og:image` responde PNG 1200×630 e que as dimensões declaradas batem
- [ ] 2.2 Conferir visualmente as imagens geradas (home e Orbit) e no depurador de compartilhamento do LinkedIn após o deploy de preview

## 3. Sitemap, robots e manifest

- [x] 3.1 Implementar `app/sitemap.ts` a partir de `lib/routes.ts` com alternates e `lastModified` do conteúdo; verificar com e2e as 14 URLs (7 por idioma: home, cv e 5 projetos), host www e ausência de `#`
- [x] 3.2 Implementar `app/robots.ts` liberando todos os agentes, com blocos explícitos para os robôs de IA e a linha Sitemap; verificar com teste usando um parser de robots que `ClaudeBot`, `GPTBot` e `PerplexityBot` podem acessar `/cv`
- [x] 3.3 Gerar os ícones a partir do logo e implementar `app/manifest.ts` com as cores do v2; verificar com e2e que todos os ícones do manifest respondem 200 e que `theme-color` é bg/void

## 4. Dados estruturados

- [x] 4.1 Implementar os builders tipados (`schema-dts`) de WebSite, Person (com Role de cada experiência, Unicesumar, certificações, idiomas, `sameAs`), ProfilePage, projetos e BreadcrumbList; verificar com testes unitários os campos obrigatórios e o papel do PicPay (2022-06 a 2024-07)
- [x] 4.2 Renderizar o `@graph` por página com o componente `<JsonLd>` (escape seguro); verificar com e2e que cada página tem um único script JSON-LD válido, todos os `@id` resolvem e não há placeholders
- [ ] 4.3 Validar home, cv e um projeto no Rich Results Test e no Schema Markup Validator usando o preview; registrar o resultado sem erros

## 5. GEO

- [x] 5.1 Implementar `/llms.txt` (inglês, H1, resumo, links PT/EN com descrição) como Route Handler estático; verificar com e2e o status 200, o content-type de texto e o cabeçalho `# Eduardo Drozda`
- [x] 5.2 Implementar `/llms-full.txt` (perfil completo EN + PT); verificar com teste que contém as 6 experiências, os 5 projetos e o email nos dois idiomas, e nenhum telefone
- [x] 5.3 Garantir o resumo citável e os fatos em texto semântico na home e no CV (inclusive cópia estática do conteúdo do ticker); verificar com e2e sem JavaScript que o resumo contém "Eduardo Drozda", o país e "2016" (sem a cidade)
- [x] 5.4 Adicionar teste de consistência que compara headline, nome, local e links entre página, Person e `llms.txt`; verificar que passa

## 6. Analytics

- [x] 6.1 Adicionar `@vercel/analytics` e `@vercel/speed-insights` ao layout e remover o GA provisório; verificar com e2e que nenhum cookie/localStorage é criado
- [x] 6.2 Criar `lib/analytics.ts` com a lista fechada de eventos e ligar aos CTAs e à troca de idioma; verificar com testes de componente que o evento sai com apenas `lang` e `path`

## 7. CI e budgets

- [ ] 7.1 Criar o workflow do GitHub Actions (lint, typecheck, tokens:check, test, build, e2e, lhci); verificar que roda verde num PR de teste
- [x] 7.2 Configurar Lighthouse CI com 3 execuções por URL (home, projeto, cv × 2 idiomas), asserções do spec e asserções `resource-summary` de payload na home; verificar que uma regressão proposital (ex.: imagem pesada no hero) faz o check falhar
- [x] 7.3 Documentar no README as ações manuais (308 na Vercel, Search Console/Bing, sitemap, Analytics, proteção de branch) e as variáveis de ambiente de verificação; verificar que o passo a passo está completo

## 8. Integração

- [ ] 8.1 Rodar a suíte completa de SEO/GEO contra o preview da Vercel e corrigir divergências entre preview e build local
