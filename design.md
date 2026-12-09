# DESIGN.md — SONKEI Gestão (Design System e Blueprint de Telas)

## 1. Identidade da Marca e Produto
- **Nome do App:** SONKEI Gestão
- **Domínio:** Mini ERP / PCP Web App (PWA, Mobile-First) para confecção de faixas de Jiu-Jitsu (**SONKEI Brazilian Jiu-Jitsu**).
- **Idioma:** Português (PT-BR).
- **Direção Estética:** Minimalista, contemporânea, SaaS/ERP de alto contraste (inspirado em Linear / iOS). Espaçamento limpo, bordas finas (hairline), números tabulares nítidos e acentos sutis em dourado da marca SONKEI.
- **Logos e Assets:**
  - Logo Modo Claro: `public/images/logo-sonkei.png` ("SONKEI" preto + kanji/subtítulo dourado + bandeira do Brasil)
  - Logo Modo Escuro: `public/images/logo-sonkei-dark.png` ("SONKEI" branco + kanji/subtítulo dourado + bandeira do Brasil)
  - Favicon / Ícone do App: `public/favicon.jpg` (Quadrado arredondado preto com borda dourada e "S" branco)

---

## 2. Paleta de Cores e Tokens

### Modo Claro (Padrão)
- **Fundo do App:** `#FAFAFA`
- **Card / Superfície:** `#FFFFFF`
- **Superfície Muted / Preenchimento Sutil:** `#F4F4F5` / `#F9FAFB`
- **Borda Hairline:** `#E5E7EB`
- **Texto Primário:** `#111315`
- **Texto Secundário / Muted:** `#71717A`
- **Ação Primária (Botão):** `#111315` (texto `#FFFFFF`, hover `#272A2E`)
- **Acento da Marca (Dourado):** `#A88332` (hover `#8F6F28`)

### Modo Escuro (`html.dark`)
- **Fundo do App:** `#0E1114`
- **Card / Superfície:** `#161A1F`
- **Superfície Muted / Preenchimento Sutil:** `#1B1F27` / `#12151A`
- **Borda Hairline:** `#262B34` / `#2A303B`
- **Texto Primário:** `#F4F4F5`
- **Texto Secundário / Muted:** `#A1A1AA`
- **Ação Primária (Botão e Barra de Progresso):** `#D4A537` (texto `#0E1114`, hover `#E0B54C`)

### Cores Semânticas e de Prioridade
- **Sucesso:** Esmeralda (`#15803D` / `bg-emerald-50 text-emerald-700`)
- **Alerta:** Âmbar (`#B45309` / `bg-amber-50 text-amber-700`)
- **Perigo / Erro:** Vermelho (`#DC2626` / `bg-red-50 text-red-700`)
- **Barra Lateral de Prioridade na Produção:**
  - `Urgente`: `#DC2626` (Vermelho)
  - `Alta`: `#D97706` (Âmbar)
  - `Normal`: `#10B981` (Esmeralda)

---

## 3. Tipografia e Regras de Layout
- **Família de Fontes:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Alinhamento Numérico:** `tabular-nums` em todos os preços (`R$ 1.250,00`), quantidades de estoque (`40,8 m`) e porcentagens (`60%`).
- **Raio de Borda (Border Radius):**
  - Cards e Modais: `rounded-2xl` (`16px`)
  - Botões, Inputs e Selects: `rounded-xl` (`12px`)
  - Badges e Pills: `rounded-full`
- **Alvos de Toque (Touch Targets):** Altura mínima de `40px` (`h-10`) a `44px` (`h-11`) em botões e campos de formulário.

---

## 4. Navegação e App Shell
- **Desktop (`md:` e acima):**
  - Sidebar Esquerda Fixa (`w-60`, `bg-white`, borda direita `#E5E7EB`) com logo SONKEI no topo e itens verticais:
    1. `Início` (`/`)
    2. `Produção` (`/producao`)
    3. `Estoque` (`/estoque`)
    4. `Orçamentos` (`/orcamentos`)
    5. `Clientes` (`/clientes`)
    6. `Fornecedores` (`/fornecedores`)
    7. `Simulador` (`/simulador`)
    8. `Ficha Técnica` (`/configuracoes`)
    9. `Perfil` (`/mais`)
- **Mobile (`< md`):**
  - Cabeçalho Superior Sticky (`h-16`, logo SONKEI centralizada, menu hambúrguer à esquerda abrindo drawer lateral, sino de notificações à direita com ponto dourado para alertas de estoque baixo).
  - Barra de Navegação Inferior Fixa (`bg-white/95 backdrop-blur-md`, 5 abas): `Início`, `Estoque`, `Produção`, `Orçamentos`, `Perfil` (otimizada, sem botão de ajuda).

---

## 5. Componentes Base de UI
- **Card:** `rounded-2xl border border-[#E5E7EB]/90 bg-white`
- **Variantes de Botão:** `default` (escuro/dourado), `outline` (branco + borda), `secondary` (preenchimento muted), `success`, `destructive`, `ghost`.
- **Modal:** Overlay centralizado (`bg-black/50 backdrop-blur-xs`), `rounded-2xl`, barra de rolagem nativa oculta (`scrollbar-width: none`), cabeçalho sticky com título + botão fechar `X`.
- **ConfirmModal:** Diálogo de confirmação centralizado (`max-w-sm`) para ações destrutivas (`Excluir`), substituindo o `confirm()` nativo do navegador.
- **Inputs / Selects:** `h-11 rounded-lg border border-[#DCE3EA]`, anel de foco `#B8923A`.

---

## 6. Blueprint Tela a Tela

1. **Login (`/`) — AuthGate:**
   - Card centralizado (`max-w-sm`), logo SONKEI grande, subtítulo, inputs de `Usuário` + `Senha` com ícones à esquerda, botão `Entrar` em largura total.
2. **Início / Dashboard (`/`):**
   - Cabeçalho com `Visão geral` + 2 botões de ação rápida (`Novo orçamento`, `+ Nova OP`) que abrem modais pop-up diretamente na página.
   - Grid de KPIs 2×2 (mobile) / 4 colunas (desktop): `Faturamento mensal`, `Lucro estimado`, `Faixas em produção`, `Orçamentos abertos`.
   - Grid de 2 colunas: `Produção em andamento` (barra lateral de prioridade, resumo das faixas, badge de etapa, barra de progresso dourada) + `Estoque de materiais` (nome do material, metros livres, barra de nível).
3. **Produção (`/producao`):**
   - Cabeçalho com botões `Fila de Corte` e `Nova OP`.
   - Barra de busca + Filtro de etapa + Toggle segmentado (`Lista` | `Kanban`).
   - **Visão em Lista:** Cards com barra lateral de prioridade, número da OP, badge de sublote (`Lote 1`), itens, barra de progresso, status do estoque (`Material reservado` / `Estoque baixado`) e ações (`Etiqueta`, `Ficha`, `Voltar`, `Avançar` / `Concluir` / `WhatsApp`).
   - **Visão Kanban:** 5 colunas (`Aguardando`, `Corte`, `Costura`, `Acabamento`, `Concluído`). Avançar abre modal de divisão integral/parcial (criando sublotes).
4. **Estoque (`/estoque`):**
   - Ações: `Exportar CSV`, `Gerar Pedido de Reposição` (pop-up para escolher fornecedor + itens sugeridos + gerar PDF), `Novo retalho`, `Adicionar material`.
   - 3 cards de KPI (`Cadastrados`, `Estoque baixo`, `Valor total`).
   - Abas: `Materiais`, `Retalhos`, `Histórico` (com badges em português: `Entrada`, `Reserva`, `Baixa Produção`, `Saída`, `Perda`).
5. **Orçamentos (`/orcamentos`):**
   - 3 cards contadores (`Rascunhos`, `Enviados`, `Aprovados`).
   - Cards de orçamento com pills de itens, total, forma de pagamento e ações: `Exportar PDF` (layout estilo cotação comercial), `Enviar no WhatsApp`, `Aprovar e Gerar Ordem de Produção`, `Reprovar`, `Excluir`.
   - Modal de Novo Orçamento com seleção sequencial (**Cor → Categoria → Tamanho**) + **Prazo de Produção** + `Forma de Pagamento`.
6. **Clientes (`/clientes`) e Fornecedores (`/fornecedores`):**
   - Grid de cards em 3 colunas com busca, filtro de categoria/tipo, máscara de telefone BR `(21) 99999-0000`, CNPJ/CPF, endereço e modal de edição/exclusão.
7. **Simulador (`/simulador`):**
   - Coluna esquerda: Pills de seleção de cor com swatches hex das faixas, Tamanho, Quantidade, Preço de Venda, checkbox para uso de retalhos e caixa clara de resumo `Regra aplicada`.
   - Coluna direita: 4 KPIs financeiros (`Custo Unitário`, `Custo Total`, `Lucro Líquido`, `Margem`), card de rendimento do rolo (`tiras/largura`, `% aproveitamento`), alerta de disponibilidade em estoque e detalhamento de custos.
8. **Ficha Técnica (`/configuracoes`):**
   - Margens de corte editáveis (`+15 cm` tecido, `+6 cm` EVA), larguras de tira, dimensões da grauzeira, custos unitários, preços sugeridos e tabela oficial de medidas (`A0`–`A5`, `M0`–`M4`).
9. **Perfil (`/mais`):**
   - Card do usuário (`Administrador`), badge da empresa, lista de links rápidos, toggle de Notificações, **Seletor de Tema** animado (`Claro` / `Escuro` / `Automático`) + `Sair da conta`.
