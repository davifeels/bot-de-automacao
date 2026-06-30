# API REST — Visão Geral

Documentação interativa completa via Swagger em `/docs` (gerada a partir dos decorators `@nestjs/swagger` em cada controller). Este documento lista a superfície de endpoints por módulo.

Base URL: `https://api.<dominio>/v1`. Autenticação: `Authorization: Bearer <accessToken>`, exceto rotas marcadas `@Public`.

## Auth
| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` | cria company + usuário owner |
| POST | `/auth/login` | autentica, retorna access + refresh token |
| POST | `/auth/refresh` | rotaciona refresh token |
| POST | `/auth/logout` | revoga refresh token atual |
| POST | `/auth/logout-all` | revoga todas as sessões do usuário |

## Companies
| Método | Rota | Descrição |
|---|---|---|
| GET | `/companies/me` | dados da empresa do usuário autenticado |
| PATCH | `/companies/me` | atualiza dados/configurações da empresa |
| GET | `/companies/me/whatsapp-numbers` | lista números conectados |
| POST | `/companies/me/whatsapp-numbers` | conecta novo número (Cloud API) |

## Users
| Método | Rota | Descrição |
|---|---|---|
| GET | `/users` | lista usuários da company (paginado) |
| POST | `/users` | convida/cria usuário (painel) |
| GET | `/users/:id` | detalhe |
| PATCH | `/users/:id` | atualiza papel/dados |
| DELETE | `/users/:id` | desativa usuário |

## WhatsApp
| Método | Rota | Descrição |
|---|---|---|
| GET | `/webhooks/whatsapp` | handshake de verificação (Meta) — `@Public` |
| POST | `/webhooks/whatsapp` | recebe eventos (mensagens, status) — `@Public`, validado por HMAC |
| GET | `/conversations/:userId/messages` | histórico (painel) |

## Agenda (Events)
| Método | Rota | Descrição |
|---|---|---|
| GET | `/events` | lista (filtros: período, categoria) |
| POST | `/events` | cria compromisso |
| GET | `/events/:id` | detalhe |
| PATCH | `/events/:id` | edita |
| DELETE | `/events/:id` | exclui |

## Reminders
| Método | Rota | Descrição |
|---|---|---|
| GET | `/events/:eventId/reminders` | lista lembretes de um evento |
| POST | `/events/:eventId/reminders` | adiciona lembrete (ex: "15 min antes") |
| DELETE | `/reminders/:id` | remove lembrete |

## Tasks
| Método | Rota | Descrição |
|---|---|---|
| GET | `/tasks` | lista (filtros: status, prioridade) |
| POST | `/tasks` | cria tarefa |
| PATCH | `/tasks/:id` | edita / conclui / cancela |
| DELETE | `/tasks/:id` | exclui |

## Finance
| Método | Rota | Descrição |
|---|---|---|
| GET | `/transactions` | lista (filtros: período, categoria, tipo) |
| POST | `/transactions` | registra entrada/saída |
| PATCH | `/transactions/:id` | edita |
| DELETE | `/transactions/:id` | exclui |
| GET | `/finance/reports/daily` `/weekly` `/monthly` | relatórios agregados |
| GET | `/finance/budget-goals` / `POST` | metas financeiras |

## Transcription
| Método | Rota | Descrição |
|---|---|---|
| POST | `/transcriptions` | dispara transcrição de um `MediaAsset` (uso interno, normalmente via WhatsApp) |
| GET | `/transcriptions/:id` | resultado (texto, resumo, tópicos, tarefas extraídas) |

## AI
| Método | Rota | Descrição |
|---|---|---|
| POST | `/ai/summarize` | resume texto |
| POST | `/ai/translate` | traduz mensagem |
| POST | `/ai/proofread` | corrige português |
| POST | `/ai/ask` | pergunta livre com memória contextual |

## Notes
| Método | Rota | Descrição |
|---|---|---|
| GET | `/notes` | lista / busca (`?q=`) |
| POST | `/notes` | cria nota |
| DELETE | `/notes/:id` | exclui |

## CRM (Clients)
| Método | Rota | Descrição |
|---|---|---|
| GET | `/clients` | lista (paginado, busca) |
| POST | `/clients` | cadastra cliente |
| GET | `/clients/:id` | detalhe + histórico |
| PATCH | `/clients/:id` | edita |
| POST | `/clients/:id/interactions` | registra follow-up/observação |

## Stickers
| Método | Rota | Descrição |
|---|---|---|
| POST | `/stickers` | converte mídia recebida em figurinha (uso interno via fila) |
| GET | `/sticker-packs` | lista pacotes do usuário |
| POST | `/sticker-packs` | cria pacote personalizado |

## Automations
| Método | Rota | Descrição |
|---|---|---|
| GET | `/automations` | lista regras |
| POST | `/automations` | cria regra (ex: "bom dia automático 07:00") |
| PATCH | `/automations/:id` | ativa/desativa/edita |
| DELETE | `/automations/:id` | remove |
| GET | `/automations/:id/runs` | histórico de execuções |

## Painel — Estatísticas / Logs
| Método | Rota | Descrição |
|---|---|---|
| GET | `/dashboard/stats` | KPIs agregados da company |
| GET | `/audit-logs` | trilha de auditoria (paginado, filtros) |

## Convenções

- Paginação: `?page=1&pageSize=20`, resposta `{ data, meta: { total, page, pageSize } }`.
- Erros: formato RFC7807-like, `{ statusCode, error, message, requestId }`.
- Todas as rotas autenticadas são automaticamente restritas ao `companyId` do token — nunca aceitam `companyId` no body/query.
