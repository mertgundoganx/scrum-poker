import 'server-only';
import pino from 'pino';
import { TAGGED_LOG_FIELDS, logTagger } from '@/lib/logTag';

/**
 * Errors as logged: type, message, stack and code, nothing else. When Redis
 * refuses a write, ioredis attaches the whole command to the error (and to
 * each of a failed transaction's `previousErrors`), and its arguments are the
 * room as stored (names, stories, votes): the logs never hold room content,
 * and room codes and participant ids only as tags (see lib/logTag.ts).
 */
function errorWithoutCommand(err: unknown) {
  const { type, message, stack, code } = pino.stdSerializers.err(err as Error) as Record<string, unknown>;
  return { type, message, stack, ...(code !== undefined && { code }) };
}

const tag = logTagger(process.env.ROOM_TOKEN_SECRET ?? '');

const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  serializers: { err: errorWithoutCommand, ...Object.fromEntries(TAGGED_LOG_FIELDS.map(field => [field, tag])) },
  ...(process.env.NODE_ENV !== 'production' && {
    transport: {
      target: 'pino/file',
      options: { destination: 1 }, // stdout
    },
    formatters: {
      level(label) {
        return { level: label };
      },
    },
  }),
});

export default logger;

// Shortcut child loggers for common modules
export const roomLogger = logger.child({ module: 'room' });
export const dbLogger = logger.child({ module: 'db' });
