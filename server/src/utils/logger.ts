export const logger = {
  info(message: string, meta?: unknown) {
    console.info(`[uniVerse] ${message}`, meta ?? '');
  },
  warn(message: string, meta?: unknown) {
    console.warn(`[uniVerse] ${message}`, meta ?? '');
  },
  error(message: string, meta?: unknown) {
    console.error(`[uniVerse] ${message}`, meta ?? '');
  },
};
