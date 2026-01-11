-- Adicionar níveis Supervisor e Administrador
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('operador', 'supervisor', 'gestor', 'administrador'));

-- Atualizar roles existentes se necessário
UPDATE public.profiles SET role = 'operador' WHERE role = 'operator';
UPDATE public.profiles SET role = 'gestor' WHERE role = 'manager';
UPDATE public.profiles SET role = 'administrador' WHERE role = 'admin';

-- Adicionar campo last_login
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_last_login ON public.profiles(last_login);
