# Banco de Dados — DER e Estratégia

Schema completo em [apps/api/prisma/schema.prisma](../apps/api/prisma/schema.prisma). Este documento explica o modelo conceitual.

## 1. DER (visão consolidada)

```mermaid
erDiagram
    COMPANY ||--o{ USER : possui
    COMPANY ||--o{ WHATSAPP_NUMBER : possui
    COMPANY ||--o{ SUBSCRIPTION : possui
    COMPANY ||--o{ AUDIT_LOG : gera

    USER ||--o{ REFRESH_TOKEN : possui
    USER ||--o{ EVENT : cria
    USER ||--o{ TASK : cria
    USER ||--o{ NOTE : cria
    USER ||--o{ TRANSACTION : registra
    USER ||--o{ CLIENT : gerencia
    USER ||--o{ CONVERSATION_MESSAGE : envia
    USER ||--o{ STICKER_PACK : cria
    USER }o--|| COMPANY : pertence

    EVENT ||--o{ REMINDER : possui
    EVENT }o--|| CATEGORY : classificado_em

    TASK }o--|| CATEGORY : classificado_em

    TRANSACTION }o--|| FINANCE_CATEGORY : classificado_em
    TRANSACTION }o--o| BUDGET_GOAL : impacta

    CLIENT ||--o{ CLIENT_INTERACTION : possui
    CLIENT }o--|| USER : pertence_a

    CONVERSATION_MESSAGE }o--|| WHATSAPP_NUMBER : recebida_em
    CONVERSATION_MESSAGE ||--o| MEDIA_ASSET : referencia

    AUTOMATION_RULE }o--|| COMPANY : pertence
    AUTOMATION_RULE ||--o{ AUTOMATION_RUN : executa

    STICKER_PACK ||--o{ STICKER : contem
```

## 2. Estratégia de multi-tenancy

- Toda tabela de domínio (exceto tabelas globais como `Plan`) tem coluna `companyId` (FK indexada).
- Índice composto `(companyId, <campo de busca frequente>)` em todas as tabelas de alto volume (`Event`, `Transaction`, `Task`, `ConversationMessage`).
- Row Level Security no Postgres: policy por tabela usando `current_setting('app.current_company_id')`, setado pela `PrismaService` no início de cada request via `SET LOCAL`.
- `User.phoneNumber` é único por `(companyId, phoneNumber)`, não globalmente — permite o mesmo telefone em tenants diferentes.

## 3. Índices críticos

| Tabela | Índice | Motivo |
|---|---|---|
| `User` | `(companyId, phoneNumber)` único | lookup do webhook a cada mensagem recebida |
| `Event` | `(userId, startAt)` | listagem de agenda por período |
| `Reminder` | `(remindAt, status)` | scheduler varre lembretes pendentes |
| `Transaction` | `(userId, occurredAt)` | relatórios financeiros por período |
| `ConversationMessage` | `(userId, createdAt)` | memória contextual (últimas N mensagens) |
| `Task` | `(userId, status, priority)` | listagem de pendências |
| `Client` | `(companyId, phoneNumber)` | busca de cliente no CRM |
| `AuditLog` | `(companyId, createdAt)` | trilha de auditoria por período |

## 4. Migrations

Geradas via Prisma Migrate (`npx prisma migrate dev`). Cada módulo novo adiciona sua migration incrementalmente — nunca editar uma migration já aplicada em produção; sempre criar uma nova.

```bash
npx prisma migrate dev --name add_finance_module
npx prisma migrate deploy   # produção (CI/CD)
```

## 5. Retenção e LGPD

- `MediaAsset` (áudios, imagens recebidas) expira em S3 via lifecycle policy (30 dias) após processamento, salvo se o usuário salvar explicitamente (ex: nota com anexo).
- `ConversationMessage` (memória contextual) tem retenção configurável por tenant (default 90 dias) — job de limpeza (`WCleanupOldMessages`) roda diariamente.
- Endpoint de exportação/exclusão de dados pessoais (`DELETE /me/data`) para conformidade LGPD/GDPR.
