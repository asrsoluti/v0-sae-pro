-- Habilitar Row Level Security em todas as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sae_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sae_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sae_status_history ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Usuários podem ver todos os perfis" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Usuários podem atualizar seu próprio perfil" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Políticas para sectors (apenas gestores e admins podem gerenciar)
CREATE POLICY "Todos podem ver setores" ON public.sectors FOR SELECT USING (true);
CREATE POLICY "Apenas gestores podem criar setores" ON public.sectors FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);
CREATE POLICY "Apenas gestores podem atualizar setores" ON public.sectors FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);
CREATE POLICY "Apenas gestores podem deletar setores" ON public.sectors FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);

-- Políticas para production_lines
CREATE POLICY "Todos podem ver linhas" ON public.production_lines FOR SELECT USING (true);
CREATE POLICY "Apenas gestores podem criar linhas" ON public.production_lines FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);
CREATE POLICY "Apenas gestores podem atualizar linhas" ON public.production_lines FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);
CREATE POLICY "Apenas gestores podem deletar linhas" ON public.production_lines FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);

-- Políticas para products
CREATE POLICY "Todos podem ver produtos" ON public.products FOR SELECT USING (true);
CREATE POLICY "Apenas gestores podem criar produtos" ON public.products FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);
CREATE POLICY "Apenas gestores podem atualizar produtos" ON public.products FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);
CREATE POLICY "Apenas gestores podem deletar produtos" ON public.products FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);

-- Políticas para SAEs
CREATE POLICY "Todos podem ver SAEs" ON public.saes FOR SELECT USING (true);
CREATE POLICY "Operadores podem criar suas próprias SAEs" ON public.saes FOR INSERT WITH CHECK (auth.uid() = operator_id);
CREATE POLICY "Operadores podem atualizar suas próprias SAEs" ON public.saes FOR UPDATE USING (auth.uid() = operator_id);
CREATE POLICY "Gestores podem atualizar todas as SAEs" ON public.saes FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
);

-- Políticas para sae_media
CREATE POLICY "Todos podem ver mídias de SAEs" ON public.sae_media FOR SELECT USING (true);
CREATE POLICY "Operadores podem adicionar mídias às suas SAEs" ON public.sae_media FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.saes WHERE id = sae_id AND operator_id = auth.uid())
);
CREATE POLICY "Operadores podem deletar mídias de suas SAEs" ON public.sae_media FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.saes WHERE id = sae_id AND operator_id = auth.uid())
);

-- Políticas para sae_comments
CREATE POLICY "Todos podem ver comentários" ON public.sae_comments FOR SELECT USING (true);
CREATE POLICY "Usuários autenticados podem criar comentários" ON public.sae_comments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Políticas para sae_status_history
CREATE POLICY "Todos podem ver histórico de status" ON public.sae_status_history FOR SELECT USING (true);
CREATE POLICY "Sistema pode criar histórico" ON public.sae_status_history FOR INSERT WITH CHECK (auth.uid() = user_id);
