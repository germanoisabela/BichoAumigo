-- Execute no SQL Editor do Supabase. CREATE IF NOT EXISTS permite completar
-- uma instalação parcial sem apagar as tabelas ou os dados que já existem.

CREATE TABLE IF NOT EXISTS public.usuarios (
  id_usuario BIGSERIAL PRIMARY KEY,
  tipo_conta VARCHAR(20) NOT NULL CHECK (tipo_conta IN ('INDIVIDUAL', 'JURIDICA')),
  perfil_acesso VARCHAR(20) NOT NULL CHECK (perfil_acesso IN ('USUARIO', 'ADMIN')),
  email VARCHAR(150) NOT NULL UNIQUE,
  telefone VARCHAR(20),
  documento VARCHAR(20) UNIQUE,
  biografia TEXT,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.usuarios_pf (
  id_usuario BIGINT PRIMARY KEY REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
  nome VARCHAR(100) NOT NULL,
  sobrenome VARCHAR(100) NOT NULL,
  genero VARCHAR(20),
  data_nascimento DATE
);

CREATE TABLE IF NOT EXISTS public.usuarios_pj (
  id_usuario BIGINT PRIMARY KEY REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
  razao_social VARCHAR(150) NOT NULL,
  nome_fantasia VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS public.fotos_usuario (
  id_foto BIGSERIAL PRIMARY KEY,
  id_usuario BIGINT NOT NULL REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
  url_foto TEXT NOT NULL,
  foto_principal BOOLEAN NOT NULL DEFAULT FALSE,
  data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_fotos_usuario_usuario
  ON public.fotos_usuario(id_usuario);

CREATE TABLE IF NOT EXISTS public.enderecos (
  id_endereco BIGSERIAL PRIMARY KEY,
  cep CHAR(8) NOT NULL,
  logradouro VARCHAR(150) NOT NULL,
  bairro VARCHAR(100) NOT NULL,
  cidade VARCHAR(100) NOT NULL,
  estado CHAR(2) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.usuario_enderecos (
  id_usuario BIGINT NOT NULL REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
  id_endereco BIGINT NOT NULL REFERENCES public.enderecos(id_endereco) ON DELETE CASCADE,
  numero VARCHAR(20),
  complemento VARCHAR(100),
  e_principal BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id_usuario, id_endereco)
);

CREATE INDEX IF NOT EXISTS idx_ue_endereco
  ON public.usuario_enderecos(id_endereco);

CREATE TABLE IF NOT EXISTS public.especies (
  id_especie SERIAL PRIMARY KEY,
  nome_especie VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.racas (
  id_raca SERIAL PRIMARY KEY,
  id_especie INT NOT NULL REFERENCES public.especies(id_especie) ON DELETE RESTRICT,
  nome_raca VARCHAR(100) NOT NULL,
  CONSTRAINT uq_raca_especie UNIQUE (id_especie, nome_raca)
);

CREATE INDEX IF NOT EXISTS idx_racas_especie
  ON public.racas(id_especie);

-- Espécies usadas pelo formulário de cadastro. Os nomes são os mesmos das
-- categorias da Home (`src/constants/categories.js`).
INSERT INTO public.especies (nome_especie)
VALUES ('Cachorro'), ('Gato'), ('Ave'), ('Peixe'), ('Outros')
ON CONFLICT (nome_especie) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.pets (
  id_pet BIGSERIAL PRIMARY KEY,
  id_usuario BIGINT NOT NULL REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
  id_especie INT NOT NULL REFERENCES public.especies(id_especie) ON DELETE RESTRICT,
  id_raca INT REFERENCES public.racas(id_raca) ON DELETE SET NULL,
  nome VARCHAR(100) NOT NULL,
  sexo VARCHAR(10) NOT NULL CHECK (sexo IN ('MACHO', 'FEMEA')),
  data_nascimento_aproximada DATE,
  porte VARCHAR(10) NOT NULL CHECK (porte IN ('PEQUENO', 'MEDIO', 'GRANDE')),
  descricao TEXT,
  status_pet VARCHAR(20) NOT NULL CHECK (status_pet IN ('DISPONIVEL', 'EM_RECUPERACAO', 'ADOTADO')),
  data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pets_usuario
  ON public.pets(id_usuario);
CREATE INDEX IF NOT EXISTS idx_pets_especie
  ON public.pets(id_especie);
CREATE INDEX IF NOT EXISTS idx_pets_raca
  ON public.pets(id_raca);

-- Campos adicionados para o cadastro pela interface. `raca_texto` aceita raças
-- que ainda não existem em public.racas (ex.: "SRD - Sem Raça Definida").
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS raca_texto VARCHAR(100);
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS saude TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS bairro VARCHAR(80);
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS cidade VARCHAR(80);
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS estado CHAR(2);
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS aceita_apadrinhamento BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS chave_pix TEXT;

CREATE TABLE IF NOT EXISTS public.necessidades_pet (
  id_necessidade BIGSERIAL PRIMARY KEY,
  id_pet BIGINT NOT NULL REFERENCES public.pets(id_pet) ON DELETE CASCADE,
  tipo VARCHAR(20) NOT NULL DEFAULT 'outro'
    CHECK (tipo IN ('remedio', 'racao', 'exame', 'insumo', 'outro')),
  descricao VARCHAR(120) NOT NULL CHECK (LENGTH(BTRIM(descricao)) > 0),
  valor_estimado NUMERIC(10, 2) CHECK (valor_estimado IS NULL OR valor_estimado >= 0),
  atendido BOOLEAN NOT NULL DEFAULT FALSE,
  data_cadastro TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_necessidades_pet_pet
  ON public.necessidades_pet(id_pet);

CREATE TABLE IF NOT EXISTS public.apadrinhamentos (
  id_apadrinhamento BIGSERIAL PRIMARY KEY,
  id_pet BIGINT NOT NULL REFERENCES public.pets(id_pet) ON DELETE CASCADE,
  id_usuario BIGINT REFERENCES public.usuarios(id_usuario) ON DELETE SET NULL,
  tipo_apoio VARCHAR(20) NOT NULL
    CHECK (tipo_apoio IN ('pix', 'remedio_insumo', 'mensal')),
  detalhe_apoio JSONB NOT NULL DEFAULT '{}'::JSONB,
  status VARCHAR(24) NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'confirmado')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_apadrinhamentos_pet
  ON public.apadrinhamentos(id_pet);
CREATE INDEX IF NOT EXISTS idx_apadrinhamentos_usuario
  ON public.apadrinhamentos(id_usuario);

CREATE TABLE IF NOT EXISTS public.fotos_pet (
  id_foto BIGSERIAL PRIMARY KEY,
  id_pet BIGINT NOT NULL REFERENCES public.pets(id_pet) ON DELETE CASCADE,
  url_foto TEXT NOT NULL,
  foto_principal BOOLEAN NOT NULL DEFAULT FALSE,
  data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_fotos_pet_pet
  ON public.fotos_pet(id_pet);

CREATE TABLE IF NOT EXISTS public.favoritos (
  id_usuario BIGINT NOT NULL REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
  id_pet BIGINT NOT NULL REFERENCES public.pets(id_pet) ON DELETE CASCADE,
  data_favoritado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_pet)
);

CREATE TABLE IF NOT EXISTS public.registros_contato (
  id_registro BIGSERIAL PRIMARY KEY,
  id_pet BIGINT NOT NULL REFERENCES public.pets(id_pet) ON DELETE CASCADE,
  id_usuario_interessado BIGINT REFERENCES public.usuarios(id_usuario) ON DELETE SET NULL,
  canal_contato VARCHAR(20) NOT NULL CHECK (canal_contato IN ('WHATSAPP', 'TELEFONE', 'EMAIL')),
  data_contato TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_registros_contato_pet
  ON public.registros_contato(id_pet);
CREATE INDEX IF NOT EXISTS idx_registros_contato_usuario
  ON public.registros_contato(id_usuario_interessado);

CREATE TABLE IF NOT EXISTS public.solicitacoes_exclusao_conta (
  id_solicitacao BIGSERIAL PRIMARY KEY,
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'reviewed', 'completed')),
  data_solicitacao TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_solicitacoes_exclusao_pendentes
  ON public.solicitacoes_exclusao_conta(auth_user_id)
  WHERE status = 'pending';

-- Senhas são gerenciadas pelo Supabase Auth. A coluna antiga é removida
-- para não guardar credenciais fora do Auth.
ALTER TABLE public.usuarios DROP COLUMN IF EXISTS senha;

-- CPF/CNPJ passa a ser opcional: o Supabase Auth pode criar o usuário antes de
-- a pessoa completar o perfil. O UNIQUE continua valendo quando há valor
-- (vários NULL são permitidos).
ALTER TABLE public.usuarios ALTER COLUMN documento DROP NOT NULL;

-- A view pets_publicos depende das colunas de foto, então precisa ser removida
-- antes de mudar o tipo delas. Ela é recriada mais abaixo.
DROP VIEW IF EXISTS public.pets_publicos;

-- URLs do Supabase Storage podem passar de 255 caracteres (principalmente
-- URLs assinadas). TEXT evita truncamento. Só altera se ainda for VARCHAR.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'fotos_usuario'
      AND column_name = 'url_foto'
      AND data_type <> 'text'
  ) THEN
    ALTER TABLE public.fotos_usuario ALTER COLUMN url_foto TYPE TEXT;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'fotos_pet'
      AND column_name = 'url_foto'
      AND data_type <> 'text'
  ) THEN
    ALTER TABLE public.fotos_pet ALTER COLUMN url_foto TYPE TEXT;
  END IF;
END
$$;

-- Liga o usuário do app ao UUID do Supabase Auth para as políticas de proprietário.
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS auth_user_id UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'usuarios_auth_user_id_fkey'
      AND conrelid = 'public.usuarios'::regclass
  ) THEN
    ALTER TABLE public.usuarios
      ADD CONSTRAINT usuarios_auth_user_id_fkey
      FOREIGN KEY (auth_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_auth_user_id
  ON public.usuarios(auth_user_id)
  WHERE auth_user_id IS NOT NULL;

-- Perfil público dos anúncios. Não retorna e-mail, documento, senha,
-- logradouro, número, complemento nem CEP.
-- A view antiga foi removida antes dos ALTERs de tipo das colunas de foto.
CREATE VIEW public.pets_publicos
WITH (security_invoker = false)
AS
SELECT
  p.id_pet,
  p.id_usuario,
  p.nome,
  p.sexo,
  p.data_nascimento_aproximada,
  p.porte,
  p.descricao,
  p.status_pet,
  p.data_cadastro,
  p.saude,
  p.aceita_apadrinhamento,
  CASE WHEN p.aceita_apadrinhamento THEN p.chave_pix ELSE NULL END AS chave_pix,
  e.nome_especie,
  COALESCE(r.nome_raca, p.raca_texto) AS nome_raca,
  (
    SELECT fp.url_foto
    FROM public.fotos_pet fp
    WHERE fp.id_pet = p.id_pet
    ORDER BY fp.foto_principal DESC, fp.data_cadastro, fp.id_foto
    LIMIT 1
  ) AS imagem,
  COALESCE(
    (
      SELECT array_agg(fp.url_foto ORDER BY fp.foto_principal DESC, fp.data_cadastro, fp.id_foto)
      FROM public.fotos_pet fp
      WHERE fp.id_pet = p.id_pet
    ),
    ARRAY[]::VARCHAR[]
  ) AS galeria,
  COALESCE(
    NULLIF(
      CONCAT_WS(
        ' · ',
        NULLIF(BTRIM(p.bairro), ''),
        NULLIF(
          CONCAT_WS(', ', NULLIF(BTRIM(p.cidade), ''), NULLIF(BTRIM(p.estado), '')),
          ''
        )
      ),
      ''
    ),
    'Localização não informada'
  ) AS localizacao,
  u.tipo_conta AS responsavel_tipo_conta,
  CASE
    WHEN u.tipo_conta = 'JURIDICA' THEN
      COALESCE(NULLIF(BTRIM(upj.nome_fantasia), ''), NULLIF(BTRIM(upj.razao_social), ''), 'Instituição')
    ELSE
      COALESCE(NULLIF(BTRIM(CONCAT_WS(' ', upf.nome, upf.sobrenome)), ''), 'Responsável')
  END AS responsavel_nome,
  CASE
    WHEN u.tipo_conta = 'JURIDICA' THEN 'Organização de proteção animal'
    ELSE 'Protetor independente'
  END AS responsavel_descricao,
  u.biografia AS responsavel_biografia,
  u.telefone AS responsavel_telefone,
  foto_usuario.url_foto AS responsavel_imagem,
  COALESCE(
    NULLIF(
      CONCAT_WS(
        ' · ',
        NULLIF(BTRIM(endereco.bairro), ''),
        NULLIF(
          CONCAT_WS(', ', NULLIF(BTRIM(endereco.cidade), ''), NULLIF(BTRIM(endereco.estado), '')),
          ''
        )
      ),
      ''
    ),
    'Localização não informada'
  ) AS responsavel_localizacao
FROM public.pets p
JOIN public.especies e ON e.id_especie = p.id_especie
JOIN public.usuarios u ON u.id_usuario = p.id_usuario
LEFT JOIN public.racas r ON r.id_raca = p.id_raca
LEFT JOIN public.usuarios_pf upf ON upf.id_usuario = u.id_usuario
LEFT JOIN public.usuarios_pj upj ON upj.id_usuario = u.id_usuario
LEFT JOIN LATERAL (
  SELECT fu.url_foto
  FROM public.fotos_usuario fu
  WHERE fu.id_usuario = u.id_usuario
  ORDER BY fu.foto_principal DESC, fu.data_cadastro, fu.id_foto
  LIMIT 1
) foto_usuario ON TRUE
LEFT JOIN LATERAL (
  SELECT en.bairro, en.cidade, en.estado
  FROM public.usuario_enderecos ue
  JOIN public.enderecos en ON en.id_endereco = ue.id_endereco
  WHERE ue.id_usuario = u.id_usuario
  ORDER BY ue.e_principal DESC, ue.id_endereco
  LIMIT 1
) endereco ON TRUE;

-- Perfil público de cada responsável, mesmo quando ele ainda não anunciou
-- nenhum pet. Não retorna e-mail, documento nem endereço exato.
DROP VIEW IF EXISTS public.responsaveis_publicos;
CREATE VIEW public.responsaveis_publicos
WITH (security_invoker = false)
AS
SELECT
  u.id_usuario,
  u.tipo_conta AS responsavel_tipo_conta,
  CASE
    WHEN u.tipo_conta = 'JURIDICA' THEN
      COALESCE(NULLIF(BTRIM(upj.nome_fantasia), ''), NULLIF(BTRIM(upj.razao_social), ''), 'Instituição')
    ELSE
      COALESCE(NULLIF(BTRIM(CONCAT_WS(' ', upf.nome, upf.sobrenome)), ''), 'Responsável')
  END AS responsavel_nome,
  CASE
    WHEN u.tipo_conta = 'JURIDICA' THEN 'Organização de proteção animal'
    ELSE 'Protetor independente'
  END AS responsavel_descricao,
  u.biografia AS responsavel_biografia,
  u.telefone AS responsavel_telefone,
  foto_usuario.url_foto AS responsavel_imagem,
  COALESCE(
    NULLIF(
      CONCAT_WS(
        ' · ',
        NULLIF(BTRIM(endereco.bairro), ''),
        NULLIF(
          CONCAT_WS(', ', NULLIF(BTRIM(endereco.cidade), ''), NULLIF(BTRIM(endereco.estado), '')),
          ''
        )
      ),
      ''
    ),
    'Localização não informada'
  ) AS responsavel_localizacao
FROM public.usuarios u
LEFT JOIN public.usuarios_pf upf ON upf.id_usuario = u.id_usuario
LEFT JOIN public.usuarios_pj upj ON upj.id_usuario = u.id_usuario
LEFT JOIN LATERAL (
  SELECT fu.url_foto
  FROM public.fotos_usuario fu
  WHERE fu.id_usuario = u.id_usuario
  ORDER BY fu.foto_principal DESC, fu.data_cadastro, fu.id_foto
  LIMIT 1
) foto_usuario ON TRUE
LEFT JOIN LATERAL (
  SELECT en.bairro, en.cidade, en.estado
  FROM public.usuario_enderecos ue
  JOIN public.enderecos en ON en.id_endereco = ue.id_endereco
  WHERE ue.id_usuario = u.id_usuario
  ORDER BY ue.e_principal DESC, ue.id_endereco
  LIMIT 1
) endereco ON TRUE
WHERE u.ativo = TRUE;

CREATE OR REPLACE FUNCTION public.usuario_e_dono(p_id_usuario BIGINT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.usuarios u
    WHERE u.id_usuario = p_id_usuario
      AND u.auth_user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.usuario_e_dono(BIGINT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usuario_e_dono(BIGINT) TO authenticated;

CREATE OR REPLACE FUNCTION public.pet_aceita_apadrinhamento(p_id_pet BIGINT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.pets p
    WHERE p.id_pet = p_id_pet
      AND p.aceita_apadrinhamento = TRUE
  );
$$;

REVOKE ALL ON FUNCTION public.pet_aceita_apadrinhamento(BIGINT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pet_aceita_apadrinhamento(BIGINT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.pet_e_dono(p_id_pet BIGINT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.pets p
    WHERE p.id_pet = p_id_pet
      AND public.usuario_e_dono(p.id_usuario)
  );
$$;

REVOKE ALL ON FUNCTION public.pet_e_dono(BIGINT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pet_e_dono(BIGINT) TO authenticated;

CREATE OR REPLACE FUNCTION public.contar_apadrinhamentos_pet(p_id_pet BIGINT)
RETURNS BIGINT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COUNT(*)::BIGINT
  FROM public.apadrinhamentos a
  JOIN public.pets p ON p.id_pet = a.id_pet
  WHERE a.id_pet = p_id_pet
    AND p.aceita_apadrinhamento = TRUE
    AND a.status IN ('pendente', 'confirmado');
$$;

REVOKE ALL ON FUNCTION public.contar_apadrinhamentos_pet(BIGINT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.contar_apadrinhamentos_pet(BIGINT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.save_own_profile(
  p_id_usuario BIGINT,
  p_nome TEXT,
  p_sobrenome TEXT,
  p_telefone TEXT,
  p_biografia TEXT,
  p_has_address BOOLEAN,
  p_cep TEXT,
  p_logradouro TEXT,
  p_bairro TEXT,
  p_cidade TEXT,
  p_estado TEXT,
  p_numero TEXT,
  p_complemento TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_tipo_conta TEXT;
  v_id_endereco BIGINT;
  v_endereco_anterior BIGINT;
  v_endereco_compartilhado BOOLEAN := FALSE;
  v_telefone TEXT;
BEGIN
  IF NOT public.usuario_e_dono(p_id_usuario) THEN
    RAISE EXCEPTION 'Usuário não autorizado para editar este perfil.'
      USING ERRCODE = '42501';
  END IF;

  IF NULLIF(BTRIM(p_nome), '') IS NULL OR LENGTH(BTRIM(p_nome)) < 2 THEN
    RAISE EXCEPTION 'Informe um nome com pelo menos 2 caracteres.'
      USING ERRCODE = '22023';
  END IF;

  v_telefone := REGEXP_REPLACE(COALESCE(p_telefone, ''), '[^0-9]', '', 'g');
  IF LENGTH(v_telefone) NOT IN (10, 11) THEN
    RAISE EXCEPTION 'Informe um telefone com DDD válido.'
      USING ERRCODE = '22023';
  END IF;

  IF LENGTH(COALESCE(p_biografia, '')) > 1000 THEN
    RAISE EXCEPTION 'A biografia deve ter no máximo 1000 caracteres.'
      USING ERRCODE = '22023';
  END IF;

  SELECT u.tipo_conta
    INTO v_tipo_conta
    FROM public.usuarios u
   WHERE u.id_usuario = p_id_usuario
     AND u.auth_user_id = (SELECT auth.uid())
   FOR UPDATE;

  IF v_tipo_conta IS NULL THEN
    RAISE EXCEPTION 'Perfil não encontrado.'
      USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.usuarios
     SET telefone = v_telefone,
         biografia = NULLIF(BTRIM(COALESCE(p_biografia, '')), '')
   WHERE id_usuario = p_id_usuario;

  IF v_tipo_conta = 'JURIDICA' THEN
    INSERT INTO public.usuarios_pj (id_usuario, razao_social, nome_fantasia)
    VALUES (p_id_usuario, LEFT(BTRIM(p_nome), 150), NULLIF(LEFT(BTRIM(p_nome), 150), ''))
    ON CONFLICT (id_usuario) DO UPDATE
      SET nome_fantasia = EXCLUDED.nome_fantasia;
  ELSE
    INSERT INTO public.usuarios_pf (id_usuario, nome, sobrenome)
    VALUES (
      p_id_usuario,
      LEFT(BTRIM(p_nome), 100),
      LEFT(BTRIM(COALESCE(p_sobrenome, '')), 100)
    )
    ON CONFLICT (id_usuario) DO UPDATE
      SET nome = EXCLUDED.nome,
          sobrenome = EXCLUDED.sobrenome;
  END IF;

  IF COALESCE(p_has_address, FALSE) THEN
    IF COALESCE(p_cep, '') !~ '^[0-9]{8}$'
       OR NULLIF(BTRIM(COALESCE(p_logradouro, '')), '') IS NULL
       OR NULLIF(BTRIM(COALESCE(p_bairro, '')), '') IS NULL
       OR NULLIF(BTRIM(COALESCE(p_cidade, '')), '') IS NULL
       OR COALESCE(BTRIM(p_estado), '') !~ '^[A-Z]{2}$' THEN
      RAISE EXCEPTION 'Preencha um endereço válido antes de salvar.'
        USING ERRCODE = '22023';
    END IF;

    SELECT ue.id_endereco
      INTO v_id_endereco
      FROM public.usuario_enderecos ue
     WHERE ue.id_usuario = p_id_usuario
     ORDER BY ue.e_principal DESC, ue.id_endereco
     LIMIT 1
     FOR UPDATE;

    v_endereco_anterior := v_id_endereco;

    IF v_id_endereco IS NOT NULL THEN
      SELECT EXISTS (
        SELECT 1
          FROM public.usuario_enderecos ue
         WHERE ue.id_endereco = v_id_endereco
           AND ue.id_usuario <> p_id_usuario
      )
        INTO v_endereco_compartilhado;
    END IF;

    IF v_id_endereco IS NULL OR v_endereco_compartilhado THEN
      INSERT INTO public.enderecos (cep, logradouro, bairro, cidade, estado)
      VALUES (
        p_cep,
        LEFT(BTRIM(p_logradouro), 150),
        LEFT(BTRIM(p_bairro), 100),
        LEFT(BTRIM(p_cidade), 100),
        UPPER(BTRIM(p_estado))
      )
      RETURNING id_endereco INTO v_id_endereco;

      IF v_endereco_compartilhado THEN
        UPDATE public.usuario_enderecos
           SET id_endereco = v_id_endereco
         WHERE id_usuario = p_id_usuario
           AND id_endereco = v_endereco_anterior;
      END IF;
    ELSE
      UPDATE public.enderecos
         SET cep = p_cep,
             logradouro = LEFT(BTRIM(p_logradouro), 150),
             bairro = LEFT(BTRIM(p_bairro), 100),
             cidade = LEFT(BTRIM(p_cidade), 100),
             estado = UPPER(BTRIM(p_estado))
       WHERE id_endereco = v_id_endereco;
    END IF;

    UPDATE public.usuario_enderecos
       SET e_principal = FALSE
     WHERE id_usuario = p_id_usuario;

    INSERT INTO public.usuario_enderecos (
      id_usuario, id_endereco, numero, complemento, e_principal
    )
    VALUES (
      p_id_usuario,
      v_id_endereco,
      NULLIF(LEFT(BTRIM(COALESCE(p_numero, '')), 20), ''),
      NULLIF(LEFT(BTRIM(COALESCE(p_complemento, '')), 100), ''),
      TRUE
    )
    ON CONFLICT (id_usuario, id_endereco) DO UPDATE
      SET numero = EXCLUDED.numero,
          complemento = EXCLUDED.complemento,
          e_principal = TRUE;
  ELSE
    DELETE FROM public.usuario_enderecos
     WHERE id_usuario = p_id_usuario;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.save_own_profile(
  BIGINT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_own_profile(
  BIGINT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO authenticated;

CREATE OR REPLACE FUNCTION public.request_account_deletion()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_auth_user_id UUID := auth.uid();
BEGIN
  IF v_auth_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  INSERT INTO public.solicitacoes_exclusao_conta (auth_user_id)
  VALUES (v_auth_user_id)
  ON CONFLICT (auth_user_id) WHERE status = 'pending'
  DO UPDATE SET data_solicitacao = EXCLUDED.data_solicitacao;
END;
$$;

REVOKE ALL ON FUNCTION public.request_account_deletion() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_account_deletion() TO authenticated;

-- Cria automaticamente a linha em public.usuarios quando alguém se cadastra
-- pelo Supabase Auth, vinculando pelo auth_user_id. Os dados opcionais vêm de
-- signUp({ options: { data: { tipo_conta, documento, telefone, nome,
-- data_nascimento, genero, biografia } } }).
-- Se o documento já existir em outro cadastro, o signup NÃO é bloqueado.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_tipo TEXT;
  v_documento TEXT;
  v_telefone TEXT;
  v_nome TEXT;
  v_sobrenome TEXT;
  v_genero TEXT;
  v_data_nascimento DATE;
BEGIN
  -- usuarios.email é NOT NULL UNIQUE; sem e-mail não há linha a criar.
  IF NEW.email IS NULL THEN
    RETURN NEW;
  END IF;

  v_tipo := CASE
    WHEN NEW.raw_user_meta_data ->> 'tipo_conta' IN ('JURIDICA', 'entity') THEN 'JURIDICA'
    ELSE 'INDIVIDUAL'
  END;
  v_documento := LEFT(NULLIF(BTRIM(COALESCE(
    NEW.raw_user_meta_data ->> 'documento',
    NEW.raw_user_meta_data ->> 'cpf',
    NEW.raw_user_meta_data ->> 'cnpj'
  )), ''), 20);
  v_telefone := LEFT(NULLIF(BTRIM(COALESCE(
    NEW.raw_user_meta_data ->> 'telefone',
    NEW.raw_user_meta_data ->> 'mobile'
  )), ''), 20);
  v_nome := NULLIF(BTRIM(COALESCE(
    NEW.raw_user_meta_data ->> 'nome',
    NEW.raw_user_meta_data ->> 'name',
    NEW.raw_user_meta_data ->> 'full_name'
  )), '');
  v_genero := LEFT(NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'genero'), ''), 20);

  BEGIN
    v_data_nascimento := NULLIF(
      BTRIM(NEW.raw_user_meta_data ->> 'data_nascimento'),
      ''
    )::DATE;
  EXCEPTION
    WHEN others THEN
      -- Data inválida no formulário não pode impedir o cadastro.
      v_data_nascimento := NULL;
  END;

  BEGIN
    INSERT INTO public.usuarios AS u (
      tipo_conta, perfil_acesso, email, telefone, documento, biografia, auth_user_id
    )
    VALUES (
      v_tipo, 'USUARIO', NEW.email, v_telefone, v_documento,
      NEW.raw_user_meta_data ->> 'biografia', NEW.id
    )
    ON CONFLICT (email) DO UPDATE
      SET auth_user_id = EXCLUDED.auth_user_id
      WHERE u.auth_user_id IS NULL;
  EXCEPTION
    WHEN unique_violation THEN
      -- Documento já vinculado a outro usuário: não derruba o signup.
      NULL;
  END;

  IF v_nome IS NOT NULL THEN
    IF v_tipo = 'JURIDICA' THEN
      INSERT INTO public.usuarios_pj (id_usuario, razao_social)
      SELECT u.id_usuario, LEFT(v_nome, 150)
      FROM public.usuarios u
      WHERE u.auth_user_id = NEW.id
      ON CONFLICT (id_usuario) DO NOTHING;
    ELSE
      v_sobrenome := NULLIF(
        BTRIM(SUBSTR(v_nome, LENGTH(SPLIT_PART(v_nome, ' ', 1)) + 1)),
        ''
      );
      INSERT INTO public.usuarios_pf (
        id_usuario, nome, sobrenome, genero, data_nascimento
      )
      SELECT
        u.id_usuario,
        LEFT(SPLIT_PART(v_nome, ' ', 1), 100),
        LEFT(COALESCE(v_sobrenome, ''), 100),
        v_genero,
        v_data_nascimento
      FROM public.usuarios u
      WHERE u.auth_user_id = NEW.id
      ON CONFLICT (id_usuario) DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios_pf ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios_pj ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fotos_usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enderecos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuario_enderecos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.especies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.racas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fotos_pet ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favoritos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registros_contato ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitacoes_exclusao_conta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.necessidades_pet ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apadrinhamentos ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON TABLE
  public.usuarios,
  public.usuarios_pf,
  public.usuarios_pj,
  public.fotos_usuario,
  public.enderecos,
  public.usuario_enderecos,
  public.especies,
  public.racas,
  public.pets,
  public.fotos_pet,
  public.favoritos,
  public.registros_contato,
  public.solicitacoes_exclusao_conta,
  public.necessidades_pet,
  public.apadrinhamentos
FROM anon, authenticated;

REVOKE ALL ON SEQUENCE public.solicitacoes_exclusao_conta_id_solicitacao_seq
FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.necessidades_pet_id_necessidade_seq,
  public.apadrinhamentos_id_apadrinhamento_seq
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON public.pets_publicos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.pets_publicos TO anon, authenticated;

REVOKE ALL ON public.responsaveis_publicos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.responsaveis_publicos TO anon, authenticated;

-- A leitura pública acontece pela view pets_publicos. O acesso direto à tabela
-- pets fica só para autenticados e, nas escritas, limitado ao dono pela policy.
GRANT SELECT ON public.pets TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.pets TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.pets_id_pet_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.fotos_pet TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.fotos_pet_id_foto_seq TO authenticated;

GRANT SELECT ON public.necessidades_pet TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.necessidades_pet TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.necessidades_pet_id_necessidade_seq TO authenticated;
GRANT INSERT ON public.apadrinhamentos TO anon, authenticated;
GRANT SELECT ON public.apadrinhamentos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.apadrinhamentos_id_apadrinhamento_seq TO anon, authenticated;

-- Remove a policy antiga que liberava a tabela pets inteira para anônimos.
DROP POLICY IF EXISTS pets_public_read ON public.pets;

-- Espécies e raças são dados de referência: leitura pública.
GRANT SELECT ON public.especies, public.racas TO anon, authenticated;

DROP POLICY IF EXISTS especies_public_read ON public.especies;
CREATE POLICY especies_public_read
  ON public.especies
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS racas_public_read ON public.racas;
CREATE POLICY racas_public_read
  ON public.racas
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS pets_owner_manage ON public.pets;
CREATE POLICY pets_owner_manage
  ON public.pets
  FOR ALL
  TO authenticated
  USING (public.usuario_e_dono(id_usuario))
  WITH CHECK (public.usuario_e_dono(id_usuario));

DROP POLICY IF EXISTS necessidades_pet_public_read ON public.necessidades_pet;
CREATE POLICY necessidades_pet_public_read
  ON public.necessidades_pet
  FOR SELECT
  TO anon, authenticated
  USING (public.pet_aceita_apadrinhamento(id_pet));

DROP POLICY IF EXISTS necessidades_pet_owner_manage ON public.necessidades_pet;
CREATE POLICY necessidades_pet_owner_manage
  ON public.necessidades_pet
  FOR ALL
  TO authenticated
  USING (public.pet_e_dono(id_pet))
  WITH CHECK (public.pet_e_dono(id_pet));

DROP POLICY IF EXISTS apadrinhamentos_insert_enabled_pet ON public.apadrinhamentos;
CREATE POLICY apadrinhamentos_insert_enabled_pet
  ON public.apadrinhamentos
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    public.pet_aceita_apadrinhamento(id_pet)
    AND status = 'pendente'
    AND (
      id_usuario IS NULL
      OR (
        auth.uid() IS NOT NULL
        AND public.usuario_e_dono(id_usuario)
      )
    )
  );

DROP POLICY IF EXISTS apadrinhamentos_participant_read ON public.apadrinhamentos;
CREATE POLICY apadrinhamentos_participant_read
  ON public.apadrinhamentos
  FOR SELECT
  TO authenticated
  USING (
    (id_usuario IS NOT NULL AND public.usuario_e_dono(id_usuario))
    OR public.pet_e_dono(id_pet)
  );

DROP POLICY IF EXISTS fotos_pet_owner_manage ON public.fotos_pet;
CREATE POLICY fotos_pet_owner_manage
  ON public.fotos_pet
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pets p
      WHERE p.id_pet = fotos_pet.id_pet
        AND public.usuario_e_dono(p.id_usuario)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.pets p
      WHERE p.id_pet = fotos_pet.id_pet
        AND public.usuario_e_dono(p.id_usuario)
    )
  );

-- ============================================================
-- Perfil, fotos, favoritos e contatos do próprio usuário
-- ============================================================
-- A linha em usuarios é criada pelo trigger on_auth_user_created. O usuário
-- só pode ler a própria linha e atualizar telefone/biografia (grants por
-- coluna abaixo impedem mudar perfil_acesso, tipo_conta ou ativo).
GRANT SELECT ON public.usuarios TO authenticated;
GRANT UPDATE (telefone, biografia) ON public.usuarios TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.usuarios_pf TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.usuarios_pj TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.fotos_usuario TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.fotos_usuario_id_foto_seq TO authenticated;

GRANT SELECT ON public.enderecos, public.usuario_enderecos TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.favoritos TO authenticated;

GRANT SELECT, INSERT ON public.registros_contato TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.registros_contato_id_registro_seq TO authenticated;

DROP POLICY IF EXISTS usuarios_self_select ON public.usuarios;
CREATE POLICY usuarios_self_select
  ON public.usuarios
  FOR SELECT
  TO authenticated
  USING (auth_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS usuarios_self_update ON public.usuarios;
CREATE POLICY usuarios_self_update
  ON public.usuarios
  FOR UPDATE
  TO authenticated
  USING (auth_user_id = (SELECT auth.uid()))
  WITH CHECK (auth_user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS usuario_enderecos_self_select ON public.usuario_enderecos;
CREATE POLICY usuario_enderecos_self_select
  ON public.usuario_enderecos
  FOR SELECT
  TO authenticated
  USING (public.usuario_e_dono(id_usuario));

DROP POLICY IF EXISTS enderecos_self_select ON public.enderecos;
CREATE POLICY enderecos_self_select
  ON public.enderecos
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.usuario_enderecos ue
      WHERE ue.id_endereco = enderecos.id_endereco
        AND public.usuario_e_dono(ue.id_usuario)
    )
  );

DROP POLICY IF EXISTS usuarios_pf_self_manage ON public.usuarios_pf;
CREATE POLICY usuarios_pf_self_manage
  ON public.usuarios_pf
  FOR ALL
  TO authenticated
  USING (public.usuario_e_dono(id_usuario))
  WITH CHECK (public.usuario_e_dono(id_usuario));

DROP POLICY IF EXISTS usuarios_pj_self_manage ON public.usuarios_pj;
CREATE POLICY usuarios_pj_self_manage
  ON public.usuarios_pj
  FOR ALL
  TO authenticated
  USING (public.usuario_e_dono(id_usuario))
  WITH CHECK (public.usuario_e_dono(id_usuario));

DROP POLICY IF EXISTS fotos_usuario_self_manage ON public.fotos_usuario;
CREATE POLICY fotos_usuario_self_manage
  ON public.fotos_usuario
  FOR ALL
  TO authenticated
  USING (public.usuario_e_dono(id_usuario))
  WITH CHECK (public.usuario_e_dono(id_usuario));

DROP POLICY IF EXISTS favoritos_self_manage ON public.favoritos;
CREATE POLICY favoritos_self_manage
  ON public.favoritos
  FOR ALL
  TO authenticated
  USING (public.usuario_e_dono(id_usuario))
  WITH CHECK (public.usuario_e_dono(id_usuario));

DROP POLICY IF EXISTS registros_contato_self_select ON public.registros_contato;
CREATE POLICY registros_contato_self_select
  ON public.registros_contato
  FOR SELECT
  TO authenticated
  USING (
    id_usuario_interessado IS NOT NULL
    AND public.usuario_e_dono(id_usuario_interessado)
  );

DROP POLICY IF EXISTS registros_contato_self_insert ON public.registros_contato;
CREATE POLICY registros_contato_self_insert
  ON public.registros_contato
  FOR INSERT
  TO authenticated
  WITH CHECK (
    id_usuario_interessado IS NULL
    OR public.usuario_e_dono(id_usuario_interessado)
  );

-- ============================================================
-- Fotos dos animais (Supabase Storage)
-- ============================================================
-- O bucket é público para leitura (as URLs aparecem nos anúncios). O envio e
-- a remoção ficam restritos ao dono: o primeiro diretório do caminho é o UUID
-- do usuário no Supabase Auth, enviado por src/services/petsService.js.
-- O bloco só executa em projetos Supabase (a validação local usa PGlite, que
-- não possui o schema storage).
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.schemata WHERE schema_name = 'storage'
  ) THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('pets', 'pets', TRUE)
    ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

    EXECUTE 'DROP POLICY IF EXISTS pets_storage_public_read ON storage.objects';
    EXECUTE $policy$
      CREATE POLICY pets_storage_public_read
        ON storage.objects
        FOR SELECT
        USING (bucket_id = 'pets')
    $policy$;

    EXECUTE 'DROP POLICY IF EXISTS pets_storage_owner_insert ON storage.objects';
    EXECUTE $policy$
      CREATE POLICY pets_storage_owner_insert
        ON storage.objects
        FOR INSERT
        TO authenticated
        WITH CHECK (
          bucket_id = 'pets'
          AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
        )
    $policy$;

    EXECUTE 'DROP POLICY IF EXISTS pets_storage_owner_update ON storage.objects';
    EXECUTE $policy$
      CREATE POLICY pets_storage_owner_update
        ON storage.objects
        FOR UPDATE
        TO authenticated
        USING (
          bucket_id = 'pets'
          AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
        )
        WITH CHECK (
          bucket_id = 'pets'
          AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
        )
    $policy$;

    EXECUTE 'DROP POLICY IF EXISTS pets_storage_owner_delete ON storage.objects';
    EXECUTE $policy$
      CREATE POLICY pets_storage_owner_delete
        ON storage.objects
        FOR DELETE
        TO authenticated
        USING (
          bucket_id = 'pets'
          AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
        )
    $policy$;

    INSERT INTO storage.buckets (id, name, public)
    VALUES ('avatars', 'avatars', TRUE)
    ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

    EXECUTE 'DROP POLICY IF EXISTS avatars_public_read ON storage.objects';
    EXECUTE $policy$
        CREATE POLICY avatars_public_read
          ON storage.objects
          FOR SELECT
          USING (bucket_id = 'avatars')
    $policy$;

    EXECUTE 'DROP POLICY IF EXISTS avatars_owner_insert ON storage.objects';
    EXECUTE $policy$
        CREATE POLICY avatars_owner_insert
          ON storage.objects
          FOR INSERT
          TO authenticated
          WITH CHECK (
            bucket_id = 'avatars'
            AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
          )
    $policy$;

    EXECUTE 'DROP POLICY IF EXISTS avatars_owner_update ON storage.objects';
    EXECUTE $policy$
        CREATE POLICY avatars_owner_update
          ON storage.objects
          FOR UPDATE
          TO authenticated
          USING (
            bucket_id = 'avatars'
            AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
          )
          WITH CHECK (
            bucket_id = 'avatars'
            AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
          )
    $policy$;

    EXECUTE 'DROP POLICY IF EXISTS avatars_owner_delete ON storage.objects';
    EXECUTE $policy$
        CREATE POLICY avatars_owner_delete
          ON storage.objects
          FOR DELETE
          TO authenticated
          USING (
            bucket_id = 'avatars'
            AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
          )
    $policy$;
  END IF;
END
$$;

-- ============================================================
-- Contas que já existiam no Auth antes deste script
-- ============================================================
-- O trigger on_auth_user_created só vale para cadastros novos. Se você já
-- tinha usuários em auth.users, rode o UPDATE abaixo UMA vez para vinculá-los
-- pelo e-mail. Ele não sobrescreve vínculos existentes.
--
-- UPDATE public.usuarios u
-- SET auth_user_id = a.id
-- FROM auth.users a
-- WHERE u.email = a.email
--   AND u.auth_user_id IS NULL
--   AND NOT EXISTS (
--     SELECT 1 FROM public.usuarios u2 WHERE u2.auth_user_id = a.id
--   );

-- ============================================================
-- Painel administrativo
-- ============================================================
-- Para habilitar o painel /admin, execute também o arquivo
-- supabase/admin_panel.sql. Ele adiciona o papel `admin`, a verificação
-- de ONGs/protetores, a moderação de anúncios e as políticas de RLS
-- exclusivas para administradores.
