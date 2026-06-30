# Estratégia de Negócio e Monetização

## 1. Posicionamento

Assistente pessoal/empresarial "onde o usuário já está" — sem app novo para instalar, sem fricção de onboarding. Dois públicos:

- **B2C (pessoa física)**: organização pessoal — agenda, lembretes, finanças, figurinhas.
- **B2B (pequenas/médias empresas)**: CRM leve + automações + atendimento, vendido como "seu assistente de WhatsApp para o time".

## 2. Modelo de monetização

Assinatura recorrente (SaaS), com uso de IA/transcrição como custo variável controlado por limites de plano.

| Plano | Preço (mensal) | Público | Limites |
|---|---|---|---|
| **Free** | R$ 0 | aquisição/viral | 50 mensagens IA/mês, 20 figurinhas/mês, 1 número compartilhado da plataforma, sem CRM |
| **Pessoal** | R$ 19,90 | B2C | mensagens IA ilimitadas (fair use), figurinhas ilimitadas, agenda/lembretes/tarefas/finanças completos, transcrição até 60 min/mês |
| **Profissional** | R$ 59,90/usuário | autônomos, freelancers | tudo do Pessoal + CRM (até 500 clientes), automações, número WhatsApp dedicado |
| **Empresarial** | a partir de R$ 299/mês | times pequenos/médios | multiusuário por empresa, CRM ilimitado, automações avançadas, painel web completo, SLA, suporte prioritário |
| **Enterprise** | sob consulta | grandes contas | múltiplos números, SSO, contrato de SLA, BSP dedicado, customizações |

Custo variável (LLM/transcrição) é repassado via limites por plano, não cobrado à parte — simplifica a percepção de preço; overage além do fair-use gera upsell automático (mensagem no próprio WhatsApp: "você atingiu seu limite de IA este mês, fazer upgrade?").

## 3. Aquisição

- **Viral por figurinhas**: a figurinha gerada carrega marca d'água discreta + CTA ("crie a sua: wa.me/..."). Maior canal de aquisição orgânica de produtos similares.
- **Indicação**: 1 mês grátis para quem indica e quem é indicado (plano Pessoal).
- **B2B outbound + parcerias com agências/consultorias** que revendem como white-label (módulo CRM + Automações é o gancho).

## 4. Métricas-chave (North Star + suporte)

- North Star: **mensagens processadas com sucesso por usuário ativo semanal** (proxy de hábito formado).
- Suporte: ativação D1 (primeira ação completada), retenção D7/D30, custo de IA por usuário ativo (margem), taxa de conversão Free→Pago, churn mensal por plano.

## 5. Estratégia SaaS

- **Self-service first**: signup, conexão de número e upgrade de plano sem intervenção humana até o tier Empresarial.
- **Land and expand**: usuário entra de graça no pessoal, empresa adota depois de ver o time usando organicamente (motion bottom-up).
- **Multi-tenant nativo** desde o MVP elimina retrabalho de "virar SaaS depois" — custo de infra por tenant é marginal (mesma API, isolamento lógico).
- **Internacionalização planejada** (não MVP): arquitetura de mensagens já preparada para i18n (templates por idioma na tabela `MessageTemplate`), mercado-alvo inicial é Brasil.

## 6. Roadmap de monetização

1. **Fase 1 (0-1k usuários)**: validar ativação e retenção com Free + Pessoal apenas; sem cobrança de cartão automatizada ainda — foco em PMF.
2. **Fase 2 (1k-20k)**: Stripe/Pagar.me para cobrança recorrente, planos Profissional e Empresarial liberados, programa de indicação.
3. **Fase 3 (20k+)**: self-service Enterprise com billing baseado em uso, parcerias de revenda white-label, expansão LatAm.
