# hakeyo-parking

Monorepo for a Progressive Web App for parking management and billing in Abidjan, Côte d'Ivoire.

## Stack

- **Frontend**: Nuxt 4, Vue 3, TypeScript, Tailwind CSS, shadcn-vue, Vite PWA (Workbox), Dexie.js
- **Backend**: NestJS, TypeScript, PostgreSQL, Prisma ORM, Socket.IO
- **Package Manager**: pnpm 9+ with workspaces

## Project Structure

```
parking/
├── frontend/          # Nuxt 4 PWA
├── backend/           # NestJS API
├── docs/              # Documentation (ADR, conventions, backlog)
├── package.json       # Root package.json with workspace scripts
├── pnpm-workspace.yaml
└── tsconfig.json      # Base TypeScript config
```

## Prerequisites

- Node.js >= 20
- pnpm >= 9
- PostgreSQL >= 15 (for backend)

## Getting Started

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Environment Configuration

Copy environment files and adjust values:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

### 3. Database Setup (Backend)

```bash
cd backend
pnpm db:generate    # Generate Prisma client
pnpm db:push        # Push schema to database (dev)
# OR
pnpm db:migrate     # Run migrations (prod-like)
pnpm db:seed        # Seed initial data (optional)
```

### 4. Development

Start both frontend and backend:

```bash
pnpm dev
```

Or individually:

```bash
# Frontend (http://localhost:3000)
pnpm dev:frontend

# Backend (http://localhost:3001)
pnpm dev:backend
```

### 5. Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **Swagger Docs**: http://localhost:3001/api/docs
- **Health Check**: http://localhost:3001/api/health

## Demo Credentials

- Email: `admin@parking.com`
- Password: `password`

## Available Scripts

### Root

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start both frontend and backend |
| `pnpm dev:frontend` | Start frontend only |
| `pnpm dev:backend` | Start backend only |
| `pnpm build` | Build both apps |
| `pnpm lint` | Lint both apps |
| `pnpm lint:fix` | Auto-fix lint issues |
| `pnpm format` | Format with Prettier |
| `pnpm test` | Run tests |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema to DB |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:studio` | Open Prisma Studio |

### Frontend

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server |
| `pnpm build` | Build for production |
| `pnpm generate` | Generate static site |
| `pnpm preview` | Preview production build |
| `pnpm lint` | Lint |
| `pnpm lint:fix` | Auto-fix lint |
| `pnpm format` | Format |
| `pnpm test` | Run unit tests |
| `pnpm typecheck` | TypeScript check |

### Backend

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server with watch |
| `pnpm build` | Build for production |
| `pnpm start` | Start production build |
| `pnpm lint` | Lint |
| `pnpm lint:fix` | Auto-fix lint |
| `pnpm format` | Format |
| `pnpm test` | Run unit tests |
| `pnpm test:e2e` | Run e2e tests |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:migrate:prod` | Deploy migrations |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:seed` | Seed database |

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register (admin only)
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user

### Vehicles
- `POST /api/vehicles` - Register entry
- `GET /api/vehicles` - List vehicles
- `GET /api/vehicles/parked` - Currently parked
- `GET /api/vehicles/stats` - Statistics
- `GET /api/vehicles/:id` - Get vehicle
- `POST /api/vehicles/:id/exit` - Register exit
- `PUT /api/vehicles/:id` - Update
- `DELETE /api/vehicles/:id` - Delete

### Tickets
- `POST /api/tickets` - Create ticket
- `GET /api/tickets` - List tickets
- `GET /api/tickets/stats` - Statistics
- `GET /api/tickets/:id` - Get ticket
- `GET /api/tickets/number/:number` - Get by number
- `PUT /api/tickets/:id` - Update
- `POST /api/tickets/:id/mark-paid` - Mark as paid
- `DELETE /api/tickets/:id` - Delete

### Payments
- `POST /api/payments` - Record payment
- `GET /api/payments` - List payments
- `GET /api/payments/stats` - Statistics
- `GET /api/payments/:id` - Get payment
- `GET /api/payments/number/:number` - Get by number
- `PUT /api/payments/:id` - Update
- `DELETE /api/payments/:id` - Delete

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings (admin)

### Health
- `GET /api/health` - Health check
- `GET /api/health/ready` - Readiness
- `GET /api/health/live` - Liveness

### WebSocket
- Connect to `ws://localhost:3001` with JWT token in auth
- Events: `vehicle:updated`, `ticket:updated`, `payment:updated`
- Subscribe: `subscribe:vehicles`, `subscribe:tickets`, `subscribe:payments`

## Roles

| Role | Permissions |
|------|-------------|
| Admin | Full access, user management, settings |
| Supervisor | Read/write vehicles, tickets, payments, users (read) |
| Agent | Vehicle entry/exit, payments, read tickets |

## Tariff Calculation

- **Rate**: 2000 XOF per 24-hour period started
- **Calculation**: `ceil(durationHours / 24) * 2000`
- **Currency**: XOF (integer amounts)

## Offline Support

The frontend uses:
- Workbox for service worker caching
- Dexie.js (IndexedDB) for offline data
- Outbox pattern for deferred sync
- UUIDs for idempotent operations

## Documentation

- `docs/context.md` - Project context
- `docs/conventions.md` - Code conventions
- `docs/adr/` - Architecture Decision Records
- `docs/backlog/` - Task backlog
- `docs/runbooks/` - Operational runbooks (T-008+)

## License

Private project for parking operator in Abidjan.
# hakeyo-parking# hakeyo-parking
