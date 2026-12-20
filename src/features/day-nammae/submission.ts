// Only the public ID goes into the application, logs and analytics. The
// preimage stays in the open form and is sent only to the receipt endpoint.
function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function receiptRequestId(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return `cdn-${hex(new Uint8Array(digest))}`;
}

export type Submission = { clientRequestId: string; token: string };

export async function createSubmission(): Promise<Submission> {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  return { clientRequestId: await receiptRequestId(token), token };
}
