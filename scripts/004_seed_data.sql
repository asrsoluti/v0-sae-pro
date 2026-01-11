-- Inserir setores padrão
INSERT INTO public.sectors (name, description) VALUES
  ('Montagem', 'Setor de montagem de produtos'),
  ('Qualidade', 'Controle de qualidade'),
  ('Engenharia', 'Engenharia de processos'),
  ('Produção', 'Linha de produção')
ON CONFLICT (name) DO NOTHING;

-- Inserir linhas de produção padrão
INSERT INTO public.production_lines (name, sector_id, description)
SELECT 
  'Linha 1',
  (SELECT id FROM public.sectors WHERE name = 'Montagem' LIMIT 1),
  'Linha de montagem principal'
WHERE NOT EXISTS (SELECT 1 FROM public.production_lines WHERE name = 'Linha 1');

INSERT INTO public.production_lines (name, sector_id, description)
SELECT 
  'Linha 2',
  (SELECT id FROM public.sectors WHERE name = 'Montagem' LIMIT 1),
  'Linha de montagem secundária'
WHERE NOT EXISTS (SELECT 1 FROM public.production_lines WHERE name = 'Linha 2');

INSERT INTO public.production_lines (name, sector_id, description)
SELECT 
  'Posto de Teste',
  (SELECT id FROM public.sectors WHERE name = 'Qualidade' LIMIT 1),
  'Posto de testes de qualidade'
WHERE NOT EXISTS (SELECT 1 FROM public.production_lines WHERE name = 'Posto de Teste');

-- Inserir produtos padrão
INSERT INTO public.products (name, sku, description) VALUES
  ('Motor X500', 'MTR-X500', 'Motor industrial série X500'),
  ('Motor Y200', 'MTR-Y200', 'Motor industrial série Y200'),
  ('Redutor Z100', 'RED-Z100', 'Redutor de velocidade Z100')
ON CONFLICT (sku) DO NOTHING;
