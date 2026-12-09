# PRD — SONKEI Gestão (Mini ERP de Confecção de Faixas de Jiu-Jitsu)

## 1. Visão Geral
Aplicativo web responsivo (PWA) para gestão completa de uma confecção de faixas de Jiu-Jitsu (SONKEI Brazilian Jiu-Jitsu). O sistema deve integrar controle de estoque de matéria-prima, ficha técnica com cálculo automático de aproveitamento de tecido/EVA, ordens de produção (PCP em Kanban), orçamentos em PDF/WhatsApp e controle financeiro básico.

## 2. Identidade Visual
- **Marca:** SONKEI — Brazilian Jiu-Jitsu (usar `referencias/logo-sonkei.png`).
- **Paleta sugerida (baseada na logo):**
  - Primária (Dourado/Ocre da marca): `#B8923A`
  - Secundária / Contraste (Preto/Grafite): `#17212B`
  - Fundo: `#F4F6F8`
  - Sucesso: `#27966A`
  - Alerta: `#D99B35`
- **UX:** Interface limpa, moderna, botões grandes e navegação intuitiva para uso diário no celular e no computador.

## 3. Regras de Negócio e Medidas (Fonte: `referencias/tabela-medidas.jpg`)

### 3.1 Tabela de Medidas das Faixas
- **Margem de corte do tecido:** +15 cm (configurável no sistema).
- **Margem de corte do E.V.A.:** +6 cm (configurável no sistema).
- **Largura da tira de tecido:** 12 cm (configurável).
- **Grauzeira:** 14 cm final (cortar 12 x 18 cm).

| Categoria | Tamanho | Medida Final | Corte Tecido (+15 cm) | Corte EVA (+6 cm) |
| :--- | :--- | :--- | :--- | :--- |
| Adulto | A0 | 2,55 m | 2,70 m | 2,61 m |
| Adulto | A1 | 2,60 m | 2,75 m | 2,66 m |
| Adulto | A2 | 2,80 m | 2,95 m | 2,86 m |
| Adulto | A3 | 3,00 m | 3,15 m | 3,06 m |
| Adulto | A4 | 3,20 m | 3,35 m | 3,26 m |
| Adulto | A5 | 3,40 m | 3,55 m | 3,46 m |
| Infantil | M0 | 1,90 m | 2,05 m | 1,96 m |
| Infantil | M1 | 2,00 m | 2,15 m | 2,06 m |
| Infantil | M2 | 2,20 m | 2,35 m | 2,26 m |
| Infantil | M3 | 2,40 m | 2,55 m | 2,46 m |
| Infantil | M4 | 2,50 m | 2,65 m | 2,56 m |

### 3.2 Regras Automáticas de Materiais por Cor
- **Cores padrão (Branca, Azul, Roxa, Cinza, Amarela, Laranja, Verde, etc.):**
  - Tecido: **Oxford** (R$ 5,40/m)
  - Enchimento: **EVA 4 mm** (rolo padrão: 1,50 m largura x 10 m comprimento)
- **Cores especiais (Marrom e Preta):**
  - Tecido: **Brim Pesado** (R$ 25,00/m)
  - Enchimento: **EVA 3 mm**
- **Insumos adicionais (todos cadastráveis e editáveis):** Linha de costura, grauzeira, etiquetas, embalagens e mão de obra.

### 3.3 Motor de Cálculo e Aproveitamento de Material
- Calcular o rendimento na largura do rolo: `Math.floor(largura_rolo_cm / largura_tira_cm)`.
- Exemplo: rolo de 150 cm / tira de 12 cm = 12 tiras por largura (96% de aproveitamento).
- Calcular custo proporcional por tira, custo total do lote, preço de venda sugerido/informado, lucro líquido e margem (%).
- Controlar **retalhos aproveitáveis** para evitar baixa ou cobrança duplicada.

## 4. Módulos Obrigatórios
1. **Dashboard (Início):** Faturamento mensal, faixas em produção, orçamentos pendentes, alertas de estoque mínimo e gráfico de produção por cor.
2. **Estoque de Matéria-Prima:** Cadastro de rolos, metragem, largura, espessura, fornecedor, custo médio, quantidade disponível, reservada, estoque mínimo e histórico de movimentações.
3. **Simulador / Calculadora de Produção:** Permite escolher cor, tamanho, quantidade e preço de venda para ver instantaneamente o consumo de material, custo unitário, custo total e lucro.
4. **Produção (PCP em Kanban):** Colunas `Aguardando` -> `Corte` -> `Costura` -> `Acabamento` -> `Concluído`.
   - Ao iniciar a OP: reserva os materiais no estoque.
   - Ao avançar/finalizar: realiza a baixa definitiva e registra eventuais perdas/defeitos.
5. **Orçamentos e Clientes:** Cadastro de academias, revendedores e clientes finais. Montagem de orçamento com seleção sequencial (Cor, Categoria, Tamanho e Prazo de Produção), exportação em PDF estilo cotação comercial com a logo da SONKEI (`jspdf` + `jspdf-autotable`), compartilhamento via WhatsApp e botão "Aprovar e Gerar Ordem de Produção".

## 5. Stack Tecnológica Atual
- **Frontend/Fullstack:** Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS v4 + Recharts.
- **PDF:** `jspdf` + `jspdf-autotable`.
- **Banco de Dados:** Supabase (`@supabase/supabase-js` / PostgreSQL) — com fallback automático para Modo Demonstração Local (`localStorage` + seed inicial) caso as credenciais não estejam configuradas.
- **Testes:** Vitest.
- **PWA:** Configurado para instalação em celular (Android/iOS).

## 6. Parâmetros Pendentes (Deixar Configuráveis)
Não inventar valores fixos para: largura exata dos rolos de tecido, valor dos rolos de EVA 4mm e 3mm, largura da tira de EVA, custo de mão de obra, linha, etiqueta, embalagem e tabela de preço de venda. Todos devem ser editáveis na tela de Configurações / Estoque.