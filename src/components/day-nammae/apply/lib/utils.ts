export function createRandomIdSuffix() {
  const fallbackSuffix = Math.random().toString(36).slice(2, 10);

  try {
    const cryptoObject = globalThis.crypto;
    if (typeof cryptoObject?.randomUUID === "function") {
      return cryptoObject.randomUUID().slice(0, 8);
    }

    if (typeof cryptoObject?.getRandomValues === "function") {
      const bytes = cryptoObject.getRandomValues(new Uint8Array(4));
      return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    }
  } catch {
    return fallbackSuffix;
  }

  return fallbackSuffix;
}

export function createClientRequestId() {
  return `cdn-${Date.now()}-${createRandomIdSuffix()}`;
}

export function getCookieValue(name: string) {
  if (typeof document === "undefined") {
    return "";
  }

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);

  if (parts.length !== 2) {
    return "";
  }

  return parts.pop()?.split(";").shift()?.trim() || "";
}

export function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
