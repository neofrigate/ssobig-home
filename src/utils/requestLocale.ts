import { cookies, headers } from "next/headers";
import { resolveSiteLocale, STORAGE_KEY } from "./localePreference";

export async function getRequestLocale() {
  const [jar, requestHeaders] = await Promise.all([cookies(), headers()]);
  return resolveSiteLocale(jar.get(STORAGE_KEY)?.value, requestHeaders);
}
