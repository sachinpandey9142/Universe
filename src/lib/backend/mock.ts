export const mockRealtimeDelay = 240;

export async function withLatency<T>(value: T, delay = mockRealtimeDelay) {
  return new Promise<T>((resolve) => setTimeout(() => resolve(value), delay));
}
