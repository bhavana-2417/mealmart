type OrderIdCrypto = {
  randomUUID?: () => string;
  getRandomValues?: (values: Uint8Array) => Uint8Array;
};

export function generateOrderId(cryptoApi: OrderIdCrypto | undefined = globalThis.crypto) {
  try {
    if (typeof cryptoApi?.randomUUID === "function") {
      return `MM-${cryptoApi.randomUUID().replaceAll("-", "").toUpperCase()}`;
    }
  } catch {
    // Continue to the byte-based fallback if randomUUID is present but unavailable.
  }

  let randomPart = "";
  try {
    if (typeof cryptoApi?.getRandomValues === "function") {
      const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
      randomPart = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
    }
  } catch {
    // Some non-secure browser contexts disable Web Crypto APIs.
  }

  if (!randomPart) {
    randomPart = `${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.toUpperCase();
  }

  return `MM-${Date.now().toString(36).toUpperCase()}-${randomPart}`;
}
