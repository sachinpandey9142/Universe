export const logger = {
  info(message: string, meta?: unknown) {
    console.info(`[CampusHub] ${message}`, meta ?? '');
  },
  warn(message: string, meta?: unknown) {
    console.warn(`[CampusHub] ${message}`, meta ?? '');
  },
  error(message: string, meta?: unknown) {
    console.error(`[CampusHub] ${message}`, meta ?? '');
  },
};
