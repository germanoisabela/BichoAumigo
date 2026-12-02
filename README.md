# BichoAUmigo 🐾

Site de **divulgação e adoção responsável de animais**. A ideia é reunir num só lugar os animais
resgatados que hoje ficam espalhados em grupos de WhatsApp e redes sociais, e aproximá-los de
pessoas que querem adotar.

> Não é um e-commerce: não há venda de produtos nem de animais. O foco são pessoas físicas, e a
> adoção é combinada diretamente entre as pessoas envolvidas.

## Situação atual

O catálogo, os perfis de animais/responsáveis e o login/cadastro estão conectados ao Supabase.
Para exibir conteúdo, ainda é necessário executar o script de configuração e importar os registros
reais. Os favoritos ficam salvos no navegador (por usuário) e podem ser migrados para a tabela
`favoritos`. Cadastro de animais e edição de perfil ainda não gravam no banco.

## Tecnologias

- [React](https://react.dev) 19 + [Vite](https://vite.dev)
- [React Router](https://reactrouter.com) (rotas/páginas)
- ESLint e Prettier (qualidade e formatação do código)

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) instalado.

```bash
npm install        # instala as dependências (só na primeira vez)
npm run dev        # abre o site em modo de desenvolvimento (endereço mostrado no terminal)
```

### Configurar o Supabase

1. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e
   `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores do projeto Supabase. O `.env` não deve ser
   enviado ao Git.
2. No Supabase, abra **SQL Editor**, execute [`supabase/setup.sql`](./supabase/setup.sql) e
   importe os registros reais de usuários, espécies, raças, pets e fotos. O script cria tabelas
   que estiverem faltando, ativa RLS, cria as views públicas e instala o trigger de cadastro.
3. Em **Authentication → URL Configuration**, adicione a URL do site (por exemplo,
   `http://localhost:5173/**`) às **Redirect URLs**. Isso é necessário para confirmação de e-mail
   e recuperação de senha.
4. Em **Authentication → Providers → Email**, escolha se a confirmação de e-mail fica ativa. Se
   ficar, a conta só poderá entrar depois de clicar no link enviado.
5. Se você já tinha contas em `auth.users` antes de executar o script, descomente e rode o
   `UPDATE` do final de [`supabase/setup.sql`](./supabase/setup.sql) para vinculá-las por e-mail.
6. Reinicie `npm run dev` depois de alterar o `.env`.

O catálogo ficará vazio até haver registros de pets relacionados a usuários, espécies e fotos.
As políticas de escrita de pets exigem que o usuário esteja autenticado pelo Supabase e vinculado
à coluna `usuarios.auth_user_id`.

### Autenticação

- `/cadastro` usa `supabase.auth.signUp` e envia nome, documento, telefone, data de nascimento e
  gênero nos metadados. O trigger `on_auth_user_created` cria a linha em `usuarios` e o registro
  em `usuarios_pf`/`usuarios_pj`.
- `/entrar` usa `supabase.auth.signInWithPassword`; a sessão é restaurada automaticamente ao
  recarregar a página.
- `/perfil` lê a linha do usuário logado em `usuarios` (o RLS só permite a própria linha).
- `/redefinir-senha` recebe o link de recuperação e atualiza a senha com
  `supabase.auth.updateUser`.

Outros comandos:

| Comando                | O que faz                                          |
| ---------------------- | -------------------------------------------------- |
| `npm run build`        | gera a versão final do site (pasta `dist/`)        |
| `npm run preview`      | abre a versão final localmente, para testar        |
| `npm run lint`         | procura erros e más práticas no código             |
| `npm run format`       | formata todo o código com o Prettier               |
| `npm run format:check` | só confere se o código está formatado              |

## Estrutura de pastas

```
src/
├── main.jsx          Ponto de entrada: liga o roteador, o login e os estilos globais
├── App.jsx           Mapa de rotas (endereço → página)
├── pages/            Uma página por rota (Home, Login, Register, PetDetails...)
├── components/       Peças reutilizáveis (Header, PetCard, PetGrid, Loading...)
├── services/         Acesso aos dados da aplicação e integração com Supabase
├── context/          Dados compartilhados por todo o site (quem está logado)
├── hooks/            Funções reutilizáveis do React (useAuth, useAsyncData, useGoBack)
├── utils/            Funções simples e sem tela (telefone, regras de senha)
├── constants/        Listas e valores fixos (categorias, status, tipos de conta)
├── data/             Dados de exemplo (serão aposentados quando houver banco)
└── styles/           Estilos globais (variáveis de cor, base, partes compartilhadas)
```

Cada componente ou página tem seu CSS ao lado (ex.: `components/Header.jsx` + `Header.css`).
As cores e fontes ficam em `src/styles/variables.css`.

### Rotas

| Endereço             | Página                      | Exige login |
| -------------------- | --------------------------- | ----------- |
| `/entrar`            | Login                       | não         |
| `/cadastro`          | Criar conta                 | não         |
| `/redefinir-senha`   | Criar nova senha            | não         |
| `/`                  | Home (busca de animais)     | sim         |
| `/animais/:id`       | Perfil de um animal         | sim         |
| `/ongs`              | ONGs e instituições         | sim         |
| `/responsavel/:id`   | Perfil de pessoa ou ONG     | sim         |
| `/cadastrar-animal`  | Cadastrar animal (em obras) | sim         |
| `/favoritos`         | Favoritos                   | sim         |
| `/perfil`            | Meu perfil                  | sim         |
| qualquer outro       | Página não encontrada (404) | não         |

## Como trabalhamos em grupo (Git)

1. **Nunca trabalhar direto na `main`.** Ela deve ter sempre uma versão que funciona.
2. Antes de começar: `git pull` para pegar o que os colegas fizeram.
3. Uma **branch por tarefa**, com nome curto: `feature/cadastro-de-animal`, `fix/botao-voltar`,
   `docs/readme`.
4. **Commits pequenos**, com mensagem no formato `tipo: o que foi feito`:
   - `feat:` funcionalidade nova → `feat: cria formulário de cadastro de animal`
   - `fix:` correção de erro → `fix: corrige link do WhatsApp sem número`
   - `refactor:` reorganização sem mudar o comportamento
   - `style:` só formatação · `docs:` documentação · `chore:` configuração e ferramentas
5. Abrir um **Pull Request** para a `main` e pedir que **outra pessoa revise** antes de juntar.
6. Antes de abrir o Pull Request, rodar `npm run lint` e `npm run build` e garantir que não há erros.

## Regras do projeto

- **Segredos fora do Git:** senhas, chaves e o arquivo `.env` nunca vão para o GitHub
  (use o `.env.example` como modelo).
- **Privacidade:** pedir só os dados realmente necessários e mostrar apenas o **bairro**, nunca
  endereço exato.
- **Cadastro de animais** deve aceitar informações desconhecidas (animais encontrados na rua).
- **Não exibir publicamente** quem adotou um animal.
