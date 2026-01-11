-- Alterar campos de UUID para TEXT para permitir entrada livre de texto
-- Isso permite que operadores insiram valores sem precisar cadastrar primeiro

ALTER TABLE public.saes 
  DROP CONSTRAINT IF EXISTS saes_linha_producao_id_fkey,
  DROP CONSTRAINT IF EXISTS saes_produto_id_fkey,
  DROP CONSTRAINT IF EXISTS saes_setor_id_fkey;

-- Renomear colunas para refletir que agora são texto livre
ALTER TABLE public.saes 
  RENAME COLUMN linha_producao_id TO linha_producao;

ALTER TABLE public.saes 
  RENAME COLUMN produto_id TO produto;

ALTER TABLE public.saes 
  RENAME COLUMN setor_id TO setor;

-- Converter tipo de UUID para TEXT
ALTER TABLE public.saes 
  ALTER COLUMN linha_producao TYPE TEXT USING linha_producao::TEXT;

ALTER TABLE public.saes 
  ALTER COLUMN produto TYPE TEXT USING produto::TEXT;

ALTER TABLE public.saes 
  ALTER COLUMN setor TYPE TEXT USING setor::TEXT;

-- Remover índices antigos se existirem
DROP INDEX IF EXISTS idx_saes_linha_producao_id;
DROP INDEX IF EXISTS idx_saes_produto_id;
DROP INDEX IF EXISTS idx_saes_setor_id;

-- Criar novos índices para busca de texto
CREATE INDEX IF NOT EXISTS idx_saes_linha_producao ON public.saes(linha_producao);
CREATE INDEX IF NOT EXISTS idx_saes_produto ON public.saes(produto);
CREATE INDEX IF NOT EXISTS idx_saes_setor ON public.saes(setor);
