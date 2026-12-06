import { auth } from "@/lib/auth";

export async function getRequestSession(headers: globalThis.Headers) {
  return auth.api.getSession({ headers });
}
