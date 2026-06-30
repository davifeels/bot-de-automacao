# Roadmap Técnico de Escalabilidade

## Estágio 0 → MVP (0-1.000 usuários)

**Infra**: 1 task ECS Fargate (API), 1 task worker, RDS Postgres `db.t4g.small`, ElastiCache Redis `cache.t4g.micro`, S3 standard.

**Foco**: validar produto, todos os módulos funcionando end-to-end, sem otimização prematura. Deploy manual via CI/CD simples (GitHub Actions → ECR → ECS).

## Estágio 1 → 0-100 mil usuários

**Gatilhos de mudança**: latência de fila subindo, RDS CPU >60% sustentado, custo de LLM virando linha relevante do P&L.

| Frente | Ação |
|---|---|
| Compute | ECS Fargate com autoscaling (2-10 tasks API, 2-15 tasks workers por fila), HPA equivalente se migrar para EKS |
| Banco | RDS Multi-AZ `db.r6g.large`, read replica para relatórios (finance/CRM), connection pooling via RDS Proxy/PgBouncer |
| Cache/Fila | ElastiCache Redis `cache.r6g.large` em cluster mode desligado (ainda single-shard, replicado) |
| Filas | Filas segregadas por prioridade (`ai-jobs-high`, `ai-jobs-low`) para não bloquear lembretes atrás de geração de figurinha |
| IA | Cache de respostas determinísticas (ex: "que horas são", FAQ) em Redis para reduzir chamadas ao LLM; roteamento por modelo (tarefas simples → modelo menor/mais barato) |
| Observabilidade | Prometheus + Grafana completos, alertas de profundidade de fila e latência de webhook |
| Custo | Negociar tier de preço com BSP/Meta conforme volume; revisar fair-use dos planos Free/Pessoal |

Marco de saída: P99 de resposta do webhook <200ms, P99 de resposta da IA <8s, custo de infra <15% da receita.

## Estágio 2 → 100 mil-1 milhão de usuários

**Gatilhos de mudança**: monolito modular começa a gerar contention de deploy entre times, picos de fila de IA competem com picos de fila de lembretes/agenda.

| Frente | Ação |
|---|---|
| Arquitetura | Extrair `whatsapp-gateway`, `ai-worker` e `transcription-worker` para serviços independentes (já isolados por interface — extração é "cortar e mover", não reescrever) |
| Banco | Particionamento de tabelas de alto volume (`ConversationMessage`, `Transaction`, `AuditLog`) por mês/tenant; considerar Aurora PostgreSQL para failover mais rápido e read scaling |
| Cache/Fila | Redis Cluster (sharded) multi-AZ; filas críticas (lembretes, automações) isoladas em cluster Redis dedicado, separado das filas de IA (alto throughput, menor criticidade de latência) |
| Multi-região | Réplica de leitura em segunda região para tenants enterprise com requisito de latência/residência de dados |
| Plataforma | Migração de ECS para EKS (Kubernetes) para orquestração fina de autoscaling por fila/serviço e custo (spot instances para workers tolerantes a falha) |
| IA | Avaliar fine-tuning/prompt-caching agressivo, modelo próprio leve para classificação de intenção (reduzir dependência/custo do LLM externo nos casos simples) |
| Observabilidade | OpenTelemetry tracing distribuído ponta a ponta, SLOs formais por módulo com error budget |
| Equipe/processo | Squads por domínio (Mensageria, Produtividade/Agenda, Finanças/CRM, Plataforma/Infra), contratos de API entre serviços versionados |

Marco de saída: arquitetura de microsserviços seletiva (não big-bang), capacidade de escalar cada gargalo de forma independente, custo de infra <10% da receita via otimizações de IA e reservas (Savings Plans/Reserved Instances).

## Princípio geral

Nunca migrar de monolito modular para microsserviços por especulação — cada extração é disparada por um gargalo medido (métrica de fila, CPU, contention de deploy), não por "boa prática" abstrata. O design em Clean Architecture garante que essa extração tenha custo baixo quando o gatilho aparecer.
