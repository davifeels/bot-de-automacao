-- Row Level Security — defesa em profundidade complementar ao filtro da aplicação.
-- Aplicar após cada migration que crie/altere tabela com coluna company_id.
-- Exemplo para a tabela `events`; replicar o padrão para as demais tabelas com company_id
-- (diretamente ou via join, conforme o caso de cada módulo).

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_events ON events
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = events.user_id
        AND users.company_id = current_setting('app.current_company_id', true)::uuid
    )
  );

-- Tabelas com company_id direto (ex: whatsapp_numbers, automation_rules, audit_logs):
-- ALTER TABLE whatsapp_numbers ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation_whatsapp_numbers ON whatsapp_numbers
--   USING (company_id = current_setting('app.current_company_id', true)::uuid);
