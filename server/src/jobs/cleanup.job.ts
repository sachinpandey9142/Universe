export function startCleanupJob() {
  const interval = setInterval(() => {
    void interval;
  }, 1000 * 60 * 60 * 24);

  return () => clearInterval(interval);
}
