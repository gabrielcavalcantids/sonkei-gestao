# SONKEI Gestão — Contexto Rápido do Projeto

> Arquivo de referência rápida para minimizar re-pesquisa em novas sessões.

## 1. Visão Geral & Stack
- **Projeto:** `sonkei-gestao` (v1.0.0) — Sistema de gestão de produção, estoque, orçamentos, clientes e fornecedores para faixas de Jiu-Jitsu (SONKEI).
- **Framework:** Next.js `^15.2.3` (App Router, `src/app/`), React `^19.0.0`, TypeScript `^5.7.3` (`strict: true`, alias `@/*` → `./src/*`).
- **Estilização:** Tailwind CSS v4 (`@tailwindcss/postcss`, `src/app/globals.css`), `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`.
- **Gráficos & PDF:** `recharts` (`^2.15.1`), `jspdf` (`^2.5.2`) + `jspdf-autotable` (`^3.8.4`).
- **Backend / Persistência:** Supabase (`@supabase/supabase-js ^2.49.1`).
  - Se `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ver `.env.example` / `.env.local`) não estiverem configurados, o app roda em **Modo Demonstração Local** (`localStorage` + seed inicial).
- **Testes:** Vitest (`^3.0.7`).

## 2. Comandos Principais
- `npm run dev` — Servidor de desenvolvimento
- `npm run build` — Build de produção
- `npm run lint` — Lint (`next lint`)
- `npm test` — Roda testes unitários (`vitest run`)
- `npm run test:watch` — Testes em modo watch

## 3. Estrutura de Arquivos Principais
- **Documentação existente:**
  - `PLAN.md` — Plano do projeto
  - `PROD.md` — Especificações de produção / PRD
  - `design.md` — Diretrizes de design
- **Banco de Dados (`supabase/`):**
  - `supabase/schema.sql` — Schema PostgreSQL
  - `supabase/seed.sql` — Dados iniciais
- **Rotas (`src/app/`):**
  - `page.tsx` — Dashboard principal
  - `orcamentos/page.tsx` — Gestão de orçamentos (seleção sequencial Cor, Categoria, Tamanho, Prazo de Produção, geração de PDF)
  - `producao/page.tsx` — Ordens de produção (OP)
  - `estoque/page.tsx` — Matérias-primas, retalhos e movimentações
  - `clientes/page.tsx` — Clientes (academia, revendedor, cliente_final)
  - `fornecedores/page.tsx` — Fornecedores
  - `simulador/page.tsx` — Simulador de produção/custos
  - `configuracoes/page.tsx` — Parâmetros de produção e custos
  - `mais/page.tsx` — Menu/atalhos adicionais
- **Componentes (`src/components/`):**
  - `layout/`: `app-shell.tsx`, `auth-gate.tsx`, `pwa-register.tsx`
  - `ui/`: `badge.tsx`, `button.tsx`, `card.tsx`, `faixa-icone.tsx`, `input.tsx`, `modal.tsx`
- **Domínio, Estado e Regras (`src/lib/`):**
  - `types/dominio.ts` — Tipos centrais: `CategoriaFaixa` (`Adulto` | `Infantil`), `TamanhoFaixa` (`A0`–`A5`, `M0`–`M4`), `CorFaixa`, `TipoMateriaPrima` (`tecido` | `eva` | `grauzeira` | `insumo`), `ConfiguracaoProducao`, `MateriaPrima`, `Retalho`, `MovimentacaoEstoque`, `Cliente`, etc.
  - `calculo/motor-producao.ts` — Motor de cálculo de corte, consumo de tecido/EVA/grauzeira, retalhos e custos.
  - `calculo/__tests__/motor-producao.test.ts` — Testes do motor de produção.
  - `pdf/gerar-orcamento-pdf.ts` — Geração de PDF de orçamento (estilo cotação comercial).
  - `repositories/sonkei-store.tsx` — Store/Context global da aplicação.
  - `repositories/seed-inicial.ts` — Seed para modo local.
  - `repositories/supabase-client.ts` — Cliente Supabase.
  - `utils.ts` — Utilitários (`cn`, formatação, etc.).

## 4. Histórico Recente (últimos commits)
- `2036364` — Novo layout do PDF de orçamento estilo cotação comercial
- `b5b4175` — Seleção sequencial Cor, Categoria, Tamanho e Prazo de Produção no Orçamento
- `269bc5d` — Melhora contraste do alerta de estoque no modo escuro
- `9e0dbe2` — Novo orçamento com seleção sequencial, prazo de produção e toggle de tema animado
- `755db4d` — Centraliza logo mobile, remove ajuda, otimiza bottom nav e anima toggle de tema

## 5. Convenções para Novas Sessões
1. Ler este `CONTEXT.md` primeiro em vez de listar diretórios ou ler arquivos inteiros.
2. Para regras de negócio/cálculo, consultar diretamente `src/lib/types/dominio.ts` e `src/lib/calculo/motor-producao.ts`.
3. Para estado global e persistência, consultar `src/lib/repositories/sonkei-store.tsx`.
4. Rodar `npm test` após alterações no motor de cálculo ou regras de domínio.
