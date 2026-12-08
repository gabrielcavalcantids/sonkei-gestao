-- ============================================================================
-- SONKEI Gestão — Seed Inicial (somente Tabela de Medidas e Configuração base)
-- Custos e preços comerciais iniciam zerados: preencher na Ficha Técnica.
-- ============================================================================

insert into tabela_medidas (categoria, tamanho, medida_final_m) values
  ('Adulto', 'A0', 2.55),
  ('Adulto', 'A1', 2.60),
  ('Adulto', 'A2', 2.80),
  ('Adulto', 'A3', 3.00),
  ('Adulto', 'A4', 3.20),
  ('Adulto', 'A5', 3.40),
  ('Infantil', 'M0', 1.90),
  ('Infantil', 'M1', 2.00),
  ('Infantil', 'M2', 2.20),
  ('Infantil', 'M3', 2.40),
  ('Infantil', 'M4', 2.50)
on conflict (tamanho) do nothing;

insert into configuracoes_producao (
  margem_corte_tecido_cm,
  margem_corte_eva_cm,
  largura_tira_tecido_cm,
  grauzeira_final_cm,
  grauzeira_corte_largura_cm,
  grauzeira_corte_comprimento_cm,
  usando_valores_exemplo
) values (15, 6, 12, 14, 12, 18, false);
