# Painel Monetare

Dashboard operacional da **Monetare** para gestão e acompanhamento do pipeline de financiamento imobiliário, integrado ao CRM Bitrix24 via API.

---

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| React | 18 | Framework principal |
| React Router DOM | 6 | Roteamento SPA |
| Recharts | 2 | Gráficos (barras, donut) |
| CSS Variables | — | Design tokens / theming |

---

## Pré-requisitos

- Node.js 18+
- npm 9+

---

## Instalação

```bash
# 1. Clone o repositório
git clone <url-do-repo>
cd painel-monetare

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# edite o .env com as credenciais

# 4. Inicie o servidor de desenvolvimento
npm start
```

---

## Variáveis de Ambiente

Crie o arquivo `.env` na raiz do projeto:

```env
REACT_APP_API_URL=https://api-monetare.azurewebsites.net/api/Bitrix
REACT_APP_API_TOKEN=<token_base64>
```

> **Como gerar o token:** `btoa("usuario:senha")` no console do browser.  
> O `.env` nunca deve ser commitado — está no `.gitignore`.

---

## Estrutura do Projeto

```
src/
├── App.jsx                        # Roteador principal
├── index.js                       # Entry point
│
├── styles/
│   └── global.css                 # Design tokens (CSS variables)
│
├── services/
│   └── api.js                     # Fetch centralizado com autenticação Basic
│
├── hooks/                         # Hooks de dados (lógica de negócio)
│   ├── useNegocios.js             # Busca todos os negócios da API
│   ├── useKpiAbertura.js          # Total e qty de aberturas
│   ├── useKpiEmAndamento.js       # Negócios em stages ativos
│   ├── useKpiAprovado.js          # Filtro por uF_CRM_1741716991
│   ├── useKpiEmitido.js           # Filtro por uF_CRM_1741715854
│   ├── useGraficoBancos.js        # Distribuição por instituicaoFinanceira
│   ├── useGraficoPipe.js          # Agrupamento por statusProposta
│   ├── useGraficoPipeOperacional.js # Funil por stagE_ID mapeado
│   ├── useGraficoDescarte.js      # stagE_ID LOSE / C26:LOSE por motivo
│   └── useTabelaClientes.js       # Lista de clientes ordenada por title
│
├── components/
│   ├── layout/
│   │   ├── AppLayout.jsx          # Wrapper com Sidebar + Topbar + Outlet
│   │   ├── Sidebar.jsx            # Navegação colapsável (64px / 228px)
│   │   ├── Topbar.jsx             # Barra superior com search e perfil
│   │   └── SidebarContext.jsx     # Context para estado collapsed
│   └── shared/
│       └── index.jsx              # Avatar, Badge, Card, Sparkline, PageWrapper...
│
├── data/
│   └── mockData.js                # Dados mock (usados onde API ainda não foi conectada)
│
└── pages/
    ├── DashboardPage.jsx          # Página principal com todos os visuais
    ├── ListingPage.jsx            # Grid/lista de imóveis
    ├── ApplicationsPage.jsx       # Tabela de candidaturas
    ├── TransactionsPage.jsx       # Histórico de transações
    ├── MessagesPage.jsx           # Chat com thread
    ├── AgentsPage.jsx             # Cards de agentes
    └── OtherPages.jsx             # History, Insight, Pricing, Settings, Support, FAQ
```

---

## Rotas

| Rota | Página |
|---|---|
| `/` | Dashboard |
| `/listing` | My Listing |
| `/applications` | Rent Application |
| `/transactions` | Transaction |
| `/messages` | Messages |
| `/agents` | Agent |
| `/history` | History |
| `/insight` | Insight |
| `/pricing` | Pricing Plan |
| `/settings` | Settings |
| `/support` | Support |
| `/faq` | FAQ |

---

## API

**Base URL:** `https://api-monetare.azurewebsites.net/api/Bitrix`  
**Autenticação:** Basic Auth (token em Base64 no `.env`)  
**Método:** `GET`

### Campos relevantes do retorno (`negocios[]`)

| Campo | Descrição |
|---|---|
| `id` | ID do negócio |
| `title` | Nome do cliente / negócio |
| `stagE_ID` | Stage atual no Bitrix |
| `statusProposta` | Label legível do stage |
| `opportunity` | Valor do negócio (float) |
| `instituicaoFinanceira` | Banco (BRB, Itaú, etc.) |
| `datE_CREATE` | Data de criação |
| `uF_CRM_1741716991` | Flag de aprovado |
| `uF_CRM_1741715854` | Flag de emitido |
| `uF_CRM_1741712803` | Motivo do descarte |
| `uF_CRM_67D07C1FB9C66` | Último comentário |

### Mapeamento de stages (PIPE Operacional)

| stagE_ID | Label |
|---|---|
| `UC_6AAQ9Q`, `C26:UC_ZP9AI2` | Novas propostas |
| `UC_5NN4RE` | Checklist |
| `UC_JJV3IE` | Standby |
| `NEW` | Análise de crédito |
| `PREPARATION` | Análise de garantia |
| `PREPAYMENT_INVOICE` | Montagem de dossiê |
| `EXECUTING` | Análise jurídica |
| `FINAL_INVOICE` | Emissão de contrato |
| `UC_B7JG7I` | Assinatura |
| `UC_PZ1IF9` | Registro |
| `UC_9NOKGC` | Liberação de recurso |
| `LOSE`, `C26:LOSE` | Descarte |

---

## Dashboard — Componentes Visuais

| Componente | Dados | Descrição |
|---|---|---|
| `KPICard` — Abertura | `useKpiAbertura` | Total e qty de todos os negócios |
| `GaugeCard` — Em andamento | `useKpiEmAndamento` | % dos stages ativos sobre o total |
| `KPICard` — Aprovado | `useKpiAprovado` | Filtro por `uF_CRM_1741716991` |
| `KPICard` — Emitido | `useKpiEmitido` | Filtro por `uF_CRM_1741715854` |
| `DonutBancos` | `useGraficoBancos` | Distribuição de negócios por banco |
| `BarraPipe` | `useGraficoPipe` | Barras por `statusProposta` |
| `FunnelChart` | `useGraficoPipeOperacional` | Funil por `stagE_ID` mapeado |
| `DescartePorMotivo` | `useGraficoDescarte` | Barras horizontais por motivo (LOSE) |
| `TabelaClientes` | `useTabelaClientes` | Tabela ordenada por `title` |

---

## Design System

Todas as cores e espaçamentos usam CSS variables definidas em `src/styles/global.css`:

```css
--blue: #3b82f6
--text-primary: #0f172a
--text-secondary: #475569
--text-muted: #94a3b8
--border: #e2e8f0
--surface: #ffffff
--bg: #f1f5f9
```

---

## Scripts

```bash
npm start       # Desenvolvimento (localhost:3000)
npm run build   # Build de produção (pasta /build)
```
