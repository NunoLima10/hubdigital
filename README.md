# Hub Digital Cabo Verde

Plataforma colaborativa para descobrir, divulgar e apoiar projetos tecnológicos
criados em Cabo Verde. Criadores podem publicar o seu trabalho, receber feedback
e encontrar colaboradores; a comunidade pode descobrir projetos e acompanhar
os seus lançamentos.

O projeto está em desenvolvimento e aceita contribuições. Começa pelo
[guia de contribuição](CONTRIBUTING.md) e pela [arquitetura](docs/architecture.md).

## Funcionalidades implementadas

- Catálogo de projetos com pesquisa, filtros e mapa.
- Autenticação, perfis de criadores e onboarding.
- Submissão e edição de projetos, votos, favoritos e comentários.
- Pedidos de colaboração, convites, rankings e badges.
- Back-office para revisão, moderação e administração.
- API documentada com OpenAPI, migrações e testes automatizados.

Consulta o [backlog](PROJECT_BACKLOG.md) para o trabalho planeado. Os documentos
em `specs/` incluem propostas; nem todas estão implementadas.

## Requisitos

- Node.js **24.x**, também indicado em `.nvmrc`.
- pnpm **10.8.0**, indicado em `package.json`.
- Docker com Compose v2 e suporte a `docker compose up --wait`, em execução.
- Git e portas locais livres: `5432`, `3001`, `5173` e `5174`.

Se ainda não tens pnpm: `npm install --global pnpm@10.8.0`.
Para trabalhar só com Docker, Node e pnpm são dispensáveis; consulta
[Tudo em Docker](#tudo-em-docker).
No Windows, usa Docker Desktop com containers Linux.

## Arranque local

```sh
git clone https://github.com/NunoLima10/hubdigital.git
cd hubdigital
pnpm install --frozen-lockfile
```

Copia os exemplos **apenas se os ficheiros de destino ainda não existirem**:

```sh
cp .env.example .env
cp api/.env.example api/.env
cp web/.env.example web/.env
cp admin/.env.example admin/.env
```

No PowerShell, podes usar `Copy-Item` em vez de `cp`.

1. Define uma password única em `HUBDIGITAL_DB_PASSWORD` no `.env` da raiz.
2. Usa a mesma password em `DATABASE_URL` no `api/.env`; codifica caracteres
   especiais para URL. Se mudares `HUBDIGITAL_DB_PORT`, atualiza também esse URL.
3. Substitui `COOKIE_SECRET` e `BETTER_AUTH_SECRET` por valores locais aleatórios.
   Para gerar cada segredo: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. Mantém as integrações opcionais vazias para começar. Email/password funciona
   com os valores de exemplo de Google; esses valores não permitem login Google.

```sh
pnpm dev
```

Este comando espera que PostgreSQL esteja pronto, compila `shared`, aplica as
migrações e inicia a API e o website.

- Website: <http://localhost:5173>
- API: <http://localhost:3001>
- Swagger UI: <http://localhost:3001/docs>
- OpenAPI JSON: <http://localhost:3001/docs/json>

### Tudo em Docker

Com Docker não precisas de Node nem de pnpm no host. Copia os ficheiros `.env`
como acima e gera os segredos com `openssl rand -hex 32`. Depois corre:

```sh
docker compose --profile app up
```

`Ctrl+C` termina tudo. Com `docker compose --profile app up -d --wait` a stack
arranca em segundo plano e o terminal volta quando os containers estão a correr.
O mesmo comando levanta tudo de novo depois de um `down` sem `-v`, porque os
volumes guardam a base de dados e as dependências. Depois de alterar
`docker/dev.Dockerfile`, junta `--build` ao `up` ou ao `run`.

O serviço `setup` instala as dependências, compila `shared` e aplica as
migrações. Se a tabela de utilizadores estiver vazia, corre o seed de
desenvolvimento; caso contrário, aplica só os dados de referência (categorias e
badges), sem tocar nos projetos de exemplo. Depois arrancam a API, o website e o
back-office, nos mesmos URLs, publicados apenas em `127.0.0.1`. O código é
montado no container e as alterações no host recarregam as apps. Os
`node_modules` ficam em volumes do Docker, separados dos do host.

Dentro do Compose, a API liga-se a `hub-digital-db` com a password do `.env` da
raiz (o `DATABASE_URL` de `api/.env` é ignorado) e o SSR do website chama a API
em `http://api:3001`; o browser continua a usar `localhost`. Essa password entra
num URL sem codificação, por isso usa só letras e números.

| Comando | Utilização |
| --- | --- |
| `docker compose exec api pnpm api:db:gen` | Correr um comando dentro do container |
| `docker compose exec api pnpm shared:build` | Recompilar `shared`; depois `docker compose --profile app restart api web admin` |
| `docker compose exec api pnpm api:db:seed` | Seed de desenvolvimento manual; requer `DB_SEEDING=true` em `api/.env` |
| `docker compose exec api pnpm test:unit` | Testes sem Docker |
| `docker compose --profile test run --rm tests` | `pnpm test` completo, com Testcontainers |
| `docker compose --profile test run --rm tests pnpm check` | Lint, testes e builds, como no CI |
| `docker compose --profile app down` | Parar tudo, preservando os dados |

O serviço `tests` não usa a base de dados de desenvolvimento: monta o socket do
Docker para criar PostgreSQL descartáveis e só existe no perfil `test`. Em
Linux, define `DOCKER_GID` no `.env` da raiz com o grupo do socket
(`getent group docker | cut -d: -f3`); o utilizador do container tem uid 1000.

Para recomeçar com a base de dados vazia:

```sh
docker compose exec hub-digital-db dropdb -U postgres --force hubdigitaldb
docker compose exec hub-digital-db createdb -U postgres hubdigitaldb
docker compose --profile app run --rm setup
docker compose --profile app restart api
```

`docker compose --profile app down -v` apaga todos os volumes, incluindo a base
de dados, e não só os `node_modules`.

Sem `--profile`, `docker compose up` e `pnpm docker:up` sobem só o PostgreSQL,
por isso `pnpm dev` no host funciona como antes. Não o corras com o perfil `app`
ativo: as portas `3001` e `5173` colidem.

### Dados de demonstração e administração

Num segundo terminal, com `NODE_ENV=development` e `DB_SEEDING=true` em `api/.env`:

```sh
pnpm api:db:seed
pnpm admin:dev
```

O back-office fica em <http://localhost:5174>. O seed cria categorias, badges,
projetos de exemplo e o administrador local `demo.admin@hubdigital.cv`, com
password `demo1234`. Estas credenciais destinam-se apenas ao desenvolvimento;
nunca publiques uma base de dados de demonstração em produção.

`pnpm api:setup` prepara a base de dados e executa o seed sem iniciar as apps.
Preserva o volume existente; não é um comando de reset. O seed pode inserir ou
atualizar dados de referência. Consulta os [detalhes dos fixtures](api/src/db/seeds/data/README.md).

### Seed de produção

Produção precisa apenas dos dados estáticos: categorias, badges e, se as
variáveis `ADMIN_SEED_*` estiverem definidas, o primeiro administrador. Depois
de `pnpm api:build` e das migrações, corre:

```sh
pnpm api:db:seed:prod
```

Usa o build compilado e as variáveis do ambiente (não lê `api/.env` nem precisa
de `DB_SEEDING`). Nunca cria contas de demonstração nem projetos de exemplo,
seja qual for o `NODE_ENV`, e pode correr em cada deploy: atualiza nomes de
categorias e badges sem duplicar linhas. Termina com erro se algo falhar.

### Autenticação em produção

`AUTH_EMAIL_PASSWORD_ENABLED` na API controla registo, login e operações de
palavra-passe. Sem valor, fica ativo em desenvolvimento/testes e desativado
com `NODE_ENV=production`. Usa `false` para aceitar apenas login social ou `true`
para testar email/palavra-passe. O site e o back-office consultam a API e
ocultam os formulários desativados, sem variáveis `VITE_*` adicionais.

Em produção, configura as credenciais Google, os origins permitidos e o URL
de callback OAuth da API. Para partilhar o estado OAuth e a sessão entre o site
e `admin.hubdigital.cv`, define `AUTH_COOKIE_DOMAIN=hubdigital.cv` na API (o domínio
deve conter apenas subdomínios de confiança). Deixa vazio em localhost. O
host de `BETTER_AUTH_URL` também deve estar nesse domínio, por exemplo
`https://api.hubdigital.cv`, com o callback Google autorizado em
`https://api.hubdigital.cv/v1/auth/callback/google`. Proxies em domínios
independentes (`pages.dev`, `workers.dev`, `railway.app`) não partilham cookies.
O back-office também aceita Google. O seed do primeiro administrador continua
disponível por CLI: usa em `ADMIN_SEED_EMAIL` o email
Google da pessoa responsável. O seed verifica esse email como parte do bootstrap
controlado; o primeiro login Google pode associar-se à conta existente. Contas
antigas com email não verificado precisam de recuperação controlada antes de
associar Google; não desatives as verificações de associação para as contornar.

### Login GitHub em localhost

1. Em [GitHub → Developer settings → OAuth Apps](https://github.com/settings/developers),
   cria uma **New OAuth App**, por exemplo `Hub Digital Local`.
2. Define **Homepage URL** como `http://localhost:5173` e **Authorization callback URL**
   como `http://localhost:3001/v1/auth/callback/github`. O callback é na API,
   cujo prefixo Better Auth neste projeto é `/v1/auth`.
3. Copia o **Client ID**, gera um **Client secret** e preenche apenas `api/.env`:

   ```dotenv
   GITHUB_CLIENT_ID=client-id-da-aplicacao-local
   GITHUB_CLIENT_SECRET=client-secret-da-aplicacao-local
   ```

4. Confirma `BETTER_AUTH_URL=http://localhost:3001`,
   `ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174` e
   `AUTH_COOKIE_DOMAIN=`. Reinicia a API e abre `/sign-in` no site.
   O botão **Continuar com GitHub** aparece quando as duas credenciais existem;
   também está disponível no registo, no diálogo de login e no back-office.

Não precisas de PAT, webhook secret, senha GitHub ou variáveis novas no frontend.
As duas credenciais são opcionais em conjunto; definir apenas uma impede a API
de arrancar. O segredo fica no servidor. A integração pede `read:user` e
`user:email`; Better Auth também lê emails privados através de `/user/emails`.
Não pede acesso a repositórios. O registo com GitHub exige a mesma aceitação dos
termos que o registo com Google.

Better Auth gere a associação sem uma tabela ou migração nova: Google e GitHub
com o mesmo email verificado associam-se ao mesmo utilizador, mantendo perfil,
projetos e permissões. Tanto o email local como o email devolvido pelo novo
provedor têm de estar verificados. Se não estiverem, a associação é recusada
(`account_not_linked`), sem criar outro utilizador com esse email. Emails
diferentes correspondem a utilizadores diferentes; não fazemos fusão automática.
Para testar, entra primeiro com Google e depois com GitHub usando o mesmo email
verificado e confirma que regressas ao mesmo perfil. Uma conta email/palavra-passe
antiga não verificada requer recuperação controlada antes da associação.

Em produção, cria uma **outra OAuth App**, troca as duas credenciais no ambiente
da API e usa `<BETTER_AUTH_URL>/v1/auth/callback/github` como callback; por exemplo,
`https://api.hubdigital.cv/v1/auth/callback/github` se esse for o host público da API.
Usa `https://hubdigital.cv` como homepage e os origins/domínio de cookies descritos
acima. O callback é partilhado pelo site e back-office; o destino final é enviado
pelo cliente em `callbackURL`.

Referências: [Better Auth: GitHub](https://www.better-auth.com/docs/authentication/github),
[associação de contas](https://www.better-auth.com/docs/concepts/users-accounts#account-linking)
e [criar uma OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app).

### Integrações opcionais

- **Uploads:** requerem R2 e as variáveis `CLOUDFLARE_*` da API. Sem configuração,
  os endpoints de upload devolvem `503`. Consulta [SECURITY.md](SECURITY.md).
- **Google:** requer credenciais OAuth reais para login Google.
- **GitHub:** define `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET` na API para ativar.
- **Analytics:** chaves vazias mantêm PostHog e Umami desativados.
- **Mapas:** configuração e atribuição em [web/README.md](web/README.md).

Nunca coloques segredos em variáveis `VITE_APP_*`: são públicas no frontend.

## Comandos de desenvolvimento

| Comando | Utilização |
| --- | --- |
| `pnpm dev` | PostgreSQL, migrações, API e website |
| `pnpm dev:apps` | API e website, com a base de dados já preparada |
| `pnpm admin:dev` | Back-office, num terminal separado |
| `pnpm docker:down` | Parar todos os containers do Compose, preservando os dados |
| `pnpm api:db:gen` | Gerar migração após alterar schemas |
| `pnpm api:db:migrate` | Aplicar migrações existentes |
| `pnpm api:db:seed` | Inserir dados de referência e fixtures de desenvolvimento |
| `pnpm api:db:seed:prod` | Inserir só os dados de referência de produção (categorias, badges, admin) |
| `pnpm api:db:studio` | Inspecionar a base de dados local |
| `pnpm test:unit` | Testes unitários da API e testes web, sem Docker |
| `pnpm test` | Todos os testes API e web; requer Docker |
| `pnpm lint` | ESLint do website e back-office |
| `pnpm build` | Compilar e verificar tipos das três apps |
| `pnpm check` | Lint, testes e builds; também executado no CI |

Os testes de integração criam containers PostgreSQL descartáveis via
Testcontainers. Não precisam da tua base de dados local nem de credenciais de
produção. Os testes de browser opcionais estão descritos em [web/README.md](web/README.md).

## Estrutura e stack

| Pasta | Responsabilidade |
| --- | --- |
| `web/` | Site público: React, TanStack Start, Tailwind CSS e Base UI |
| `admin/` | Back-office: React, TanStack Router e Mantine |
| `api/` | Fastify, Better Auth, Drizzle e PostgreSQL |
| `packages/shared/` | Schemas Zod, tipos e regras partilhadas |
| `packages/theme/` | Tema reutilizável |
| `docs/` | Guias para desenvolvimento |
| `specs/` | Especificações e decisões de produto |

## Resolução de problemas

- **Docker indisponível:** inicia o Docker e confirma `docker info`. O comando
  `pnpm docker:up` espera até 120 segundos pela base de dados.
- **Password da base de dados inválida:** alterar `.env` não altera a password
  guardada num volume existente. Atualiza-a no PostgreSQL e nos dois ficheiros
  de ambiente; não apagues o volume para resolver este problema.
- **Porta ocupada:** liberta a porta ou ajusta a configuração e os URLs.
  Se o Vite escolher outra porta, atualiza também `ALLOWED_ORIGINS` na API.
- **Erro de configuração:** compara o teu `.env` com o exemplo correspondente.
  Variáveis opcionais podem ficar vazias; valores preenchidos têm de ser válidos.
- **Login admin/CORS:** confirma API em `3001`, admin em `5174` e ambos os
  origins `http://localhost:5173,http://localhost:5174` em `ALLOWED_ORIGINS`.
- **Alterações em `packages/shared` não aparecem:** executa `pnpm shared:build`
  e reinicia os processos de desenvolvimento.

## Contribuir

Lê [CONTRIBUTING.md](CONTRIBUTING.md). Correções de documentação, reprodução de
bugs e melhorias pequenas também são úteis. Abre uma issue para discutir
alterações maiores antes de investir na implementação.

## Licença

O código-fonte do Hub Digital é disponibilizado sob a GNU Affero General
Public License v3.0 only (`AGPL-3.0-only`). Quem disponibilizar publicamente
uma versão modificada através de uma rede deve também oferecer aos seus
utilizadores o código-fonte correspondente dessa versão, nos termos da AGPL.

A licença do código não concede direitos sobre o nome, os logótipos ou a
identidade visual do Hub Digital. Consulte [LICENSING.md](LICENSING.md),
[TRADEMARKS.md](TRADEMARKS.md) e [LICENSE.txt](LICENSE.txt). O conjunto de
dados de países mantém a sua licença ODbL separada.
