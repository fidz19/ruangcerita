export async function readLimitedJson(request: Request, maxBytes: number): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length"));
  if (contentLength > maxBytes) throw new RangeError("Request body is too large.");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing request body.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new RangeError("Request body is too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function selfCheck() {
  const valid = await readLimitedJson(new Request("http://localhost", {
    method: "POST",
    body: JSON.stringify({ ok: true }),
    headers: { "content-type": "application/json" },
  }), 32) as { ok: boolean };
  if (!valid.ok) throw new Error("JSON body parsing check failed.");
  try {
    await readLimitedJson(new Request("http://localhost", { method: "POST", body: "12345" }), 4);
    throw new Error("Oversized body check failed.");
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
  }
}

if (process.env.NODE_ENV === "test") void selfCheck();
