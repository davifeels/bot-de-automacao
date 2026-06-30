# Assistente WhatsApp IA

SaaS multiempresa de assistente pessoal e empresarial via WhatsApp: agenda, lembretes, tarefas, finanças, CRM, figurinhas, transcrição de áudio e IA generativa — tudo por mensagem de texto/voz no WhatsApp.

## Documentação

| Documento | Conteúdo |
|---|---|
| [docs/architecture.md](docs/architecture.md) | Arquitetura completa, diagramas Mermaid, fluxos de mensagem, decisões técnicas |
| [docs/database.md](docs/database.md) | DER, relacionamentos, índices, estratégia de multi-tenancy |
| [docs/api.md](docs/api.md) | Endpoints REST, contratos, exemplos |
| [docs/security.md](docs/security.md) | JWT/Refresh, criptografia, rate limiting, auditoria, OWASP |
| [docs/business.md](docs/business.md) | Modelo de monetização, planos, estratégia SaaS |
| [docs/roadmap.md](docs/roadmap.md) | Roadmap técnico 0→100k e 100k→1M usuários |
| [docs/aws-costs.md](docs/aws-costs.md) | Estimativa de custos AWS por estágio |

## Estrutura do monorepo

```
botfig/
├── apps/
│   ├── api/          # Backend NestJS (Clean Architecture + DDD)
│   └── web/           # Painel administrativo Angular 20
├── docs/              # Documentação de arquitetura e negócio
├── k8s/               # Manifests Kubernetes (produção)
├── .github/workflows/ # CI/CD
└── docker-compose.yml # Ambiente local
```

## Stack

Node.js 20 · TypeScript · NestJS · PostgreSQL · Prisma · Redis · BullMQ · Docker · Kubernetes · AWS · Prometheus/Grafana · Winston/Loki · Angular 20 · Tailwind · PrimeNG

## Quickstart local

```bash
cp apps/api/.env.example apps/api/.env
docker compose up -d postgres redis
cd apps/api
npm install
npx prisma migrate dev
npm run start:dev
```

A API sobe em `http://localhost:3000`, docs Swagger em `http://localhost:3000/docs`.
