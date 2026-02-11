# Daily Diet API

API construída como desafio do Ignite para gerenciar registros de refeições vinculadas a usuários, com foco em controlar se as refeições estão dentro da dieta.

**Funcionalidades**
- Criação de usuário e identificação entre requisições (sessão via cookie)
- Registro, edição, remoção e listagem de refeições por usuário
- Visualização de uma refeição específica
- Métricas do usuário (totais, dentro/fora da dieta, maior sequência)

**Tecnologias**
- Node.js + TypeScript
- Fastify (servidor HTTP)
- Knex (query builder) + SQLite (banco local)
- Zod (validação de schemas)
- dotenv (variáveis de ambiente)
- Vitest + Supertest (testes)
- ESLint + @rocketseat/eslint-config

**Instalação e execução**
1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo de variáveis de ambiente a partir do exemplo (se necessário):

```bash
cp .env.test.example .env
```

3. Executar migrations (usando `knex` configurado no projeto):

```bash
npm run knex -- migrate:latest
```

4. Rodar em ambiente de desenvolvimento:

```bash
npm run dev
```

**Scripts úteis**
- `npm run dev` — executa o servidor em modo watch (`tsx`)
- `npm run knex` — helper para executar comandos do `knex`
- `npm run lint` — executa e corrige ESLint
- `npm test` — executa a suíte de testes (`vitest`)

**Testes manuais**
- Foi criada uma collection no Insomnia para validar rotas e facilitar testes manuais.

**Estrutura principal**
- `src/` — código fonte (rotas, middleware, configuração do banco)
- `db/migrations/` — migrations do Knex
- `test/` — testes automatizados

**O que aprendi construindo esta API**
- Modelagem e versionamento de banco com migrations (Knex)
- Validação de entrada consistente com `zod`
- Gerenciamento de sessão simples via cookie com Fastify
- Boas práticas de TypeScript em APIs (tipagem, estrutura de pastas)
- Testes de integração com `vitest` e `supertest`
- Configuração de ambiente com `dotenv` e scripts úteis para desenvolvimento
