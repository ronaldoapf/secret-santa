# Amigo Oculto

Aplicação em Next.js com App Router, TypeScript, Prisma e PostgreSQL 18. O projeto usa Node.js 24.14.1.

## Desenvolvimento com Docker Compose

Em uma nova cópia do projeto, copie `.env.example` para `.env` e substitua as duas ocorrências de `troque_esta_senha` pela mesma senha aleatória alfanumérica. Se já existir um `.env` configurado, mantenha-o.

```sh
docker compose up --build
```

Abra [localhost:3000](http://localhost:3000). A aplicação aguarda o banco ficar disponível e executa `prisma migrate deploy` antes de iniciar o Next.js em desenvolvimento. Alterações em `app/` e `lib/` aparecem automaticamente. Recrie a imagem após alterar dependências ou o schema do Prisma.

Use `docker compose down` para encerrar os serviços. O volume `postgres_data` mantém os dados entre execuções.

## Acesso pelo celular na rede local

O Compose padrão publica a aplicação apenas no computador. Para habilitar o celular em uma rede de confiança no Linux, consulte o IPv4 do Wi-Fi com `ip -4 -brief addr`. Configure `COMPOSE_FILE=compose.yaml:compose.lan.yaml` e `LAN_IP` no `.env` conforme o exemplo. Execute `docker compose up -d --no-deps app` e consulte os endereços com `docker compose logs -f app`. O PostgreSQL continua acessível apenas no host.

Abra o painel original em localhost e use **QR Code** na área **Seu link de organizador**. Os links copiados e os códigos dos participantes também usam o IP da rede. Se o IP mudar, atualize `LAN_IP`, recrie o serviço e copie os links novamente. Para voltar ao acesso apenas local, retire as duas variáveis do `.env` e recrie o serviço. O servidor de desenvolvimento usa HTTP e não deve ser publicado na internet.

## Next.js no host e PostgreSQL no Docker

Com o mesmo arquivo `.env`, execute apenas o serviço do banco e rode a aplicação localmente.

```sh
docker compose up -d --wait db
nvm use
npm ci
npm run db:deploy
npm run dev
```

O host acessa o banco em `127.0.0.1:55432` pela variável `DATABASE_URL`. Dentro do Compose, a aplicação utiliza `db:5432`. Para criar uma migração após editar o schema, execute `npm run db:migrate -- --name descricao` e `npx prisma generate`.

## Deploy na Vercel

Em **Storage**, abra o banco e use **Connect Project** para ligá-lo ao projeto no ambiente **Production**, sem prefixo personalizado. O Prisma Postgres cria as variáveis automaticamente: as migrations usam `DATABASE_URL` (conexão direta) e a aplicação usa `DATABASE_URL_POOLED`, com `DATABASE_URL` como alternativa. Depois de conectar, faça um novo deploy.

O `vercel.json` executa `prisma migrate deploy` antes do build somente em produção, para que previews não alterem o banco.

## Verificação

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

## Sorteios e convites

O navegador mantém o rascunho e a última lista de links na chave `amigo` do localStorage. Ao sortear, o servidor grava o nome do amigo secreto (obrigatório, até 100 caracteres), a data do encontro, o valor sugerido em reais, os participantes e os pares no PostgreSQL em uma única operação. Cada novo convite usa um identificador aleatório no fragmento da URL. Qualquer pessoa com esse link pode consultar o par. Compartilhe cada convite em particular.

Iniciar outro sorteio não apaga o anterior. Os convites antigos em Base64 continuam funcionando localmente. Os sorteios anteriores não são importados automaticamente para o banco.

### Acompanhamento das revelações

O botão **Copiar link do organizador** fornece um endereço privado no formato `/#organizador/<chave>`. Guarde-o em um local seguro. Quem tiver esse link poderá abrir todos os convites. O painel busca os dados no servidor sem substituir o sorteio local de outro dispositivo. Para usá-lo em outro aparelho, a aplicação deve estar em um endereço acessível a ambos. O QR Code do organizador abre o mesmo painel privado no celular.

A primeira exibição do nome registra a data e a hora em `Invitation.revealedAt`. O painel envia apenas a chave do organizador para consultar os nomes que já revelaram, a cada cinco segundos enquanto a aba está visível e houver pendências. Nos sorteios antigos do PostgreSQL, o navegador que salvou todos os convites recupera a chave usando um convite e um resumo SHA-256 da lista ordenada.

O status identifica o uso do convite por quem possui o link. Não há autenticação do participante. Revelações anteriores à migração não foram registradas e convites antigos em Base64 não têm acompanhamento.
