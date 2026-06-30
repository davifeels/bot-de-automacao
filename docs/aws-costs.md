# Estimativa de Custos AWS

Valores aproximados (us-east-1 / sa-east-1), referência para planejamento — não substitui cotação via AWS Pricing Calculator antes de comprometer budget.

## MVP (0-1.000 usuários ativos)

| Recurso | Especificação | Custo/mês (USD) |
|---|---|---|
| ECS Fargate (API) | 1 task, 0.5 vCPU / 1GB | ~15 |
| ECS Fargate (Workers) | 1 task, 0.5 vCPU / 1GB | ~15 |
| RDS PostgreSQL | `db.t4g.small`, single-AZ | ~25 |
| ElastiCache Redis | `cache.t4g.micro` | ~12 |
| S3 | <50GB mídia + lifecycle 30d | ~3 |
| ALB | 1 load balancer | ~18 |
| CloudWatch/Logs | básico | ~5 |
| **Total estimado** | | **~93/mês** |

LLM/STT (custo variável, fora da infra): a definir por volume de tokens/minutos transcritos — estimar ~US$0,01-0,03 por interação de IA, ~US$0,006/min de transcrição.

## 100 mil usuários (estágio 1 do roadmap)

| Recurso | Especificação | Custo/mês (USD) |
|---|---|---|
| ECS Fargate (API) | 2-10 tasks autoscale, 1 vCPU / 2GB | ~250 |
| ECS Fargate (Workers) | 2-15 tasks autoscale, distribuídas por fila | ~500 |
| RDS PostgreSQL | `db.r6g.large` Multi-AZ + 1 read replica | ~600 |
| ElastiCache Redis | `cache.r6g.large`, replicado | ~250 |
| S3 + CloudFront | mídia + entrega de figurinhas | ~80 |
| ALB | | ~25 |
| RDS Proxy | connection pooling | ~50 |
| CloudWatch/Prometheus/Grafana | (Grafana self-host em EC2 pequena ou Grafana Cloud free/paid) | ~60 |
| **Total estimado infra** | | **~1.800-2.200/mês** |

Custo de IA neste estágio passa a ser a linha dominante (estimar com base em mensagens/mês × custo médio por interação) — recomenda-se dashboard de custo por tenant desde o início para precificar plano Enterprise com margem real.

## 1 milhão de usuários (estágio 2 do roadmap)

| Recurso | Especificação | Custo/mês (USD), ordem de grandeza |
|---|---|---|
| EKS (compute workers + API) | mix on-demand + spot, autoscaling agressivo | ~6.000-9.000 |
| Aurora PostgreSQL | cluster Multi-AZ + réplicas de leitura, particionamento | ~3.000-4.500 |
| Redis Cluster (sharded) | múltiplos shards, multi-AZ | ~1.500-2.500 |
| S3 + CloudFront (multi-região) | | ~600 |
| Observabilidade (OTel + Grafana Cloud/self-host robusto) | | ~500 |
| Data transfer / NAT / misc | | ~800 |
| **Total estimado infra** | | **~13.000-18.000/mês** |

Nesta escala, negociar **Savings Plans / Reserved Instances** (redução de 30-50% em compute previsível) e revisar uso de spot instances para workers tolerantes a falha (sticker/transcription) é obrigatório para manter a margem do roadmap (<10% de infra sobre receita).

## Observações

- Estes números **não incluem** custo de LLM/STT, que escala linearmente com uso e deve ser modelado separadamente por tenant para precificação de planos (ver [business.md](business.md)).
- Reserved/Savings Plans, free tier do primeiro ano e descontos de volume não foram considerados — são alavancas de otimização adicionais, não premissas do cálculo base.
