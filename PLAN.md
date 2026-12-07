# PLAN.md — Plano de Implementação do SONKEI Gestão

> **Projeto:** SONKEI Gestão (Mini ERP Web / PWA para Confecção de Faixas de Jiu-Jitsu)  
> **Idioma:** Português do Brasil (PT-BR) — interface, nomenclatura de domínio e documentação  
> **Referências analisadas:** `PROD.md`, `referencias/logo-sonkei.png` e `referencias/tabela-medidas.jpg`

---

## Diretrizes Arquiteturais e Regras Transversais

1. **Identidade Visual (baseada em `referencias/logo-sonkei.png`):**
   - **Primária (Dourado/Ocre):** `#B8923A`
   - **Secundária / Contraste (Preto/Grafite):** `#17212B` (ideal também como fundo para a logo, que possui elementos claros + kanji/texto dourado e bandeira do Brasil)
   - **Fundo da aplicação:** `#F4F6F8`
   - **Sucesso:** `#27966A` | **Alerta:** `#D99B35` | **Erro/Crítico:** `#C94242`
   - **UX Mobile-First + Desktop:** Sidebar fixa no desktop e navegação inferior/drawer no celular, botões grandes (mín. 44px de toque), tabelas responsivas com visualização em cards no mobile.

2. **Parâmetros Configuráveis vs. Valores de Demonstração:**
   - **Valores definidos pelo PRD / Tabela de Medidas:**
     - Medidas finais: Adulto (`A0: 2,55m`, `A1: 2,60m`, `A2: 2,80m`, `A3: 3,00m`, `A4: 3,20m`, `A5: 3,40m`) e Infantil (`M0: 1,90m`, `M1: 2,00m`, `M2: 2,20m`, `M3: 2,40m`, `M4: 2,50m`).
     - Margem de corte do tecido: `+15 cm` (configurável).
     - Margem de corte do E.V.A.: `+6 cm` (configurável).
     - Largura da tira de tecido: `12 cm` (configurável).
     - Grauzeira: `14 cm` final, corte `12 x 18 cm` (configurável).
     - Tecido Oxford (cores padrão): `R$ 5,40/m` | Tecido Brim Pesado (Marrom e Preta): `R$ 25,00/m`.
     - Rolo padrão de EVA 4mm: `1,50 m largura x 10 m comprimento`.
   - **Parâmetros pendentes (100% editáveis na tela de Configurações / Estoque):**
     - Largura exata dos rolos de tecido (Oxford e Brim), preço dos rolos de EVA 4mm e 3mm, largura da tira de EVA, custo de mão de obra por faixa, custo de linha, etiqueta, embalagem, grauzeira e tabela de preços de venda.
     - Para demonstração inicial, o seed carregará valores de exemplo acompanhados de um selo visual **`[Valor de Exemplo — Editar em Configurações]`** até que o usuário os confirme/atualize.

3. **Estratégia de Persistência (Supabase + Modo Demonstração):**
   - Camada de repositório desacoplada (`src/lib/repositories/`) com suporte nativo ao **Supabase (PostgreSQL)** via `@supabase/supabase-js` quando `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` estiverem configurados.
   - Fallback automático para **armazenamento local (`localStorage` + seed inicial)** caso as credenciais do Supabase ainda não estejam preenchidas, exibindo um banner discreto indicando "Modo Demonstração Local".

---

## Fase 1: Setup do Projeto, PWA e Identidade Visual SONKEI

### Objetivos
Estabelecer a base técnica do projeto em Next.js com App Router, TypeScript, Tailwind CSS, shadcn/ui, suporte a PWA e o layout principal com a identidade visual da SONKEI.

### Entregas
1. **Inicialização do Projeto:**
   - Criar projeto Next.js (App Router) com TypeScript, Tailwind CSS e ESLint.
   - Configurar `vitest` (para testes unitários da Fase 2 em diante).
   - Instalar e configurar `shadcn/ui` (componentes base: `Button`, `Card`, `Input`, `Select`, `Table`, `Badge`, `Dialog`, `Sheet`, `Tabs`, `Tooltip`, `Separator`, `Sonner/Toast`).
   - Instalar `lucide-react` para ícones.
2. **Identidade Visual & Tema:**
   - Copiar `referencias/logo-sonkei.png` para `public/images/logo-sonkei.png`.
   - Configurar tokens CSS no `globals.css` e Tailwind com a paleta SONKEI (`#B8923A`, `#17212B`, `#F4F6F8`, `#27966A`, `#D99B35`).
   - Criar layout shell (`AppShell`) responsivo:
     - Sidebar grafite (`#17212B`) no desktop com logo SONKEI em destaque e links: **Início (Dashboard)**, **Estoque**, **Simulador**, **Orçamentos**, **Produção (PCP)**, **Clientes** e **Configurações**.
     - Barra superior mobile + navegação inferior fixa para uso prático no chão de fábrica/celular.
3. **Configuração PWA:**
   - Criar `public/manifest.json` (nome: *SONKEI Gestão*, cores `#17212B` e `#B8923A`, `display: standalone`, ícones gerados a partir da marca).
   - Configurar metadados Apple/Android no `layout.tsx` (`themeColor`, `appleWebApp`, viewport) e service worker básico para instalação em Android/iOS.
4. **Tela de Configurações (Esqueleto + Parâmetros):**
   - Criar página `/configuracoes` para edição de parâmetros globais (margens de corte, larguras de tira, custos de insumos pendentes e tabela de preços de venda), com aviso claro de valores de exemplo.

### Critério de Conclusão da Fase 1
- Aplicação rodando sem erros (`npm run dev` e `npm run build`), navegável entre todas as rotas base em desktop e mobile, com identidade visual SONKEI aplicada e manifest PWA válido.

---

## Fase 2: Banco de Dados (Supabase/PostgreSQL) e Motor de Cálculo de Aproveitamento

### Objetivos
Modelar todo o banco de dados relacional em SQL pronto para o Supabase e implementar o motor de cálculo puro (TypeScript) para aproveitamento de tecido, EVA, grauzeira, retalhos e formação de custos, com cobertura de testes unitários.

### Entregas
1. **Schema SQL (`supabase/schema.sql` e `supabase/seed.sql`):**
   - `configuracoes_producao`: margens de corte (tecido/EVA), larguras de tira, dimensões de grauzeira, custos unitários de insumos configuráveis (mão de obra, linha, etiqueta, embalagem) e flag `is_valor_exemplo`.
   - `tabela_medidas`: categorias (`Adulto`, `Infantil`), tamanhos (`A0`..`A5`, `M0`..`M4`), medida final em metros.
   - `materias_primas`: tipo (`tecido`, `eva`, `grauzeira`, `insumo`), nome, cor, largura_cm, comprimento_rolo_m, espessura_mm, fornecedor, custo_medio, quantidade_disponivel, quantidade_reservada, estoque_minimo, unidade (`m`, `un`, `rolo`).
   - `retalhos`: vínculo com `materia_prima_id`, comprimento_m, largura_cm, status (`disponivel`, `reservado`, `consumido`), origem (OP).
   - `movimentacoes_estoque`: tipo (`entrada`, `saida`, `reserva`, `liberacao_reserva`, `baixa_producao`, `perda`), quantidade, custo_unitario, referencia_op_id, observacao, created_at.
   - `clientes`: nome, tipo (`academia`, `revendedor`, `cliente_final`), telefone/whatsapp, email, documento, observacoes.
   - `orcamentos` e `orcamento_itens`: cliente_id, numero, status (`rascunho`, `enviado`, `aprovado`, `rejeitado`, `convertido`), validade, desconto, valor_total, custo_estimado, observacoes.
   - `ordens_producao` e `ordem_producao_itens`: numero, orcamento_id (opcional), cliente_id, status_kanban (`aguardando`, `corte`, `costura`, `acabamento`, `concluido`), prioridade, data_entrega, perdas_registradas, observacoes.
   - Índices, triggers de `updated_at` e políticas RLS básicas comentadas para ativação no Supabase.
2. **Motor de Cálculo (`src/lib/calculo/motor-producao.ts`):**
   - **Regra automática de material por cor:**
     - `Marrom` / `Preta` → Tecido **Brim Pesado** + **EVA 3 mm**.
     - Demais cores (`Branca`, `Azul`, `Roxa`, `Cinza`, `Amarela`, `Laranja`, `Verde`, etc.) → Tecido **Oxford** + **EVA 4 mm**.
   - **Cálculo de cortes:**
     - `corteTecidoM = medidaFinalM + (margemTecidoCm / 100)`
     - `corteEvaM = medidaFinalM + (margemEvaCm / 100)`
     - Grauzeira: `12 x 18 cm` (configurável).
   - **Aproveitamento na largura do rolo:**
     - `tirasPorLargura = Math.floor(larguraRoloCm / larguraTiraCm)`
     - `percentualAproveitamento = ((tirasPorLargura * larguraTiraCm) / larguraRoloCm) * 100`
     - Consumo linear proporcional de rolo para um lote de $N$ faixas + cálculo de sobra lateral e retalhos aproveitáveis (evitando baixa/cobrança duplicada quando há retalho disponível).
   - **Cálculo financeiro do lote:**
     - Custo proporcional de tecido, EVA, grauzeira, linha, etiqueta, embalagem e mão de obra.
     - Custo unitário, custo total do lote, preço de venda (sugerido ou informado), lucro líquido (R$) e margem (%).
3. **Testes Unitários (`src/lib/calculo/__tests__/motor-producao.test.ts`):**
   - Validar todos os 11 tamanhos (`A0`–`A5`, `M0`–`M4`) contra a `tabela-medidas.jpg`.
   - Validar exemplo do PRD: rolo 150 cm / tira 12 cm = 12 tiras/largura e 96% de aproveitamento.
   - Validar seleção automática Oxford+EVA 4mm vs. Brim+EVA 3mm.
   - Validar abatimento de retalhos aproveitáveis e cálculo de lucro/margem.

### Critério de Conclusão da Fase 2
- `schema.sql` e `seed.sql` validados e prontos para execução no Supabase; 100% dos testes unitários do motor de cálculo passando via `npm test`.

---

## Fase 3: Módulos de Estoque e Simulador de Produção/Custos

### Objetivos
Entregar o controle completo de estoque de matéria-prima (incluindo retalhos e movimentações) e o simulador interativo de produção e custos.

### Entregas
1. **Módulo de Estoque (`/estoque`):**
   - Listagem com filtros por tipo (`Tecido`, `EVA`, `Grauzeira`, `Insumos`), cor e status de alerta (abaixo do estoque mínimo).
   - Indicadores visuais claros de: **Disponível**, **Reservado (em OPs)** e **Estoque Mínimo**.
   - Cadastro e edição de matérias-primas (rolos, metragem, largura, espessura, fornecedor, custo médio, estoque mínimo).
   - Registro rápido de **Entrada de Estoque** (compra de novos rolos com recálculo de custo médio) e **Ajuste/Saída Manual**.
   - Aba dedicada a **Retalhos Aproveitáveis** (cadastro, consulta e vínculo com o estoque).
   - Aba de **Histórico de Movimentações** com filtros por período e tipo.
2. **Simulador / Calculadora de Produção (`/simulador`):**
   - Formulário rápido: escolha de **Cor**, **Tamanho** (Adulto/Infantil), **Quantidade**, **Preço de Venda** (unitário ou margem desejada) e opção de considerar retalhos disponíveis.
   - Exibição instantânea em cards:
     - Materiais selecionados automaticamente (ex.: Oxford + EVA 4mm ou Brim + EVA 3mm) com alerta caso o estoque atual seja insuficiente.
     - Aproveitamento do rolo (tiras/largura e % de aproveitamento) e metragem linear necessária.
     - Detalhamento de custos (tecido, EVA, grauzeira, insumos, mão de obra) — sinalizando itens que ainda usam valor de exemplo.
     - Resumo financeiro: **Custo Unitário**, **Custo Total**, **Receita Total**, **Lucro Líquido** e **Margem (%)**.
   - Ação rápida: *"Usar esta simulação em um Novo Orçamento"*.

### Critério de Conclusão da Fase 3
- Usuário consegue cadastrar rolos/insumos, registrar entradas, visualizar retalhos/movimentações e simular lotes completos com feedback instantâneo de custo, lucro e disponibilidade de estoque.

---

## Fase 4: Módulo de Clientes, Orçamentos (PDF + WhatsApp) e Conversão em OP

### Objetivos
Implementar o fluxo comercial completo: cadastro de clientes, montagem de orçamentos multi-itens, exportação em PDF com a identidade da SONKEI, envio por WhatsApp e conversão direta em Ordem de Produção.

### Entregas
1. **Cadastro de Clientes (`/clientes`):**
   - CRUD de **Academias**, **Revendedores** e **Clientes Finais** (nome, contato/WhatsApp, e-mail, observações).
   - Histórico rápido de orçamentos e pedidos do cliente.
2. **Módulo de Orçamentos (`/orcamentos`):**
   - Listagem com status (`Rascunho`, `Enviado`, `Aprovado`, `Convertido em OP`, `Rejeitado`) e busca por cliente/número.
   - Montagem de orçamento com **múltiplos itens** (combinações de cor, tamanho e quantidade), calculando automaticamente custo estimado, preço de venda, descontos e margem total do pedido.
3. **Exportação em PDF Profissional:**
   - Geração de PDF client-side (`jspdf` + `jspdf-autotable` ou `@react-pdf/renderer`) contendo:
     - Cabeçalho com a **logo SONKEI** (`logo-sonkei.png`) sobre barra grafite `#17212B` e detalhes em dourado `#B8923A`.
     - Dados do cliente, número do orçamento, validade, tabela detalhada de itens (cor, tamanho, qtd, valor unitário, subtotal), total geral e observações/condições.
4. **Compartilhamento via WhatsApp:**
   - Botão **"Enviar no WhatsApp"** que monta mensagem formatada em PT-BR com resumo dos itens, valor total e validade, abrindo `https://wa.me/<telefone>?text=<mensagem>` (compatível com celular e WhatsApp Web).
5. **Conversão em Ordem de Produção:**
   - Botão **"Aprovar e Gerar Ordem de Produção"**: atualiza o status do orçamento, cria a OP na coluna `Aguardando` do Kanban e já dispara a reserva de materiais no estoque (com validação de saldo disponível).

### Critério de Conclusão da Fase 4
- Fluxo comercial ponta a ponta funcionando: criar cliente → montar orçamento multi-itens → baixar PDF com logo SONKEI → abrir link do WhatsApp → aprovar e gerar OP automaticamente.

---

## Fase 5: Módulo de Produção (Kanban PCP) e Dashboard Gerencial

### Objetivos
Entregar o controle visual de produção (PCP em Kanban) integrado em tempo real com a reserva/baixa de estoque e o Dashboard gerencial com indicadores e gráficos.

### Entregas
1. **Produção — PCP em Kanban (`/producao`):**
   - Quadro Kanban com as 5 colunas obrigatórias: `Aguardando` → `Corte` → `Costura` → `Acabamento` → `Concluído`.
   - Suporte a movimentação fluida (botões de avançar/voltar otimizados para toque no celular + drag-and-drop no desktop).
   - Criação manual de OP (além das geradas via Orçamento) e visualização de ficha técnica de corte por OP (exibindo exatamente quantos metros de tecido, EVA e grauzeiras cortar por tamanho).
   - **Integração automática com Estoque:**
     - **Ao iniciar a OP (`Aguardando` → `Corte` ou na criação):** reserva automaticamente a metragem de tecido, EVA e insumos necessários no estoque (`quantidade_reservada`), registrando movimentação de `reserva`.
     - **Ao concluir (`Acabamento` → `Concluído`):** efetua a **baixa definitiva** (`quantidade_disponivel` e limpa `quantidade_reservada`), permite registrar **perdas/defeitos** e **retalhos aproveitáveis** gerados no corte.
2. **Dashboard Gerencial (`/` — Início):**
   - **KPIs principais:**
     - Faturamento mensal (pedidos/OPs concluídas e aprovadas no mês).
     - Faixas em produção (total de unidades ativas no Kanban).
     - Orçamentos pendentes (quantidade e valor em aberto).
     - Alertas de estoque mínimo (contagem + lista rápida com link direto para reposição).
   - **Gráfico de Produção por Cor (Recharts):** gráfico de barras/colunas com as cores reais das faixas (Branca, Azul, Roxa, Marrom, Preta, etc.) mostrando volume produzido/em produção.
   - **Atalhos rápidos:** Novo Orçamento, Simular Produção, Entrada de Estoque e Ver Kanban.
3. **Verificação Final e Polimento:**
   - Revisão de responsividade (mobile 375px e desktop 1440px).
   - Validação de build de produção (`npm run build`) e execução completa da suíte de testes (`npm test`).

### Critério de Conclusão da Fase 5
- Ciclo completo integrado (Orçamento → OP → Reserva de Estoque → Kanban → Baixa Definitiva/Perdas → Reflexo imediato no Dashboard), build limpo e testes passando.

---

## Estrutura de Pastas Prevista

```text
SONKEI/
├── PROD.md
├── PLAN.md
├── referencias/
│   ├── logo-sonkei.png
│   └── tabela-medidas.jpg
├── supabase/
│   ├── schema.sql
│   └── seed.sql
├── public/
│   ├── manifest.json
│   └── images/
│       └── logo-sonkei.png
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx                  # Dashboard (Início)
    │   ├── estoque/page.tsx
    │   ├── simulador/page.tsx
    │   ├── orcamentos/page.tsx
    │   ├── producao/page.tsx         # Kanban PCP
    │   ├── clientes/page.tsx
    │   └── configuracoes/page.tsx
    ├── components/
    │   ├── ui/                       # shadcn/ui
    │   ├── layout/                   # AppShell, Sidebar, MobileNav
    │   ├── dashboard/
    │   ├── estoque/
    │   ├── simulador/
    │   ├── orcamentos/
    │   └── producao/
    └── lib/
        ├── calculo/                  # Motor de aproveitamento e testes
        ├── pdf/                      # Gerador de PDF de orçamentos
        ├── repositories/             # Supabase + fallback localStorage
        └── types/                    # Tipos de domínio em PT-BR
```
