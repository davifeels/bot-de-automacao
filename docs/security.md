# Segurança da Informação

## 1. Autenticação e sessão

- **JWT de acesso**: vida curta (15 min), assinado com RS256 (par de chaves, não secret simétrico — permite rotação e verificação distribuída sem expor a chave privada aos serviços que só validam).
- **Refresh Token**: vida longa (30 dias), opaco (UUID v4 aleatório), armazenado **hasheado** (SHA-256) na tabela `RefreshToken` — nunca em texto plano. Rotação a cada uso (refresh token reuse detection: se um token já usado for reapresentado, todas as sessões do usuário são revogadas — indício de roubo de token).
- Sessão do painel web via refresh token em cookie `httpOnly`, `secure`, `sameSite=strict`. Access token em memória (não em localStorage, mitiga XSS).

## 2. Criptografia

- **Em trânsito**: TLS 1.2+ obrigatório (ALB termina TLS, redirect 80→443).
- **Em repouso**: campos sensíveis (ex: tokens de provider externo, dados financeiros sensíveis se aplicável) criptografados com **AES-256-GCM** a nível de aplicação antes de persistir (`EncryptionService` em `infra/crypto`), chave mestra gerenciada via AWS KMS / Secrets Manager — nunca em variável de ambiente em produção.
- Senhas de usuários do painel web: `bcrypt` (cost 12), nunca reversível.

## 3. Proteção contra injeção

- **SQL Injection**: Prisma Client usa prepared statements para todas as queries — nenhuma concatenação de SQL bruto é permitida no código (`$queryRawUnsafe` banido via lint rule customizada).
- **XSS**: painel Angular escapa output por padrão (`DomSanitizer` só usado com allowlist explícita); API nunca reflete HTML não sanitizado; `helmet` configurado com CSP estrita.
- **Validação de entrada**: todo DTO validado com `class-validator`/Zod antes de tocar a camada de aplicação — webhook do WhatsApp também valida payload contra schema antes de enfileirar.

## 4. Rate limiting e anti-spam

- `@nestjs/throttler` por IP nos endpoints REST públicos (login, signup, webhook).
- Rate limit **por usuário do WhatsApp** (não só por IP, já que o tráfego vem da Meta): janela deslizante em Redis, ex. máx. 20 mensagens/minuto por `userId` — acima disso, mensagens são descartadas com resposta "aguarde um momento" e contador de strikes.
- Detecção de spam/flood: se um número excede o limite repetidamente, é colocado em `cooldown` automático (configurável por tenant) e gera alerta de auditoria.

## 5. Webhook do WhatsApp

- Validação obrigatória de assinatura HMAC-SHA256 (`X-Hub-Signature-256`) contra o `app secret` da Meta antes de processar qualquer payload.
- Idempotência por `messageId` (chave única em Redis com TTL de 24h) — reentrega da Meta não duplica processamento.
- Verificação do `hub.verify_token` no handshake inicial (`GET /webhooks/whatsapp`).

## 6. Autorização

- RBAC no painel web: `Owner`, `Admin`, `Operator`, `Viewer` por tenant, validado via `RolesGuard` + `@Roles()` decorator.
- `TenantGuard` garante que nenhuma query cruza `companyId` — reforçado por Row Level Security no Postgres (defesa em profundidade, ver [database.md](database.md)).

## 7. Auditoria

- Tabela `AuditLog` registra: ator (`userId`/`system`), ação, entidade afetada, diff (antes/depois quando aplicável), IP, timestamp — para toda mutação sensível (login, alteração de permissão, exclusão de dados, alteração de plano/billing).
- Logs estruturados (Winston → Loki) retidos por 90 dias mínimo, correlacionados por `requestId`.

## 8. Segredos e configuração

- Nenhum segredo em código ou `.env` versionado — `.env.example` documenta as chaves, valores reais via AWS Secrets Manager injetados como env vars no ECS/K8s.
- Rotação de chaves JWT (RS256) e do app secret da Meta documentada em runbook operacional, com janela de sobreposição (`kid` no header do JWT permite múltiplas chaves válidas simultaneamente durante rotação).

## 9. Checklist OWASP Top 10 (mapeamento)

| Risco | Mitigação |
|---|---|
| A01 Broken Access Control | TenantGuard + RLS + RolesGuard |
| A02 Cryptographic Failures | AES-256-GCM em repouso, TLS 1.2+, KMS |
| A03 Injection | Prisma prepared statements, validação Zod/class-validator |
| A04 Insecure Design | Threat modeling por módulo, rate limit por design |
| A05 Security Misconfiguration | Helmet, CSP, secrets via KMS, infra como código |
| A06 Vulnerable Components | Dependabot + `npm audit` no CI |
| A07 Identification/Auth Failures | JWT curto + refresh rotation + reuse detection |
| A08 Software/Data Integrity | Assinatura de webhook, lockfile, CI com checksum de imagem Docker |
| A09 Logging/Monitoring Failures | Winston/Loki + Prometheus/Grafana + AuditLog |
| A10 SSRF | Allowlist de domínios para download de mídia externa |
