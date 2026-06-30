/** Nomes das filas BullMQ — centralizados para evitar strings mágicas espalhadas pelos módulos. */
export const QUEUES = {
  INBOUND_MESSAGES: 'inbound-messages',
  OUTBOUND_MESSAGES: 'outbound-messages',
  AI_JOBS: 'ai-jobs',
  STICKER_JOBS: 'sticker-jobs',
  TRANSCRIPTION_JOBS: 'transcription-jobs',
  REMINDERS: 'reminders',
  AUTOMATIONS: 'automations',
} as const;

export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];
