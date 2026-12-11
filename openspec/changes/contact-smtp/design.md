# Design

## Context

- O `ContactService` atual simula o envio (ver proposal.md). Os textos do formulário, inclusive o estado desabilitado (`form.disabled`), já existem no i18n e serão migrados para o conteúdo tipado.
- A seção Contato (`v2-site-pages`) reserva a área do formulário; o design v2 mostra a janela `contato.sh` com Nome (estado de foco), Email, Assunto, Mensagem, botão primário e nota.
- Hospedagem na Vercel (funções serverless, sem estado compartilhado entre instâncias). O usuário ainda vai escolher o provedor SMTP.

## Goals / Non-Goals

**Goals:**
- Envio funcional com qualquer SMTP padrão, sem acoplamento a um provedor.
- Experiência honesta: nunca mostrar sucesso sem entrega, nem um formulário que não envia.

**Non-Goals:**
- Painel ou armazenamento de mensagens; respostas automáticas ao visitante.
- CAPTCHA visível (Turnstile fica como evolução se houver spam real).

## Decisions

### D1. Server Action com melhoria progressiva
- `app/[lang]/_actions/contact.ts` (`"use server"`) recebe `FormData`; o componente usa `useActionState` com `permalink`, então o `<form action>` funciona sem JavaScript e com JS ganha estados sem recarregar.
- Alternativa: Route Handler + `fetch` — exigiria JS para funcionar.

### D2. Validação compartilhada com zod
- `lib/contact/schema.ts` define o esquema (limites do spec, rejeição de quebras de linha em nome/assunto) usado no cliente (feedback) e no servidor (autoridade). Mensagens de erro vêm do conteúdo por idioma.
- Orçamento de JS da home (170 KB): o módulo com zod é baixado pelo cliente só no primeiro foco no formulário (`import()` sob demanda); campos e limites ficam em `lib/contact/fields.ts`, sem dependências. Se o envio acontecer antes do carregamento, o servidor valida.
- Alternativa descartada: adiar a hidratação do formulário inteiro com `Suspense` + `lazy`. No React 19.2 um boundary concluído depois de ~12,8 KB de HTML é "terceirizado" e só aparece via JavaScript, o que quebraria o envio sem JS.

### D3. Transporte SMTP genérico com Nodemailer
- `lib/contact/transport.ts` cria o transporte a partir de `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`; `CONTACT_FROM` é obrigatório (endereço autorizado pelo SMTP) e `CONTACT_TO` tem padrão `eduardodrozda@outlook.com`.
- `isContactEnabled()` retorna verdadeiro apenas com todas as variáveis obrigatórias; é lido no servidor ao renderizar a seção (estado indisponível) e novamente na action (recusa).
- Timeouts de conexão/envio de 10 s; uma tentativa (sem filas).
- Para testes, `CONTACT_TRANSPORT=json` usa o `jsonTransport` do Nodemailer (não envia nada e devolve a mensagem montada).
- Alternativa: SDK de um provedor (Resend etc.) — acoplaria ao fornecedor; o usuário pediu SMTP genérico.

### D4. Anti-spam em camadas, sem atrito
- Honeypot `website` escondido visualmente e de leitores de tela (`aria-hidden`, `tabindex=-1`, `autocomplete=off`); preenchido → descarta e responde sucesso aparente.
- Tempo mínimo: o servidor emite um token `renderedAt` assinado com HMAC (`CONTACT_SECRET`) num campo oculto; envios com menos de 3 s ou token inválido são descartados.
  - Como a home é gerada estaticamente, o token do HTML é o do build (garante a assinatura e mantém o envio sem JavaScript funcionando). Com JavaScript, o formulário pede um token novo à Server Action `refreshContactToken` no primeiro foco, então a regra dos 3 s vale a partir do início do preenchimento. Robôs sem JavaScript continuam barrados pelo honeypot e pelo limite por IP.
- Rate limit: 5 envios/hora por IP (`x-forwarded-for`) em memória por instância — melhor esforço em serverless, documentado; a interface `RateLimiter` permite trocar por um store compartilhado (Upstash/Vercel KV) depois sem mudar a action.

### D5. Montagem segura do email
- Texto simples + HTML mínimo com todo conteúdo do usuário escapado; cabeçalhos montados pelo Nodemailer (sem concatenação manual); `subject` = `[Portfólio] <assunto ou "Nova mensagem">`.
- Corpo inclui idioma da página e horário (America/Sao_Paulo).

### D6. Privacidade e logs
- Nada é persistido. Em erro, log estruturado só com `type`, `code` SMTP e timestamp. O evento de analytics `contact_success` (mudança `seo-geo`) não carrega dados do formulário.

### D7. UI do formulário
- Componentes de formulário no formato do shadcn/ui (Input, Textarea, Label com `data-slot`, em `components/ui/Field.tsx`) estilizados com os tokens do v2 — o Label é um `<label>` nativo em vez do Radix Label, que não traz ganho aqui e pesaria no orçamento de JS da home; estado de foco cyan conforme o Figma; região `aria-live="polite"` para status; foco movido para a mensagem de sucesso ou para o primeiro campo inválido.

### D8. Testes ponta a ponta com build próprio
- Como o formulário é decidido no build, o e2e de envio usa um build separado (`distDir` `.next-contact`, via `NEXT_DIST_DIR`) com a configuração de teste: um servidor com transporte `json` (mensagem montada gravada em `CONTACT_OUTBOX`) e outro com SMTP apontando para uma porta fechada (falha real de entrega). O build principal, sem SMTP, cobre o estado indisponível.

## Risks / Trade-offs

- [Rate limit em memória não é global em serverless] → aceitável para o volume de um portfólio; interface pronta para store compartilhado.
- [SMTP pessoal (ex.: Outlook) pode exigir app password ou bloquear envio automatizado] → documentar no README provedores SMTP transacionais recomendados e que `CONTACT_FROM` precisa ser autorizado; o estado indisponível evita falsas promessas até a configuração.
- [Mensagens caírem em spam no destino] → recomendar domínio com SPF/DKIM no provedor SMTP; `Reply-To` em vez de `From` do visitante evita falha de DMARC.
- [Falta de `CONTACT_SECRET`] → sem ele, `isContactEnabled()` retorna falso (o formulário fica indisponível em vez de inseguro).

## Migration Plan

1. Publicar com o SMTP não configurado: o site mostra o estado indisponível com o email.
2. Usuário escolhe o provedor SMTP e define as variáveis na Vercel (Production e Preview).
3. Testar no preview com o próprio email; depois redeploy de produção.
4. Rollback: remover `SMTP_HOST` volta ao estado indisponível sem novo código.
