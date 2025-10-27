# Airpark Pro - Sistema de Gestão de Parque de Estacionamento de Aeroporto

## Visão Geral
Aplicação web/mobile (PWA) para gestão completa de parque de estacionamento de aeroporto com sistema multi-perfil, gestão de reservas, viaturas e integração com API central.

## Arquitetura Técnica

### Stack
- **Frontend**: React SPA + Tailwind CSS + Shadcn UI
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon)
- **Auth**: Replit Auth (OpenID Connect)
- **Localização**: pt-PT, Europe/Lisbon timezone, EUR moeda

### Perfis de Utilizador
1. **cliente_particular** - Cliente individual
2. **utilizador_empresa** - Funcionário de empresa cliente
3. **gestor_empresa** - Gestor de empresa cliente
4. **admin_empresa** - Administrador de empresa cliente

### Funcionalidades Principais

#### Autenticação
- Replit Auth com email/password
- Suporte Google, GitHub, X, Apple
- Gestão de sessões com PostgreSQL

#### Dashboard Cliente
- Cartões de resumo: Reservas ativas, Próximas (mês), Total a pagar com desconto, Viaturas
- Seletor de utilizador para empresas (filtrar dados)
- Interface adaptada por perfil

#### Gestão de Perfil
- Dados obrigatórios: nome, telefone, email, NIF português
- Upload de foto de perfil com compressão
- Validação NIF português

#### Gestão de Viaturas
- Limite máximo: 10 viaturas por cliente
- Campos: marca, modelo, cor, matrícula
- Fotos: mínimo 1 por viatura, com compressão
- Upload múltiplo de imagens

#### Sistema de Reservas
- Estados: próxima, ativa, concluída, cancelada
- Tabs: Ativas, Este mês, Histórico
- Código único por reserva
- Datas/horas com timezone Europe/Lisbon
- Validação: data_ida < data_volta
- Opção de lavagem
- Cálculo automático desconto Airpark Pro (20-25%)
- Exibição valores com/sem desconto

#### Nova Reserva (Multi-step)
1. Selecionar viatura (ou adicionar nova)
2. Escolher data/hora ida
3. Escolher data/hora volta
4. Pop-up: Adicionar lavagem?
5. Confirmação e criação

#### Área Administrativa (Empresas)
- Gestão de utilizadores autorizados
- Atribuição de papéis (gestor/utilizador)
- Dashboard financeiro:
  - Pagamentos pendentes
  - Reservas por período
  - Valores a receber/pagar
  - Ticket médio
  - Top viaturas/utilizadores
- Relatórios filtráveis:
  - Intervalo de datas
  - Utilizador
  - Viatura
  - Exportação CSV

#### Integração API Airpark Central
Endpoints mockados:
- GET /api/central/me/balance - valores a pagar/receber
- GET /api/central/me/reservas?from&to&status
- POST /api/central/reservas
- GET /api/central/me/viaturas
- POST /api/central/viaturas

### Regras de Negócio
- Desconto Airpark Pro: 20-25% (parametrizável por empresa)
- Máximo 10 viaturas por cliente
- Timezone obrigatório: Europe/Lisbon
- Validação NIF português: formato PT + 9 dígitos
- RBAC completo com Row Level Security
- Logs de auditoria para ações críticas

### Estrutura de Base de Dados

#### Tabelas Principais
- **sessions** - Sessões Replit Auth
- **users** - Utilizadores com perfil e dados
- **empresas** - Empresas cliente
- **viaturas** - Viaturas dos clientes
- **reservas** - Reservas de estacionamento
- **pagamentos** - Gestão de pagamentos
- **audit_log** - Logs de auditoria

### Design System
- **Cores**: Tons azul-escuro (#1e40af base) com UI leve e fresca
- **Tipografia**: Inter font
- **Componentes**: Cards, tabelas sticky, forms multi-step, modais, badges
- **Responsividade**: Mobile-first, breakpoints sm/md/lg
- **Estados**: Loading (skeletons), Erro (toasts), Vazios (ilustrações)

### PWA Features
- Manifest.json para instalação
- Service Worker (futuro)
- Offline capability (futuro)
- Push notifications (futuro)

### Conformidade RGPD
- Consentimento explícito
- Direito ao esquecimento
- Portabilidade de dados
- Logs de acesso e modificações
- Encriptação de dados sensíveis

## Estrutura de Ficheiros

```
/client
  /src
    /components
      /ui - Shadcn UI components
      /layout - Layout components (Sidebar, Header)
      /dashboard - Dashboard cards
      /viaturas - Vehicle management
      /reservas - Reservations
      /admin - Admin panels
    /pages - Route pages
    /hooks - Custom hooks (useAuth)
    /lib - Utilities (queryClient, validation)
/server
  db.ts - Database connection
  storage.ts - Data access layer
  routes.ts - API routes
  replitAuth.ts - Authentication
  middleware/ - Upload, validation
/shared
  schema.ts - Database schema & types
```

## Rotas da Aplicação

### Cliente
- `/` - Landing (não autenticado) / Dashboard (autenticado)
- `/perfil` - Perfil do utilizador
- `/viaturas` - Gestão de viaturas
- `/reservas` - Lista de reservas
- `/reservas/nova` - Nova reserva (multi-step)

### Admin Empresa
- `/admin/utilizadores` - Gestão utilizadores
- `/empresa/financas` - Dashboard financeiro
- `/empresa/relatorios` - Relatórios e exportação

### API
- `/api/auth/*` - Autenticação Replit
- `/api/perfil` - CRUD perfil
- `/api/viaturas` - CRUD viaturas
- `/api/reservas` - CRUD reservas
- `/api/empresas/*` - Gestão empresas
- `/api/financas/*` - Dados financeiros
- `/api/relatorios/*` - Relatórios
- `/api/central/*` - Mock API Airpark Central

## Variáveis de Ambiente
- `DATABASE_URL` - PostgreSQL connection
- `SESSION_SECRET` - Session encryption
- `REPLIT_DOMAINS` - Allowed domains
- `REPL_ID` - Replit app ID
- `ISSUER_URL` - OIDC issuer (dev/prod)

## Próximas Fases (Pós-MVP)
1. PWA completo (instalação, offline, notificações push)
2. Integração API Airpark Central real
3. Gateway pagamentos (Stripe/MB Way)
4. Notificações email/SMS
5. Relatórios avançados com gráficos interativos
6. Dashboard personalizado por perfil

## Notas de Desenvolvimento
- Sempre validar NIF português (PT + 9 dígitos)
- Timezone Europe/Lisbon obrigatório em todas as datas
- Comprimir imagens antes upload (max 2MB)
- Mínimo 1 foto por viatura obrigatório
- Máximo 10 viaturas por cliente
- Desconto Airpark Pro sempre visível (valor original vs final)
- Logs de auditoria para: criação/edição/remoção reservas, mudanças de perfil, gestão utilizadores

## Mudanças Recentes
- 2025-10-27: Projeto iniciado, schema definido, integração Replit Auth configurada
