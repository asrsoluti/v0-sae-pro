-- Criar tabela de perfis de usuários
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('operator', 'manager', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de setores
CREATE TABLE IF NOT EXISTS public.sectors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de linhas de produção
CREATE TABLE IF NOT EXISTS public.production_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sector_id UUID REFERENCES public.sectors(id) ON DELETE SET NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de produtos
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sku TEXT UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de SAEs (Ações de Engenharia)
CREATE TABLE IF NOT EXISTS public.saes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  relato_tecnico TEXT NOT NULL,
  ordem_producao TEXT,
  linha_producao_id UUID REFERENCES public.production_lines(id) ON DELETE SET NULL,
  produto_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  setor_id UUID REFERENCES public.sectors(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'em_tratativa', 'concluido')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de mídias (fotos/vídeos)
CREATE TABLE IF NOT EXISTS public.sae_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sae_id UUID NOT NULL REFERENCES public.saes(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de comentários
CREATE TABLE IF NOT EXISTS public.sae_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sae_id UUID NOT NULL REFERENCES public.saes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar tabela de histórico de status
CREATE TABLE IF NOT EXISTS public.sae_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sae_id UUID NOT NULL REFERENCES public.saes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_saes_operator_id ON public.saes(operator_id);
CREATE INDEX IF NOT EXISTS idx_saes_status ON public.saes(status);
CREATE INDEX IF NOT EXISTS idx_saes_created_at ON public.saes(created_at);
CREATE INDEX IF NOT EXISTS idx_sae_media_sae_id ON public.sae_media(sae_id);
CREATE INDEX IF NOT EXISTS idx_sae_comments_sae_id ON public.sae_comments(sae_id);
CREATE INDEX IF NOT EXISTS idx_sae_status_history_sae_id ON public.sae_status_history(sae_id);
