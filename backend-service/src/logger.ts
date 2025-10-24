import pino from 'pino';
import { trace, context, Baggage } from '@opentelemetry/api';

// Создаем logger с красивым выводом для development
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  // В production будет JSON, в dev - pretty
  transport: process.env.NODE_ENV !== 'production' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  } : undefined,
});

// Вспомогательная функция для извлечения traceId, spanId и baggage
export function getTraceContext() {
  const span = trace.getActiveSpan();
  const spanContext = span?.spanContext();
  
  // Получаем baggage из текущего контекста
  const baggage = context.active().getValue(Symbol.for('OpenTelemetry Baggage API Context Key')) as Baggage | undefined;
  const baggageObj: Record<string, string> = {};
  
  if (baggage) {
    baggage.getAllEntries().forEach(([key, entry]) => {
      baggageObj[key] = entry.value;
    });
  }

  return {
    traceId: spanContext?.traceId || 'no-trace',
    spanId: spanContext?.spanId || 'no-span',
    baggage: Object.keys(baggageObj).length > 0 ? baggageObj : undefined,
  };
}

// Обертка над logger, которая автоматически добавляет trace context
export const log = {
  info: (message: string, data?: any) => {
    const traceContext = getTraceContext();
    logger.info({ ...traceContext, ...data }, message);
  },
  error: (message: string, error?: any, data?: any) => {
    const traceContext = getTraceContext();
    logger.error({ ...traceContext, error: error?.message || error, ...data }, message);
  },
  warn: (message: string, data?: any) => {
    const traceContext = getTraceContext();
    logger.warn({ ...traceContext, ...data }, message);
  },
  debug: (message: string, data?: any) => {
    const traceContext = getTraceContext();
    logger.debug({ ...traceContext, ...data }, message);
  },
};

export default log;
