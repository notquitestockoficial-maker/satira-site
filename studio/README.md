# Site SAS

A versão pública está em https://aztral.notquitestock.com.br/. O Worker usa a pasta `sas/`
da branch `main` deste repositório, servida pelo Cloudflare. O Clube do Apoiador (contas com chave
de acesso, avisos e ao vivo) roda no próprio SAS: as janelas ficam em `clube/clube-sas.js` (gerado com
`npm run build:clube` na raiz) e o servidor em `server/worker.mjs` (`api-satira.notquitestock.com.br`).
Shows e avisos são editados em `sas/clube-config.json`.

Para atualizar o site, execute `npm ci`, `npm run lint` e `npm run build` com `VITE_SATIRA_WHATSAPP` definido com o telefone público da banda, incluindo código do país e DDD, na pasta
`studio/`. Sincronize o conteúdo de `studio/dist/` com `sas/` e publique a mudança
na branch `main`. O código do Worker fica em `studio/worker.mjs`.
