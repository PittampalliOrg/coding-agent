import { AsyncLocalStorage } from 'node:async_hooks';

export type LogLevel = 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  name: string;
  message: string;
  requestId?: string;
  metadata?: Record<string, unknown>;
}

const requestIdStore = new AsyncLocalStorage<string>();

export function runWithRequestId(requestId: string, fn: () => void | Promise<void>): Promise<void> {
  return requestIdStore.run(requestId, fn) as Promise<void>;
}

export function createLogger(name: string) {
  function log(level: LogLevel, message: string, metadata?: Record<string, unknown>): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      name,
      message,
      ...(requestIdStore.getStore() !== undefined && { requestId: requestIdStore.getStore() }),
      ...(metadata !== undefined && { metadata }),
    };
    process.stdout.write(JSON.stringify(entry) + '\n');
  }

  return {
    info(message: string, metadata?: Record<string, unknown>): void {
      log('info', message, metadata);
    },
    warn(message: string, metadata?: Record<string, unknown>): void {
      log('warn', message, metadata);
    },
    error(message: string, metadata?: Record<string, unknown>): void {
      log('error', message, metadata);
    },
  };
}
