export async function withRetry(operation, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try { return await operation(); } catch (error) { lastError = error; await new Promise((r) => setTimeout(r, 250 * attempt)); }
  }
  throw lastError;
}
