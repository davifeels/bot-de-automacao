# Arquitetura — Assistente WhatsApp IA

## 1. Visão geral

Plataforma SaaS multiempresa (multi-tenant) que expõe um assistente pessoal/empresarial inteiramente operado por mensagens do WhatsApp. Cada **empresa** (tenant) tem um ou mais números WhatsApp conectados; cada **usuário final** conversa com o número e é resolvido para um `User` dentro do `Tenant` correto.

Princípios:

- **Clean Architecture + DDD**: cada módulo de domínio (`agenda`, `finance`, `crm`, ...) é isolado em `domain / application / infrastructure / presentation`, sem vazamento de detalhes de framework para a camada de regras de negócio.
- **Modular monolith → microsserviços sob demanda**: o backend nasce como monolito modular NestJS (deploy único, baixo custo operacional) com fronteiras de módulo rígidas. Módulos de alto volume/latência distinta (ex: `whatsapp-gateway`, `ai-worker`, `transcription-worker`) podem ser extraídos para serviços próprios sem reescrever regra de negócio, porque já são dependidos via interface + fila.
- **Tudo assíncrono por padrão**: toda ação custosa (IA, transcrição, geração de figurinha, envio de mensagem) passa por fila BullMQ — o webhook do WhatsApp responde em <200ms e processa em background.
- **Multi-tenant desde o dia 1**: toda tabela de domínio carrega `companyId`; isolamento reforçado por Postgres Row Level Security + guard de aplicação (defesa em profundidade).

## 2. Diagrama de componentes

```mermaid
flowchart TB
    subgraph Meta["Meta / WhatsApp Cloud API"]
        WA[WhatsApp Business Number]
    end

    subgraph Edge["Edge / Ingress"]
        ALB[AWS ALB / API Gateway]
    end

    subgraph API["NestJS API (apps/api)"]
        WH[Webhook Controller]
        REST[REST Controllers]
        AuthMod[Auth Module]
        Router[Intent Router / NLU]
    end

    subgraph Queues["Redis + BullMQ"]
        QInbound[queue: inbound-messages]
        QOutbound[queue: outbound-messages]
        QAI[queue: ai-jobs]
        QSticker[queue: sticker-jobs]
        QTranscribe[queue: transcription-jobs]
        QReminder[queue: reminders]
        QAutomation[queue: automations]
    end

    subgraph Workers["Worker Processes (escaláveis horizontalmente)"]
        WInbound[Inbound Processor]
        WAI[AI Worker]
        WSticker[Sticker Worker - sharp/ffmpeg]
        WTranscribe[Transcription Worker - Whisper API]
        WScheduler[Scheduler - cron de lembretes/automações]
        WOutbound[Outbound Sender]
    end

    subgraph Data["Dados"]
        PG[(PostgreSQL)]
        Redis[(Redis - cache + sessão)]
        S3[(S3 - mídia: áudio, imagem, figurinha)]
    end

    subgraph External["Serviços Externos"]
        LLM[LLM Provider - Claude API]
        STT[Speech-to-Text - Whisper]
    end

    subgraph Web["Painel Web (apps/web)"]
        Angular[Angular 20 + PrimeNG]
    end

    WA -- webhook HTTPS --> ALB --> WH
    WH -- enfileira --> QInbound
    QInbound --> WInbound
    WInbound -- classifica intenção --> Router
    Router -- comando de domínio --> API
    WInbound -- mídia bruta --> S3
    WInbound --> QAI & QSticker & QTranscribe & QReminder

    WAI <--> LLM
    WTranscribe <--> STT
    WSticker --> S3

    QOutbound --> WOutbound -- envia resposta --> WA

    API --> PG
    API --> Redis
    Workers --> PG
    Workers --> Redis

    Angular -- REST/JWT --> ALB --> REST
    REST --> AuthMod
    AuthMod --> PG
```

## 3. Fluxo de mensagem (entrada → resposta)

```mermaid
sequenceDiagram
    participant U as Usuário (WhatsApp)
    participant Meta as WhatsApp Cloud API
    participant WH as Webhook Controller
    participant Q as Fila inbound-messages
    participant W as Inbound Worker
    participant NLU as Intent Router (regra + LLM)
    participant Dom as Módulo de Domínio (ex: Agenda)
    participant DB as PostgreSQL
    participant Out as Fila outbound-messages
    participant Sender as Outbound Worker

    U->>Meta: "Lembre-me de pagar o aluguel dia 10 às 08:00"
    Meta->>WH: POST /webhooks/whatsapp (HMAC assinado)
    WH->>WH: valida assinatura + idempotência (messageId)
    WH->>Q: enqueue(payload)
    WH-->>Meta: 200 OK (<200ms)
    Q->>W: processa job
    W->>W: resolve tenant + usuário pelo número
    W->>NLU: classifica intenção
    NLU-->>W: { intent: "reminder.create", entities: {...} }
    W->>Dom: ReminderService.create(dto)
    Dom->>DB: INSERT reminder + schedule
    Dom-->>W: confirmação
    W->>Out: enqueue(resposta formatada)
    Out->>Sender: processa
    Sender->>Meta: POST /messages (resposta)
    Meta->>U: "✅ Lembrete criado: pagar o aluguel, 10/dia às 08:00"
```

## 4. Multi-tenancy

- Cada `Company` (tenant) possui N `WhatsappNumber`. O webhook resolve `companyId` pelo número de destino (`phone_number_id` do payload Meta).
- Cada `User` é único por `(companyId, phoneNumber)` — o mesmo número de telefone pode existir em tenants diferentes (ex: a mesma pessoa é cliente de duas empresas que usam a plataforma).
- Isolamento em duas camadas:
  1. **Aplicação**: `TenantGuard` injeta `companyId` no `RequestContext` (AsyncLocalStorage) a partir do JWT (painel web) ou do número resolvido (webhook); todo repositório Prisma filtra implicitamente por esse `companyId` via middleware do Prisma Client.
  2. **Banco**: Row Level Security (RLS) no Postgres como última linha de defesa contra bug de aplicação — policy `USING (company_id = current_setting('app.current_company_id')::uuid)`.

## 5. Estrutura de pastas (apps/api)

```
apps/api/src/
├── main.ts
├── app.module.ts
├── common/
│   ├── decorators/        # @CurrentUser, @CurrentTenant, @Public
│   ├── filters/           # GlobalExceptionFilter
│   ├── guards/            # JwtAuthGuard, TenantGuard, RolesGuard, RateLimitGuard
│   ├── interceptors/      # LoggingInterceptor, TransformInterceptor
│   ├── middleware/        # RequestContext (AsyncLocalStorage)
│   └── pipes/             # ZodValidationPipe
├── infra/
│   ├── prisma/            # PrismaService, middleware multi-tenant
│   ├── redis/             # RedisModule
│   ├── queue/             # BullMQ module + queue tokens
│   ├── storage/           # S3 client (mídia)
│   ├── logger/            # Winston + Loki transport
│   └── config/            # validação de env (Zod) por domínio
└── modules/
    ├── auth/
    ├── companies/
    ├── users/
    ├── whatsapp/           # gateway, providers/, webhook, intent-router
    ├── stickers/
    ├── agenda/
    ├── reminders/
    ├── tasks/
    ├── finance/
    ├── transcription/
    ├── ai/
    ├── notes/
    ├── crm/
    └── automations/
```

Cada módulo segue o padrão:

```
modules/<nome>/
├── domain/              # entidades, value objects, regras puras (sem framework)
├── application/         # use-cases / services, DTOs, ports (interfaces)
├── infrastructure/       # implementação dos ports (Prisma repo, providers externos)
└── presentation/         # controllers REST + (quando aplicável) handlers de intent do WhatsApp
```

## 6. Providers de WhatsApp (abstração anti-vendor-lock-in)

```mermaid
classDiagram
    class WhatsappProviderPort {
        <<interface>>
        +sendText(to, body)
        +sendTemplate(to, template, params)
        +sendMedia(to, mediaUrl, type)
        +downloadMedia(mediaId)
        +verifyWebhookSignature(payload, signature)
    }
    class MetaCloudApiProvider
    class TwilioProvider
    class BaileysProvider

    WhatsappProviderPort <|.. MetaCloudApiProvider
    WhatsappProviderPort <|.. TwilioProvider
    WhatsappProviderPort <|.. BaileysProvider
```

A escolha atual de produção é **Meta Cloud API direta** (zero risco de banimento, canal oficial). A interface permite plugar um BSP (Twilio/360dialog) por tenant no futuro sem tocar em regra de negócio — útil para clientes enterprise que já têm conta com outro BSP.

## 7. Intent Router (NLU)

Pipeline híbrido para baixo custo e baixa latência:

1. **Regras determinísticas** (regex/keywords) para comandos explícitos (`/sticker`, `/fig`, "anota isso") — resolve ~40% dos casos sem chamar LLM.
2. **Function calling via LLM** (Claude) para linguagem natural ambígua ("lembra de pagar o aluguel dia 10 às 8") — o modelo extrai `{ intent, entities }` com schema JSON estrito (tool use), nunca texto livre interpretado manualmente.
3. **Contexto conversacional**: últimas N mensagens do usuário + estado da sessão (ex: "está no meio de um fluxo de criação de tarefa") ficam em Redis com TTL, para permitir diálogos de múltiplos turnos ("Para quando?" → "amanhã às 9h").

## 8. Observabilidade

- **Logs**: Winston estruturado (JSON) → Loki, correlacionado por `requestId`/`messageId`.
- **Métricas**: Prometheus via `@willsoto/nestjs-prometheus` — latência por endpoint, profundidade de fila BullMQ, taxa de erro por módulo, custo de tokens LLM por tenant.
- **Dashboards**: Grafana (latência p50/p95/p99, filas, erros, custo por tenant/módulo).
- **Tracing**: OpenTelemetry (futuro, pós-100k usuários) para rastrear webhook → fila → worker → resposta.

## 9. Escalabilidade horizontal

- API stateless (sessão em Redis) → réplicas atrás do ALB, autoscale por CPU/RPS (HPA no K8s).
- Workers BullMQ escalam independentemente por fila (ex: `ai-jobs` recebe mais réplicas que `sticker-jobs` em horário de pico).
- PostgreSQL: réplica de leitura para relatórios/dashboards pesados (financeiro, CRM) sem competir com a fila de escrita transacional.
- Redis Cluster a partir do estágio "100k usuários" (ver [roadmap.md](roadmap.md)).
