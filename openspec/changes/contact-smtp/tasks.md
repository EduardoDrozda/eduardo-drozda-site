# Tasks

## 1. Configuração e validação

- [x] 1.1 Adicionar `nodemailer` e `zod` e criar `.env.example` com `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM`, `CONTACT_TO`, `CONTACT_SECRET` e `CONTACT_TRANSPORT`; verificar que `npm run build` passa sem nenhuma dessas variáveis
- [x] 1.2 Implementar `lib/contact/schema.ts` (limites do spec, sem quebras de linha em nome/assunto) com mensagens por idioma vindas do conteúdo; verificar com testes unitários casos válidos, limites e tentativa de injeção de cabeçalho
- [x] 1.3 Implementar `isContactEnabled()`; verificar com testes que retorna falso se faltar qualquer variável obrigatória (incluindo `CONTACT_SECRET`) e verdadeiro com todas

## 2. Envio

- [x] 2.1 Implementar `lib/contact/transport.ts` (SMTP com timeouts de 10 s e modo `json` para testes) e a montagem segura do email (Reply-To, prefixo "[Portfólio]", conteúdo escapado, idioma e horário); verificar com teste no modo `json` os cabeçalhos e o corpo montado
- [x] 2.2 Implementar o token `renderedAt` assinado (HMAC) e a checagem de 3 s; verificar com testes token válido, adulterado e rápido demais
- [x] 2.3 Implementar `RateLimiter` em memória (5/hora por IP) atrás de uma interface substituível; verificar com teste que o 6º envio na mesma hora é recusado
- [x] 2.4 Implementar a Server Action (validação no servidor, honeypot, token, rate limit, envio, log sem dados pessoais); verificar com testes que honeypot e envios rápidos não chamam o transporte e que falhas registram apenas tipo, código e horário

## 3. Interface

- [x] 3.1 Adicionar Input, Textarea e Label do shadcn/ui estilizados com os tokens v2 (foco cyan, janela `contato.sh`) e montar o formulário com `useActionState` e `permalink`; verificar visualmente contra o frame do Figma em 1440 e 390
- [x] 3.2 Implementar os estados carregando/sucesso/erro com `aria-live`, foco no status ou no primeiro campo inválido, botão desabilitado durante o envio e preservação do conteúdo em erro; verificar com testes de componente
- [x] 3.3 Implementar o estado indisponível (aviso + `mailto:eduardodrozda@outlook.com`, sem botão de envio) e o aviso de privacidade; verificar com e2e rodando sem `SMTP_HOST`
- [x] 3.4 Disparar o evento `contact_success` (de `seo-geo`) sem dados do formulário; verificar com teste de componente as propriedades do evento

## 4. Verificação ponta a ponta

- [x] 4.1 E2E com `CONTACT_TRANSPORT=json`: envio válido mostra sucesso e a mensagem montada vai para o destinatário configurado; envio sem JavaScript também conclui com sucesso
- [x] 4.2 E2E de erros: email inválido bloqueia o envio no cliente; falha simulada do transporte mostra erro com o email alternativo e mantém o texto digitado
- [ ] 4.3 Documentar no README a configuração SMTP (variáveis, `CONTACT_FROM` autorizado, SPF/DKIM, teste no preview) e verificar o passo a passo enviando uma mensagem real no preview depois que o usuário configurar o provedor
