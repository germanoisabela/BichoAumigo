# BichoAUmigo 🐾

Site de **divulgação e adoção responsável de animais**. A ideia é reunir num só lugar os animais
resgatados que hoje ficam espalhados em grupos de WhatsApp e redes sociais, e aproximá-los de
pessoas que querem adotar.

> Não é um e-commerce: não há venda de produtos nem de animais. O foco são pessoas físicas, e a
> adoção é combinada diretamente entre as pessoas envolvidas.

## Situação atual

O login/cadastro, os perfis e o catálogo usam o Supabase. O cadastro de animais envia as fotos para
o Storage; a área `/meus-animais` permite atualizar anúncios, status e remover pets. Para exibir o
catálogo, execute o script de configuração e carregue as espécies e os animais reais.
Favoritos ficam salvos no navegador por usuário; a tabela `favoritos` ainda não é usada pela
interface.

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
2. No Supabase, abra **SQL Editor** e use [`supabase/setup.sql`](./supabase/setup.sql) para
   configurar um banco novo ou de desenvolvimento, após revisar o conteúdo. Em um banco existente,
   especialmente em produção, não execute o script inteiro às cegas: ele contém operações `DROP`
   e alterações de schema. Faça um backup restaurável, teste uma migração revisada em staging e
   aplique em produção somente o SQL necessário.
3. Em **Authentication → URL Configuration**, configure a **Site URL** com a URL principal do
   ambiente publicado. Para desenvolvimento local, permita também `http://localhost:5173/**` e
   `http://127.0.0.1:5173/**` em **Redirect URLs**. Inclua nessa lista o domínio publicado. A
   aplicação envia o redirect explicitamente: cadastro e login Google retornam para
   `/auth/callback`, e recuperação de senha para `/redefinir-senha`. A **Site URL** é o fallback
   do Supabase quando não há um redirect explícito; durante testes locais com esse fallback, use o
   endereço local e restaure a URL publicada ao concluir.
4. Em **Authentication → Providers → Email**, escolha se a confirmação de e-mail fica ativa. Se
   ficar, a conta só poderá entrar depois de clicar no link enviado. Em **Authentication → Email
   Templates → Confirm signup**, mantenha o link de confirmação como `{{ .ConfirmationURL }}` para
   que o Supabase valide o token e redirecione para a URL configurada pela aplicação.
5. Para habilitar o login com Google, configure o provedor em **Authentication → Providers →
   Google** no Supabase. Cadastre o OAuth Client ID e o Client Secret do Google no painel do
   Supabase e confira se a URL do site está nas **Redirect URLs**. Não exponha o Client Secret no
   `.env` do frontend.
6. Se você já tinha contas em `auth.users` antes de executar o script, descomente e rode o
   `UPDATE` do final de [`supabase/setup.sql`](./supabase/setup.sql) para vinculá-las por e-mail.
7. Reinicie `npm run dev` depois de alterar o `.env`.

O catálogo ficará vazio até haver registros de pets relacionados a usuários, espécies e fotos.
As políticas de escrita de pets exigem que o usuário esteja autenticado pelo Supabase e vinculado
à coluna `usuarios.auth_user_id`.

### Painel administrativo

O painel `/admin` é separado do site: usa uma barra lateral própria, não carrega o cabeçalho/rodapé
públicos e só pode ser acessado por contas com papel de administrador.

1. Execute [`supabase/admin_panel.sql`](./supabase/admin_panel.sql) **depois** de
   `supabase/setup.sql`. O script é idempotente e adiciona:
   - a coluna `usuarios.role` (`usuario` ou `admin`), sincronizada com `perfil_acesso`;
   - a função `public.is_admin()` e as políticas de RLS exclusivas para administradores;
   - a verificação de ONGs/protetores (`status_verificacao`, `verificado_em`, `verificado_por`);
   - a moderação de anúncios (`oculto`, `ocultado_em`, `ocultado_por`, `motivo_ocultacao`);
   - RPCs `admin_set_verification`, `admin_set_user_role`, `admin_set_user_active` e
     `admin_set_pet_hidden`, que validam o papel no banco antes de alterar dados.
2. Promova a primeira conta. Troque o e-mail pelo endereço de login no Supabase Auth:

   ```sql
   UPDATE public.usuarios
      SET role = 'admin'
    WHERE email = 'seu-email@exemplo.com';
   ```

3. Saia e entre novamente (ou recarregue a página) para que o perfil seja relido. O item
   **Painel Admin** aparece no cabeçalho e na barra lateral da conta apenas para administradores.
4. Acesse `/admin`. As seções disponíveis são:
   - **Visão geral**: indicadores de animais por status, ONGs/protetores, usuários,
     apadrinhamentos e pendências de verificação;
   - **ONGs e protetores**: busca, filtros, verificação, suspensão e atalho para o perfil público;
   - **Animais**: filtros por status/espécie/responsável, detalhes, edição, troca de status e
     ocultação de anúncios irregulares;
   - **Usuários**: busca, tipo de conta, status, promoção/remoção de administrador e
     ativação/desativação — sem permitir remover o próprio acesso;
   - **Catálogo**: inclusão e edição de espécies e raças usadas nos formulários.

A proteção do front-end (`AdminRoute`) é apenas a primeira barreira. As consultas e mutações são
validadas novamente pelas políticas de RLS e pelas funções `SECURITY DEFINER` no Supabase. O script
`admin_panel.sql` altera políticas e colunas; em produção, faça backup e teste a migração em staging
antes de aplicá-la. O frontend atual lê as colunas `role`, `ativo` e `status_verificacao` do perfil,
então execute o script antes de publicar esta versão.

### Apadrinhamento de pets

1. Em banco novo/desenvolvimento, configure o schema conforme `supabase/setup.sql`. Em banco
   existente/produção, faça backup e teste uma migração específica para apadrinhamento em staging
   antes de aplicá-la; não reexecute o script completo sem revisar suas operações.
2. Em **Cadastrar animal** ou **Meus animais → Editar**, habilite o apadrinhamento e informe uma
   chave Pix e/ou necessidades específicas. Sem habilitar a opção, os dados não aparecem no anúncio.
3. Na página do pet, visitantes podem registrar um apoio via Pix, selecionar um item ou sinalizar
   uma contribuição mensal. O perfil do pet é público para permitir apoio sem login. O registro fica
   pendente e o pagamento/entrega são combinados com o responsável; não há cobrança automática nem
   confirmação automática de pagamento.
4. A chave Pix cadastrada é exibida publicamente no anúncio habilitado. Use apenas uma chave que o
   responsável autorize divulgar. O RLS permite inserções anônimas sem dados pessoais, mas limita
   a leitura dos registros individuais ao padrinho autenticado e ao responsável pelo pet. A página
   `/perfil` lista os apadrinhamentos feitos pela conta, e o perfil próprio do responsável mostra os
   apoios recebidos sem expor dados pessoais de padrinhos.

### Autenticação

- `/cadastro` usa `supabase.auth.signUp` e envia nome, documento, telefone, data de nascimento e
  gênero nos metadados. O link de confirmação retorna a `/auth/callback`, que conclui a troca PKCE
  ou restaura a sessão do hash e encaminha a pessoa para `/` (Home). O trigger
  `on_auth_user_created` cria a linha em `usuarios` e o registro em `usuarios_pf`/`usuarios_pj`.
- `/entrar` usa `supabase.auth.signInWithPassword`; sessões confirmadas em outra aba também são
  observadas pelo listener global `onAuthStateChange`.
- `/perfil` edita os dados do usuário autenticado em `usuarios`, `usuarios_pf`/`usuarios_pj` e
  `usuario_enderecos`, e envia a foto ao bucket `avatars`. `/configuracoes` reúne alterações de
  e-mail/senha, encerramento de sessões, acessibilidade e solicitação de exclusão.
  CPF/CNPJ permanece somente leitura. Endereço é preenchido pelo ViaCEP quando um CEP válido é
  digitado.
- Preferências de notificações e privacidade são salvas apenas no navegador e ainda não controlam
  envios de avisos nem a exibição pública no servidor. Para registrar pedidos de exclusão, execute
  novamente `supabase/setup.sql` no SQL Editor do Supabase.
- Para testes locais, confirme que as **Redirect URLs** no Supabase correspondem ao host usado no
  navegador (`localhost` ou `127.0.0.1`) e permitem o caminho `/auth/callback`.
- `/perfil` lê a linha do usuário logado em `usuarios` (o RLS só permite a própria linha).
- `/redefinir-senha` recebe o link de recuperação e atualiza a senha com
  `supabase.auth.updateUser`.
- `/privacidade` e `/termos-de-uso` publicam os documentos legais, também ligados no rodapé e no
  cadastro.

### Publicar na Vercel

1. Conecte o repositório à Vercel e mantenha `main` como branch de produção. Revise as alterações
   em um Pull Request antes de mesclá-las; não publique diretamente uma branch de trabalho.
2. Use o diretório raiz do repositório, o comando de build `npm run build` e o diretório de saída
   `dist`. O arquivo `vercel.json` encaminha rotas do React Router para a aplicação.
3. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` nas variáveis de ambiente da
   Vercel, sem colocá-las no Git. A chave publishable/anon é usada pelo navegador; nunca configure
   `service_role` ou outra chave secreta em variáveis `VITE_*`. Use um projeto Supabase separado
   para previews/testes ou não habilite operações de escrita nos previews.
4. Após definir o domínio publicado, atualize no Supabase **Authentication → URL Configuration**:
   defina a **Site URL** para o domínio de produção e adicione Redirect URLs exatas para
   `/auth/callback` e `/redefinir-senha`. Configure URLs de preview somente se forem necessárias.
5. Antes de promover a versão, teste cadastro/confirmação, login, recuperação de senha, acesso
   direto às rotas públicas e protegidas, páginas legais e o fluxo de apadrinhamento. Confirme
   também que o banco de produção tem a migração necessária aplicada e que as políticas RLS estão
   ativas.

Outros comandos:

| Comando                | O que faz                                   |
| ---------------------- | ------------------------------------------- |
| `npm run build`        | gera a versão final do site (pasta `dist/`) |
| `npm run preview`      | abre a versão final localmente, para testar |
| `npm run lint`         | procura erros e más práticas no código      |
| `npm run format`       | formata todo o código com o Prettier        |
| `npm run format:check` | só confere se o código está formatado       |

## Estrutura de pastas

```
src/
├── App.jsx              Mapa de rotas
├── main.jsx             Inicialização do React, provedores e estilos globais
├── features/            Código agrupado por funcionalidade
│   ├── account/         Perfil e atividade da conta
│   ├── admin/           Painel, serviços e regras administrativas
│   ├── auth/            Login, cadastro e sessão
│   ├── faq/             Dúvidas frequentes
│   ├── favorites/       Favoritos
│   ├── home/            Página inicial e busca de pets
│   ├── legal/           Termos e política de privacidade
│   ├── organizations/   ONGs, protetores e perfis públicos
│   ├── pets/            Cadastro, catálogo e gerenciamento de animais
│   └── settings/        Configurações da conta
└── shared/              Componentes, estilos e utilitários compartilhados
    ├── components/      Layout e componentes comuns
    ├── constants/       Valores usados por mais de uma funcionalidade
    ├── hooks/           Hooks compartilhados
    ├── lib/supabase.js  Cliente central do Supabase
    ├── pages/           Páginas compartilhadas, como não encontrado
    ├── styles/          Base global, variáveis e estilos comuns
    └── utils/           Utilitários compartilhados
```

Cada funcionalidade mantém páginas, componentes, serviços e regras próximos dentro de
`src/features/<funcionalidade>/`. O código reutilizado por mais de uma funcionalidade fica em
`src/shared/`. Os estilos próprios continuam junto ao componente ou página; as cores e fontes
globais ficam em `src/shared/styles/variables.css`.

### Rotas

| Endereço            | Página                      | Exige login |
| ------------------- | --------------------------- | ----------- |
| `/entrar`           | Login                       | não         |
| `/cadastro`         | Criar conta                 | não         |
| `/redefinir-senha`  | Criar nova senha            | não         |
| `/duvidas`          | Dúvidas Frequentes (FAQ)    | não         |
| `/privacidade`      | Política de Privacidade     | não         |
| `/termos-de-uso`    | Termos de Uso               | não         |
| `/`                 | Home (busca de animais)     | sim         |
| `/categorias/:slug` | Animais por categoria       | sim         |
| `/animais/:id`      | Perfil público de um animal | não         |
| `/ongs`             | ONGs e instituições         | sim         |
| `/responsavel/:id`  | Perfil de pessoa ou ONG     | sim         |
| `/cadastrar-animal` | Cadastrar animal            | sim         |
| `/meus-animais`     | Gerenciar animais           | sim         |
| `/favoritos`        | Favoritos                   | sim         |
| `/perfil`           | Meu perfil                  | sim         |
| `/configuracoes`    | Configurações               | sim         |
| `/admin`            | Painel admin — visão geral  | sim (admin) |
| `/admin/ongs`       | ONGs e protetores           | sim (admin) |
| `/admin/pets`       | Moderação de animais        | sim (admin) |
| `/admin/usuarios`   | Contas e permissões         | sim (admin) |
| `/admin/catalogo`   | Espécies e raças            | sim (admin) |
| qualquer outro      | Página não encontrada (404) | não         |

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
