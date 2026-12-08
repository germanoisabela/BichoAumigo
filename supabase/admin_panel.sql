-- ============================================================
-- BichoAumigo — Painel Administrativo
-- Execute este arquivo DEPOIS de supabase/setup.sql.
-- O script é idempotente: pode ser executado novamente para
-- atualizar funções, políticas e grants sem apagar dados.
-- ============================================================

BEGIN;

-- ============================================================
-- 1. Papel de administrador
-- ============================================================
-- A coluna `role` é a fonte de verdade do painel. A coluna antiga
-- `perfil_acesso` continua existindo para compatibilidade e é mantida
-- sincronizada pelo trigger abaixo.

ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'usuario';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'usuarios_role_check'
      AND conrelid = 'public.usuarios'::regclass
  ) THEN
    ALTER TABLE public.usuarios
      ADD CONSTRAINT usuarios_role_check
      CHECK (role IN ('usuario', 'admin'));
  END IF;
END
$$;

-- Promove quem já estava marcado como ADMIN em perfil_acesso.
UPDATE public.usuarios
   SET role = 'admin'
 WHERE perfil_acesso = 'ADMIN'
   AND role <> 'admin';

CREATE OR REPLACE FUNCTION public.sync_usuario_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.role = 'admin' THEN
      NEW.perfil_acesso := 'ADMIN';
    ELSIF NEW.perfil_acesso = 'ADMIN' THEN
      NEW.role := 'admin';
    ELSE
      NEW.role := COALESCE(NEW.role, 'usuario');
      NEW.perfil_acesso := COALESCE(NEW.perfil_acesso, 'USUARIO');
    END IF;
  ELSE
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      NEW.perfil_acesso := CASE WHEN NEW.role = 'admin' THEN 'ADMIN' ELSE 'USUARIO' END;
    ELSIF NEW.perfil_acesso IS DISTINCT FROM OLD.perfil_acesso THEN
      NEW.role := CASE WHEN NEW.perfil_acesso = 'ADMIN' THEN 'admin' ELSE 'usuario' END;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_usuario_role_trigger ON public.usuarios;
CREATE TRIGGER sync_usuario_role_trigger
  BEFORE INSERT OR UPDATE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION public.sync_usuario_role();

-- ============================================================
-- 2. Verificação de ONGs/protetores
-- ============================================================
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS status_verificacao VARCHAR(20) NOT NULL DEFAULT 'pendente';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'usuarios_status_verificacao_check'
      AND conrelid = 'public.usuarios'::regclass
  ) THEN
    ALTER TABLE public.usuarios
      ADD CONSTRAINT usuarios_status_verificacao_check
      CHECK (status_verificacao IN ('pendente', 'verificado', 'suspenso'));
  END IF;
END
$$;

ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS verificado_em TIMESTAMPTZ;
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS verificado_por BIGINT;
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS motivo_verificacao TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'usuarios_verificado_por_fkey'
      AND conrelid = 'public.usuarios'::regclass
  ) THEN
    ALTER TABLE public.usuarios
      ADD CONSTRAINT usuarios_verificado_por_fkey
      FOREIGN KEY (verificado_por) REFERENCES public.usuarios(id_usuario)
      ON DELETE SET NULL;
  END IF;
END
$$;

-- ============================================================
-- 3. Moderação de anúncios
-- ============================================================
ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS oculto BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS ocultado_em TIMESTAMPTZ;
ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS ocultado_por BIGINT;
ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS motivo_ocultacao TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'pets_ocultado_por_fkey'
      AND conrelid = 'public.pets'::regclass
  ) THEN
    ALTER TABLE public.pets
      ADD CONSTRAINT pets_ocultado_por_fkey
      FOREIGN KEY (ocultado_por) REFERENCES public.usuarios(id_usuario)
      ON DELETE SET NULL;
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_usuarios_role
  ON public.usuarios(role);
CREATE INDEX IF NOT EXISTS idx_usuarios_status_verificacao
  ON public.usuarios(status_verificacao);
CREATE INDEX IF NOT EXISTS idx_pets_oculto
  ON public.pets(oculto);

-- ============================================================
-- 4. Funções auxiliares de segurança
-- ============================================================
-- Retorna TRUE apenas para uma sessão autenticada cujo usuário está
-- ativo e tem role = 'admin'. É usada nas políticas de RLS.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.usuarios u
    WHERE u.auth_user_id = (SELECT auth.uid())
      AND u.role = 'admin'
      AND u.ativo = TRUE
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.current_usuario_id()
RETURNS BIGINT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT u.id_usuario
  FROM public.usuarios u
  WHERE u.auth_user_id = (SELECT auth.uid())
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_usuario_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_usuario_id() TO authenticated;

-- ============================================================
-- 5. Ações administrativas (SECURITY DEFINER + checagem de admin)
-- ============================================================
CREATE OR REPLACE FUNCTION public.admin_set_verification(
  p_id_usuario BIGINT,
  p_status TEXT,
  p_motivo TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id BIGINT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem alterar a verificação.'
      USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('pendente', 'verificado', 'suspenso') THEN
    RAISE EXCEPTION 'Status de verificação inválido.'
      USING ERRCODE = '22023';
  END IF;

  v_admin_id := public.current_usuario_id();

  UPDATE public.usuarios
     SET status_verificacao = p_status,
         verificado_em = CASE WHEN p_status = 'verificado' THEN CURRENT_TIMESTAMP ELSE NULL END,
         verificado_por = CASE WHEN p_status = 'verificado' THEN v_admin_id ELSE NULL END,
         motivo_verificacao = CASE
           WHEN p_status = 'suspenso' THEN NULLIF(BTRIM(COALESCE(p_motivo, '')), '')
           ELSE NULL
         END
   WHERE id_usuario = p_id_usuario;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Usuário não encontrado.'
      USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_verification(BIGINT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_verification(BIGINT, TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_user_role(
  p_id_usuario BIGINT,
  p_role TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id BIGINT;
  v_target_role TEXT;
  v_active_admins INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem alterar papéis.'
      USING ERRCODE = '42501';
  END IF;

  IF p_role NOT IN ('usuario', 'admin') THEN
    RAISE EXCEPTION 'Papel inválido.'
      USING ERRCODE = '22023';
  END IF;

  v_admin_id := public.current_usuario_id();

  SELECT u.role
    INTO v_target_role
    FROM public.usuarios u
   WHERE u.id_usuario = p_id_usuario
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Usuário não encontrado.'
      USING ERRCODE = 'P0002';
  END IF;

  IF p_id_usuario = v_admin_id AND p_role <> 'admin' THEN
    RAISE EXCEPTION 'Você não pode remover o seu próprio acesso de administrador.'
      USING ERRCODE = '42501';
  END IF;

  IF v_target_role = 'admin' AND p_role <> 'admin' THEN
    SELECT COUNT(*)
      INTO v_active_admins
      FROM public.usuarios u
     WHERE u.role = 'admin'
       AND u.ativo = TRUE;

    IF v_active_admins <= 1 THEN
      RAISE EXCEPTION 'Não é possível remover o último administrador ativo.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  UPDATE public.usuarios
     SET role = p_role
   WHERE id_usuario = p_id_usuario;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_role(BIGINT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(BIGINT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_user_active(
  p_id_usuario BIGINT,
  p_ativo BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id BIGINT;
  v_target_role TEXT;
  v_active_admins INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem alterar o status de contas.'
      USING ERRCODE = '42501';
  END IF;

  v_admin_id := public.current_usuario_id();

  SELECT u.role
    INTO v_target_role
    FROM public.usuarios u
   WHERE u.id_usuario = p_id_usuario
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Usuário não encontrado.'
      USING ERRCODE = 'P0002';
  END IF;

  IF p_id_usuario = v_admin_id AND p_ativo = FALSE THEN
    RAISE EXCEPTION 'Você não pode desativar a sua própria conta.'
      USING ERRCODE = '42501';
  END IF;

  IF v_target_role = 'admin' AND p_ativo = FALSE THEN
    SELECT COUNT(*)
      INTO v_active_admins
      FROM public.usuarios u
     WHERE u.role = 'admin'
       AND u.ativo = TRUE;

    IF v_active_admins <= 1 THEN
      RAISE EXCEPTION 'Não é possível desativar o último administrador ativo.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  UPDATE public.usuarios
     SET ativo = p_ativo
   WHERE id_usuario = p_id_usuario;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_active(BIGINT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_active(BIGINT, BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_pet_hidden(
  p_id_pet BIGINT,
  p_oculto BOOLEAN,
  p_motivo TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id BIGINT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem moderar anúncios.'
      USING ERRCODE = '42501';
  END IF;

  v_admin_id := public.current_usuario_id();

  UPDATE public.pets
     SET oculto = p_oculto,
         ocultado_em = CASE WHEN p_oculto THEN CURRENT_TIMESTAMP ELSE NULL END,
         ocultado_por = CASE WHEN p_oculto THEN v_admin_id ELSE NULL END,
         motivo_ocultacao = CASE
           WHEN p_oculto THEN NULLIF(BTRIM(COALESCE(p_motivo, '')), '')
           ELSE NULL
         END
   WHERE id_pet = p_id_pet;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Animal não encontrado.'
      USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_pet_hidden(BIGINT, BOOLEAN, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_pet_hidden(BIGINT, BOOLEAN, TEXT) TO authenticated;

-- ============================================================
-- 6. Grants necessários para as telas administrativas
-- ============================================================
GRANT SELECT ON
  public.usuarios,
  public.usuarios_pf,
  public.usuarios_pj,
  public.fotos_usuario,
  public.enderecos,
  public.usuario_enderecos,
  public.pets,
  public.fotos_pet,
  public.apadrinhamentos,
  public.registros_contato
TO authenticated;

GRANT INSERT, UPDATE, DELETE ON public.especies, public.racas TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE
  public.especies_id_especie_seq,
  public.racas_id_raca_seq
TO authenticated;

GRANT UPDATE ON public.apadrinhamentos TO authenticated;

-- ============================================================
-- 7. Políticas RLS
-- ============================================================
DROP POLICY IF EXISTS usuarios_admin_select ON public.usuarios;
CREATE POLICY usuarios_admin_select
  ON public.usuarios
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS usuarios_pf_admin_select ON public.usuarios_pf;
CREATE POLICY usuarios_pf_admin_select
  ON public.usuarios_pf
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS usuarios_pj_admin_select ON public.usuarios_pj;
CREATE POLICY usuarios_pj_admin_select
  ON public.usuarios_pj
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS fotos_usuario_admin_select ON public.fotos_usuario;
CREATE POLICY fotos_usuario_admin_select
  ON public.fotos_usuario
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS enderecos_admin_select ON public.enderecos;
CREATE POLICY enderecos_admin_select
  ON public.enderecos
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS usuario_enderecos_admin_select ON public.usuario_enderecos;
CREATE POLICY usuario_enderecos_admin_select
  ON public.usuario_enderecos
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS pets_admin_manage ON public.pets;
CREATE POLICY pets_admin_manage
  ON public.pets
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS fotos_pet_admin_manage ON public.fotos_pet;
CREATE POLICY fotos_pet_admin_manage
  ON public.fotos_pet
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS especies_admin_manage ON public.especies;
CREATE POLICY especies_admin_manage
  ON public.especies
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS racas_admin_manage ON public.racas;
CREATE POLICY racas_admin_manage
  ON public.racas
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS necessidades_pet_admin_manage ON public.necessidades_pet;
CREATE POLICY necessidades_pet_admin_manage
  ON public.necessidades_pet
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS apadrinhamentos_admin_select ON public.apadrinhamentos;
CREATE POLICY apadrinhamentos_admin_select
  ON public.apadrinhamentos
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS apadrinhamentos_admin_update ON public.apadrinhamentos;
CREATE POLICY apadrinhamentos_admin_update
  ON public.apadrinhamentos
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS registros_contato_admin_select ON public.registros_contato;
CREATE POLICY registros_contato_admin_select
  ON public.registros_contato
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ============================================================
-- 8. Views públicas com selo de verificação e anúncios ocultos
-- ============================================================
-- A view pets_publicos passa a esconder anúncios moderados. O painel
-- administrativo lê a tabela public.pets diretamente, então continua
-- enxergando os anúncios ocultos.

CREATE OR REPLACE VIEW public.pets_publicos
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
  ) AS responsavel_localizacao,
  u.status_verificacao AS responsavel_status_verificacao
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
) endereco ON TRUE
WHERE p.oculto = FALSE;

CREATE OR REPLACE VIEW public.responsaveis_publicos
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
  ) AS responsavel_localizacao,
  u.status_verificacao AS status_verificacao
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

REVOKE ALL ON public.pets_publicos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.pets_publicos TO anon, authenticated;

REVOKE ALL ON public.responsaveis_publicos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.responsaveis_publicos TO anon, authenticated;

COMMIT;

-- ============================================================
-- 9. Primeiro administrador
-- ============================================================
-- Depois de executar este script, promova a primeira conta. Troque o
-- e-mail abaixo pelo e-mail de login no Supabase Auth:
--
-- UPDATE public.usuarios
--    SET role = 'admin'
--  WHERE email = 'seu-email@exemplo.com';
--
-- Confira com:
-- SELECT id_usuario, email, role, perfil_acesso, ativo FROM public.usuarios WHERE role = 'admin';
