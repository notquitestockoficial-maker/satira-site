# Clube Sátira

O site público continua no GitHub Pages. O Worker `satira-clube` usa a base D1 própria `satira-clube` e atende `api-satira.notquitestock.com.br`. O navegador só envia o CPF ou CNPJ no início do cadastro. O Worker valida o dígito e guarda uma impressão HMAC para evitar duplicidade. Chaves de acesso do navegador autenticam as contas.

## Programação

Edite `clube-config.json` e publique na branch `main`.

- Em `shows`, inclua `id` único e estável, `title`, `venue` e `starts` em horário de Brasília, no formato `AAAA-MM-DDTHH:mm:ss-03:00`. Datas futuras entram no calendário. O Worker consulta o arquivo a cada cinco minutos e avisa os dispositivos inscritos. Mudar a data sem mudar o ID atualiza a agenda sem repetir o aviso.
- Em `transmissao`, use `{"tipo":"youtube","video":"ID_DO_VIDEO"}` ou `{"tipo":"cloudflare","conta":"CODIGO_DO_CLIENTE","video":"ID_DO_STREAM"}`. Use `null` entre transmissões. Configure a transmissão no provedor escolhido e habilite a incorporação.
- Em `doacao`, informe o link público HTTPS do checkout. Com `null`, o botão abre a conversa com a banda. O patrocínio também começa pelo WhatsApp.
- Defina a oferta e onde vale na variável `DESCONTO` do Worker. A pessoa vê a oferta após entrar e solicita a aplicação pelo WhatsApp com seu número de membro. Esse número pode ser conferido na coluna `id` da tabela `members` no D1.

## Manutenção

- `npm ci` e `npm run build:clube` regeneram o módulo publicado pelo GitHub Pages.
- `wrangler d1 execute MEMBERS --remote --file server/schema.sql` inicializa uma base vazia. `wrangler deploy --keep-vars` publica o Worker.
- O Worker usa os segredos `DOCUMENT_KEY`, `VAPID_PUBLIC` e `VAPID_PRIVATE`. Preserve o valor de `DOCUMENT_KEY` para as contas existentes e o par VAPID para inscrições existentes.
