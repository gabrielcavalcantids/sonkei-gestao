-- ============================================================================
-- SONKEI Gestão — Seed Inicial (Tabela de Medidas + Dados de Demonstração)
-- Nota: Valores pendentes do PRD estão sinalizados com valor_exemplo = true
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
  largura_tira_eva_cm,
  grauzeira_final_cm,
  grauzeira_corte_largura_cm,
  grauzeira_corte_comprimento_cm,
  usando_valores_exemplo
) values (15, 6, 12, 4.5, 14, 12, 18, true);

insert into materias_primas (
  nome, tipo, subtipo, cor, largura_cm, comprimento_rolo_m, espessura_mm,
  fornecedor, custo_medio, quantidade_disponivel, quantidade_reservada,
  estoque_minimo, unidade, valor_exemplo
) values
  ('Tecido Oxford Branca', 'tecido', 'oxford', 'Branca', 150, 50, null, 'Têxtil Exemplo', 5.40, 42.0, 0, 15.0, 'm', false),
  ('Tecido Oxford Azul', 'tecido', 'oxford', 'Azul', 150, 50, null, 'Têxtil Exemplo', 5.40, 28.0, 0, 15.0, 'm', false),
  ('Tecido Oxford Roxa', 'tecido', 'oxford', 'Roxa', 150, 50, null, 'Têxtil Exemplo', 5.40, 12.0, 0, 15.0, 'm', false),
  ('Tecido Brim Pesado Marrom', 'tecido', 'brim_pesado', 'Marrom', 150, 50, null, 'Brim Nacional', 25.00, 18.0, 0, 10.0, 'm', false),
  ('Tecido Brim Pesado Preta', 'tecido', 'brim_pesado', 'Preta', 150, 50, null, 'Brim Nacional', 25.00, 22.0, 0, 10.0, 'm', false),
  ('EVA 4mm (Rolo 1,50m x 10m)', 'eva', 'eva_4mm', null, 150, 10, 4, 'EVA Brasil', 18.00, 30.0, 0, 10.0, 'm', true),
  ('EVA 3mm (Rolo 1,50m x 10m)', 'eva', 'eva_3mm', null, 150, 10, 3, 'EVA Brasil', 15.50, 14.0, 0, 10.0, 'm', true);
