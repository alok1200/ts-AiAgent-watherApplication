/**
 * fetchWithRetry — wraps `fetch` with exponential backoff.
 *
 * The Open-Meteo APIs occasionally return transient "fetch failed"
 * errors (TLS handshake hiccups, momentary DNS blips). A single
 * retry with a short backoff makes the dashboard feel dramatically
 * more reliable without hiding real errors.
 *
 * Only network-level errors (TypeError "fetch failed", aborts) and
 * 5xx responses are retried. 4xx responses are returned immediately
 * because they represent a real client error.
 */
export async function fetchWithRetry(
  input: string | URL,
  init?: RequestInit,
  options: { retries?: number; baseDelayMs?: number } = {}
): Promise<Response> {
  const { retries = 2, baseDelayMs = 250 } = options;

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(input, init);

      // Retry on 5xx — the upstream service is having a moment.
      if (res.status >= 500 && attempt < retries) {
        await delay(baseDelayMs * Math.pow(2, attempt));
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      // Only retry on network errors (TypeError "fetch failed") or aborts.
      if (attempt < retries) {
        await delay(baseDelayMs * Math.pow(2, attempt));
        continue;
      }
    }
  }

  // All retries exhausted — rethrow the last error so the caller
  // can produce a proper error response.
  throw lastError ?? new Error("fetchWithRetry: all retries exhausted");
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
