// grammY on Node uses a polyfilled signal. Bridge it to Node's native fetch
// to preserve cancellation without using node-fetch v2's legacy URL parser.
export async function telegramFetch(url: string | URL, options: RequestInit) {
  const { signal, ...request } = options;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  else signal?.addEventListener("abort", cancel, { once: true });
  try {
    const response = await globalThis.fetch(url, { ...request, signal: controller.signal, redirect: "error", cache: "no-store" });
    // The grammY client only consumes json(). Keep timeouts active through body reads.
    const data: unknown = await response.json();
    return { json: async () => data };
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
}
