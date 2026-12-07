# DESIGN.md — SONKEI Gestão (Design System & Screen Blueprint for Google Stitch)

## 1. Brand & Product Identity
- **App Name:** SONKEI Gestão
- **Domain:** Mini ERP / PCP Web App (PWA, Mobile-First) for a Brazilian Jiu-Jitsu belt manufacturer (**SONKEI Brazilian Jiu-Jitsu**).
- **Language:** Portuguese (PT-BR).
- **Aesthetic Direction:** Minimalist, contemporary, high-contrast SaaS/ERP (inspired by Linear / iOS). Clean whitespace, hairline borders, crisp tabular numbers, and subtle gold accents from the SONKEI brand.
- **Logos & Assets:**
  - Light Mode Logo: `public/images/logo-sonkei.png` (Black "SONKEI" + Gold kanji/subtitle + Brazil flag)
  - Dark Mode Logo: `public/images/logo-sonkei-dark.png` (White "SONKEI" + Gold kanji/subtitle + Brazil flag)
  - Favicon / App Icon: `public/favicon.jpg` (Black rounded square with gold border and white "S")

---

## 2. Color Palette & Tokens

### Light Mode (Default)
- **App Background:** `#FAFAFA`
- **Card / Surface:** `#FFFFFF`
- **Muted Surface / Subtle Fill:** `#F4F4F5` / `#F9FAFB`
- **Hairline Border:** `#E5E7EB`
- **Primary Text:** `#111315`
- **Secondary / Muted Text:** `#71717A`
- **Primary Action (Button):** `#111315` (text `#FFFFFF`, hover `#272A2E`)
- **Brand Accent (Gold):** `#A88332` (hover `#8F6F28`)

### Dark Mode (`html.dark`)
- **App Background:** `#0E1114`
- **Card / Surface:** `#161A1F`
- **Muted Surface / Subtle Fill:** `#1B1F27` / `#12151A`
- **Hairline Border:** `#262B34` / `#2A303B`
- **Primary Text:** `#F4F4F5`
- **Secondary / Muted Text:** `#A1A1AA`
- **Primary Action (Button & Progress Bar):** `#D4A537` (text `#0E1114`, hover `#E0B54C`)

### Semantic & Priority Colors
- **Success:** Emerald (`#15803D` / `bg-emerald-50 text-emerald-700`)
- **Warning:** Amber (`#B45309` / `bg-amber-50 text-amber-700`)
- **Danger / Error:** Red (`#DC2626` / `bg-red-50 text-red-700`)
- **Production Priority Left-Bar:**
  - `Urgente`: `#DC2626` (Red)
  - `Alta`: `#D97706` (Amber)
  - `Normal`: `#10B981` (Emerald)

---

## 3. Typography & Layout Rules
- **Font Family:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Numeric Alignment:** `tabular-nums` on all prices (`R$ 1.250,00`), stock quantities (`40,8 m`), and percentages (`60%`).
- **Border Radius:**
  - Cards & Modals: `rounded-2xl` (`16px`)
  - Buttons, Inputs & Selects: `rounded-xl` (`12px`)
  - Badges & Pills: `rounded-full`
- **Touch Targets:** Minimum `40px` (`h-10`) to `44px` (`h-11`) height on buttons and form inputs.

---

## 4. Navigation & App Shell
- **Desktop (`md:` and up):**
  - Fixed Left Sidebar (`w-60`, `bg-white`, right border `#E5E7EB`) with SONKEI logo at top and vertical nav items:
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
  - Sticky Top Header (`h-16`, centered SONKEI logo, left hamburger menu opening slide-over drawer, right notification bell with gold dot for low-stock alerts).
  - Fixed Bottom Navigation Bar (`bg-white/95 backdrop-blur-md`, 5 tabs): `Início`, `Estoque`, `Produção`, `Orçamentos`, `Perfil`.

---

## 5. Core UI Components
- **Card:** `rounded-2xl border border-[#E5E7EB]/90 bg-white`
- **Button Variants:** `default` (dark/gold), `outline` (white + border), `secondary` (muted fill), `success`, `destructive`, `ghost`.
- **Modal:** Centered overlay (`bg-black/50 backdrop-blur-xs`), `rounded-2xl`, hidden native scrollbar (`scrollbar-width: none`), sticky header with title + close `X`.
- **ConfirmModal:** Centered confirmation dialog (`max-w-sm`) for destructive actions (`Excluir`), replacing native browser `confirm()`.
- **Inputs / Selects:** `h-11 rounded-lg border border-[#DCE3EA]`, focus ring `#B8923A`.

---

## 6. Screen-by-Screen Blueprint

1. **Login (`/`) — AuthGate:**
   - Centered card (`max-w-sm`), large SONKEI logo, subtitle, `Usuário` + `Senha` inputs with left icons, full-width `Entrar` button.
2. **Início / Dashboard (`/`):**
   - Header with `Visão geral` + 2 quick-action buttons (`Novo orçamento`, `+ Nova OP`) that open pop-up modals directly on the page.
   - 2×2 (mobile) / 4-col (desktop) KPI cards: `Faturamento mensal`, `Lucro estimado`, `Faixas em produção`, `Orçamentos abertos`.
   - 2-column grid: `Produção em andamento` (priority left-bar, belt summary, stage badge, gold progress bar) + `Estoque de materiais` (material name, free meters, level bar).
3. **Produção (`/producao`):**
   - Header with `Fila de Corte` and `Nova OP` buttons.
   - Search bar + Stage filter + Segmented toggle (`Lista` | `Kanban`).
   - **List View:** Cards with priority left-bar, OP number, sub-lot badge (`Lote 1`), items, progress bar, stock status (`Material reservado` / `Estoque baixado`), and actions (`Etiqueta`, `Ficha`, `Voltar`, `Avançar` / `Concluir` / `WhatsApp`).
   - **Kanban View:** 5 columns (`Aguardando`, `Corte`, `Costura`, `Acabamento`, `Concluído`). Advancing opens integral/partial split modal (creating sub-lots).
4. **Estoque (`/estoque`):**
   - Actions: `Exportar CSV`, `Gerar Pedido de Reposição` (pop-up to pick supplier + suggested items + generate PDF), `Novo retalho`, `Adicionar material`.
   - 3 KPI cards (`Cadastrados`, `Estoque baixo`, `Valor total`).
   - Tabs: `Materiais`, `Retalhos`, `Histórico` (with clean Portuguese badges: `Entrada`, `Reserva`, `Baixa Produção`, `Saída`, `Perda`).
5. **Orçamentos (`/orcamentos`):**
   - 3 counter cards (`Rascunhos`, `Enviados`, `Aprovados`).
   - Quote cards with item pills, total, payment method, and actions: `Exportar PDF`, `Enviar no WhatsApp`, `Aprovar e Gerar Ordem de Produção`, `Reprovar`, `Excluir`.
   - New Quote modal includes a **Quick Size Grid** (`A0`–`A5` Adulto, `M0`–`M4` Infantil) per color + `Forma de Pagamento`.
6. **Clientes (`/clientes`) & Fornecedores (`/fornecedores`):**
   - 3-column card grid with search, category/type filter, BR phone mask `(21) 99999-0000`, CNPJ/CPF, address, and edit/delete modal.
7. **Simulador (`/simulador`):**
   - Left column: Color selector pills with belt hex swatches, Size, Quantity, Sale Price, checkbox for using remnants (`retalhos`), and light `Regra aplicada` summary box.
   - Right column: 4 financial KPIs (`Custo Unitário`, `Custo Total`, `Lucro Líquido`, `Margem`), roll yield card (`tiras/largura`, `% aproveitamento`), stock availability alert, and cost breakdown.
8. **Ficha Técnica (`/configuracoes`):**
   - Editable cutting margins (`+15 cm` fabric, `+6 cm` EVA), strip widths, grauzeira dimensions, unit costs, suggested prices, and official size table (`A0`–`A5`, `M0`–`M4`).
9. **Perfil (`/mais`):**
   - User card (`Administrador`), company badge, quick links list, Notification toggle, and live **Theme Switcher** (`Claro` / `Escuro` / `Automático`) + `Sair da conta`.
