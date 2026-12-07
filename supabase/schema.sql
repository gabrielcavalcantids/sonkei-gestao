-- ============================================================================
-- SONKEI Gestão — Schema PostgreSQL / Supabase
-- Mini ERP para Confecção de Faixas de Jiu-Jitsu
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Configurações globais de produção e parâmetros editáveis
create table if not exists configuracoes_producao (
  id uuid primary key default gen_random_uuid(),
  margem_corte_tecido_cm numeric(6,2) not null default 15,
  margem_corte_eva_cm numeric(6,2) not null default 6,
  largura_tira_tecido_cm numeric(6,2) not null default 12,
  largura_tira_eva_cm numeric(6,2) not null default 4.5, -- Parâmetro pendente no PRD (editável)
  grauzeira_final_cm numeric(6,2) not null default 14,
  grauzeira_corte_largura_cm numeric(6,2) not null default 12,
  grauzeira_corte_comprimento_cm numeric(6,2) not null default 18,
  custo_mao_de_obra_por_faixa numeric(10,2) not null default 6.50,
  custo_linha_por_faixa numeric(10,2) not null default 0.80,
  custo_etiqueta_por_faixa numeric(10,2) not null default 0.60,
  custo_embalagem_por_faixa numeric(10,2) not null default 0.90,
  custo_grauzeira_por_faixa numeric(10,2) not null default 0.70,
  preco_venda_sugerido_padrao numeric(10,2) not null default 45.00,
  preco_venda_sugerido_especial numeric(10,2) not null default 65.00,
  usando_valores_exemplo boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 2. Tabela de Medidas das Faixas (referencias/tabela-medidas.jpg)
create table if not exists tabela_medidas (
  id uuid primary key default gen_random_uuid(),
  categoria text not null check (categoria in ('Adulto', 'Infantil')),
  tamanho text not null unique,
  medida_final_m numeric(5,2) not null
);

-- 3. Estoque de Matérias-Primas
create table if not exists materias_primas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null check (tipo in ('tecido', 'eva', 'grauzeira', 'insumo')),
  subtipo text check (subtipo in ('oxford', 'brim_pesado', 'eva_4mm', 'eva_3mm', 'outro')),
  cor text,
  largura_cm numeric(6,2),
  comprimento_rolo_m numeric(8,2),
  espessura_mm numeric(5,2),
  fornecedor text not null default '',
  custo_medio numeric(10,4) not null default 0,
  quantidade_disponivel numeric(12,3) not null default 0,
  quantidade_reservada numeric(12,3) not null default 0,
  estoque_minimo numeric(12,3) not null default 0,
  unidade text not null check (unidade in ('m', 'un', 'rolo')),
  valor_exemplo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Retalhos Aproveitáveis (evita baixa/cobrança duplicada)
create table if not exists retalhos (
  id uuid primary key default gen_random_uuid(),
  materia_prima_id uuid not null references materias_primas(id) on delete cascade,
  cor text,
  largura_cm numeric(6,2) not null,
  comprimento_m numeric(8,3) not null,
  status text not null default 'disponivel' check (status in ('disponivel', 'reservado', 'consumido')),
  origem_op text,
  created_at timestamptz not null default now()
);

-- 5. Clientes (Academias, Revendedores e Clientes Finais)
create table if not exists clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null check (tipo in ('academia', 'revendedor', 'cliente_final')),
  telefone text not null default '',
  email text,
  documento text,
  observacoes text,
  created_at timestamptz not null default now()
);

-- 6. Orçamentos e Itens
create table if not exists orcamentos (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  cliente_id uuid not null references clientes(id) on delete restrict,
  status text not null default 'rascunho' check (status in ('rascunho', 'enviado', 'aprovado', 'convertido', 'rejeitado')),
  validade_dias integer not null default 15,
  desconto numeric(10,2) not null default 0,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references orcamentos(id) on delete cascade,
  cor text not null,
  tamanho text not null,
  quantidade integer not null check (quantidade > 0),
  preco_unitario numeric(10,2) not null,
  custo_unitario_estimado numeric(10,2) not null default 0
);

-- 7. Ordens de Produção (PCP em Kanban)
create table if not exists ordens_producao (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  orcamento_id uuid references orcamentos(id) on delete set null,
  cliente_id uuid references clientes(id) on delete set null,
  cliente_nome text not null,
  status text not null default 'aguardando' check (status in ('aguardando', 'corte', 'costura', 'acabamento', 'concluido')),
  prioridade text not null default 'normal' check (prioridade in ('normal', 'alta', 'urgente')),
  data_entrega date,
  estoque_reservado boolean not null default false,
  estoque_baixado boolean not null default false,
  perdas_registradas text,
  observacoes text,
  created_at timestamptz not null default now(),
  concluido_em timestamptz
);

create table if not exists ordem_producao_itens (
  id uuid primary key default gen_random_uuid(),
  ordem_producao_id uuid not null references ordens_producao(id) on delete cascade,
  cor text not null,
  tamanho text not null,
  quantidade integer not null check (quantidade > 0),
  preco_unitario numeric(10,2) not null default 0,
  custo_unitario_estimado numeric(10,2) not null default 0
);

-- 8. Histórico de Movimentações de Estoque
create table if not exists movimentacoes_estoque (
  id uuid primary key default gen_random_uuid(),
  materia_prima_id uuid not null references materias_primas(id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'saida', 'reserva', 'liberacao_reserva', 'baixa_producao', 'perda')),
  quantidade numeric(12,3) not null,
  unidade text not null check (unidade in ('m', 'un', 'rolo')),
  custo_unitario numeric(10,4),
  referencia_op_id uuid references ordens_producao(id) on delete set null,
  observacao text,
  created_at timestamptz not null default now()
);

-- Índices úteis
create index if not exists idx_materias_primas_tipo on materias_primas(tipo);
create index if not exists idx_retalhos_status on retalhos(status);
create index if not exists idx_orcamentos_status on orcamentos(status);
create index if not exists idx_ops_status on ordens_producao(status);
create index if not exists idx_movimentacoes_mp on movimentacoes_estoque(materia_prima_id);

-- 9. Snapshot de estado sincronizado (usado pelo cliente web quando conectado ao Supabase)
create table if not exists sonkei_estado_app (
  id text primary key,
  estado jsonb not null,
  updated_at timestamptz not null default now()
);
