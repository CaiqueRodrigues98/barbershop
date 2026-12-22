# Barbearia Shop

Aplicação de demonstração para barbearias, feita com Next.js, TypeScript,
Tailwind CSS, Prisma e SQLite. Não é necessário instalar ou executar Docker,
PostgreSQL ou outro servidor de banco de dados.

## Executar localmente

Requisitos: Node.js 20.9 ou superior e npm.

1. Instale as dependências:

   ```powershell
   npm install
   ```

2. Crie o arquivo de ambiente a partir do exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

   Defina um valor aleatório para `NEXTAUTH_SECRET` antes de usar a aplicação.

3. Crie e prepare o banco local e carregue os dados demonstrativos:

   ```powershell
   npm run db:setup
   ```

4. Inicie o site:

   ```powershell
   npm run dev
   ```

5. Abra <http://localhost:3000>.

O SQLite é armazenado em `prisma/dev.db` e permanece no computador entre
execuções. O banco, contas e agendamentos de demonstração não são enviados ao
Git. Para reiniciar os dados demonstrativos, exclua somente `prisma/dev.db` e
execute `npm run db:setup` novamente.

## Comandos úteis

- `npm run db:migrate`: aplicar ou criar migrações do banco local.
- `npm run db:seed`: carregar ou atualizar o catálogo demonstrativo.
- `npm run db:studio`: abrir o Prisma Studio.
- `npm run db:promote-admin -- email@exemplo.com`: promover uma conta existente
  para administrador.
- `npm run lint` e `npm run typecheck`: validar o código.

Esta configuração é voltada à demonstração local. Para publicar a aplicação
para uso real por várias empresas ou instâncias, escolha e configure um banco
de dados de produção apropriado.

## Prévia na Vercel

A Vercel publica a home como uma prévia visual com o catálogo de exemplo. O
SQLite é local e não oferece persistência no ambiente serverless; por isso, o
login e os agendamentos devem ser testados executando a aplicação localmente.
