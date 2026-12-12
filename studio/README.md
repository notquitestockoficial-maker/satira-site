# Site SAS

A versão pública está em https://sas.notquitestock.com.br/. O Worker usa a pasta `sas/`
da branch `main` deste repositório, servida pelo Cloudflare. O Clube e as transmissões são atendidos
pelo site original, em https://satira.notquitestock.com.br/.

Para atualizar o site, execute `npm ci`, `npm run lint` e `npm run build` com `VITE_SATIRA_WHATSAPP` definido com o telefone público da banda, incluindo código do país e DDD, na pasta
`studio/`. Sincronize o conteúdo de `studio/dist/` com `sas/` e publique a mudança
na branch `main`. O código do Worker fica em `studio/worker.mjs`.
