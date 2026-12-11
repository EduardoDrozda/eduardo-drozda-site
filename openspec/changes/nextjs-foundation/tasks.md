# Tasks

## 1. Projeto Next.js

- [x] 1.1 Criar a branch `feat/nextjs-v2`, remover `src/`, `angular.json`, `tsconfig.app.json`, `tsconfig.spec.json` e dependências Angular/Express/Karma/Font Awesome; verificar com `git status` que `public/` (files, images, favicon) permanece intacto
- [x] 1.2 Inicializar Next.js 16 (App Router, TypeScript strict, ESLint) com `engines.node >= 20.9`; verificar que `npm run build` conclui e `npm run dev` serve uma página vazia
- [x] 1.3 Instalar Tailwind v4 e `lucide-react` e configurar o `globals.css`; verificar que uma classe utilitária aparece aplicada no navegador
- [x] 1.4 Configurar Vitest + Testing Library e Playwright com um teste de exemplo cada; verificar que `npm test` e `npm run test:e2e` passam
- [x] 1.5 Atualizar o README (stack, scripts, estrutura de pastas, Node mínimo); verificar que os comandos documentados rodam como escrito

## 2. Design tokens

- [x] 2.1 Criar `tokens/retrowave.tokens.json` (DTCG) com as 14 cores e os 17 estilos de texto do Figma; verificar com um teste que cada nome/valor da coleção `Retrowave v2` está presente
- [x] 2.2 Acrescentar spacing, radius, shadow (glows), motion e breakpoint conforme design.md D4; verificar com teste que as cinco categorias existem e que os tokens de motion cobrem a motion spec
- [x] 2.3 Configurar Style Dictionary para gerar o bloco `@theme` e o módulo TS; verificar que `npm run tokens:build` gera os arquivos e que `npm run tokens:check` falha quando o gerado é alterado à mão
- [x] 2.4 Configurar as fontes com `next/font` (Orbitron, Space Grotesk, Source Code Pro, latin + latin-ext) ligadas aos tokens de família; verificar no navegador que os três estilos renderizam com acentos (ã, ç, ê)
- [x] 2.5 Adicionar regra de lint que proíbe cores literais fora dos arquivos de tokens; verificar que um hex de teste num componente faz o lint falhar
- [x] 2.6 Adicionar teste de contraste (text/primary e text/secondary ≥ 7:1, text/muted ≥ 4.5:1 sobre bg/void); verificar que passa

## 3. Conteúdo

- [x] 3.1 Criar o tipo `Localized<T>` e os acessores de leitura por idioma; verificar com teste que um campo sem tradução não compila (teste de tipo) e que strings vazias são detectadas
- [x] 3.2 Escrever perfil, métricas (10+ anos, 6 empresas, 50M+ usuários), email e links sociais; verificar com teste a ordem das métricas e o email único
- [x] 3.3 Escrever as 6 experiências unindo os currículos PT/EN e o Profile.pdf (período, duração, empresa/cliente, cargo, contexto, destaques, stack) em pt-BR e en, e o título por idioma conforme os currículos; verificar com teste a ordem cronológica, os títulos e a ausência de Mottu/Gwcloud
- [x] 3.4 Escrever os 5 projetos (Orbit em destaque; Orbit e IntraAct com a mensagem "arquitetei e desenvolvi de ponta a ponta"; stacks dos currículos; Sr. Maromba sem URL/screenshot), skills, competências de IA, formação (com a pós da UniPDS em andamento), idiomas e certificações; verificar com teste o projeto em destaque, a autoria, as stacks e os campos ausentes do Sr. Maromba
- [x] 3.5 Organizar as imagens dos projetos e a mídia da foto em `public/images` mantendo os caminhos antigos; verificar com teste que os arquivos referenciados pelo conteúdo existem e com busca que o telefone dos PDFs não aparece no conteúdo
- [x] 3.6 Copiar os novos currículos para `public/files/Eduardo_Drozda_PT_BR.pdf` e `public/files/Eduardo_Drozda_EN.pdf`, remover os PDFs antigos e configurar redirects 308 das URLs antigas; verificar com e2e os dois redirects e o `application/pdf` dos novos

## 4. Rotas e idiomas

- [x] 4.1 Criar `app/[lang]/layout.tsx` com `generateStaticParams` (pt-BR, en), `dynamicParams = false` e `<html lang>`; verificar no HTML gerado de `/` e `/en`
- [x] 4.2 Criar o `proxy.ts` com rewrite de caminhos sem prefixo para pt-BR e 308 de `/pt-BR/...` para a URL sem prefixo; verificar com e2e que `/` responde 200 sem redirect mesmo com `Accept-Language: en-US`
- [x] 4.3 Criar o componente de troca de idioma que aponta para a página equivalente; verificar com teste de componente os links gerados para home e subpáginas
- [x] 4.4 Criar `not-found` localizado; verificar com e2e que `/nao-existe-xyz` e `/fr` respondem 404 com link para a home
- [x] 4.5 Verificar com e2e que `/favicon.ico` e `/images/me.jpeg` respondem 200

## 5. Integração

- [x] 5.1 Rodar lint, typecheck, `tokens:check`, testes unitários e e2e juntos e confirmar que passam
- [ ] 5.2 Abrir o preview da Vercel da branch e confirmar `/`, `/en`, 404 e arquivos legados no ambiente real
