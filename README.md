# Mr.Locust | Software Solutions

Aplicação web Full-stack desenvolvida para apresentar os serviços da **Mr.Locust**, com diagnóstico interativo por segmento de negócio e captação segura de leads.

## Arquitetura & Tecnologias
- **Front-end:** HTML5 semântico, CSS3 moderno (Grid, Flexbox, variáveis, responsivo) e JavaScript puro (DOM, `IntersectionObserver`, efeito de decodificação de texto).
- **Back-end:** Node.js + Express servindo API REST e arquivos estáticos.
- **Segurança:** `helmet` (com Content Security Policy), `cors`, `express-rate-limit` anti-spam, validação no servidor, autenticação via Bearer Token (`timingSafeEqual`) e segredos em `.env`.
- **Banco de Dados:** SQLite nativo (`node:sqlite`) com *Prepared Statements* contra SQL Injection.

## Como rodar localmente
1. Entre em `backend/`, copie `.env.exemplo` para `.env` e configure suas variáveis.
2. Execute `npm install` e depois `npm start`.
3. Acesse `http://localhost:3000`.