import { redirect } from "next/navigation";
import { getRequestLocale } from "@/utils/requestLocale";
import { localeToCanonicalPath } from "./playroomSiteLocale";

export type EntryProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function redirectToLocale({ searchParams }: EntryProps, form?: "marketing" | "playtest") {
  const locale = await getRequestLocale();
  const path = form
    ? "/playroom/form/" + form + "/" + locale
    : localeToCanonicalPath(locale === "ko" ? "kr" : locale);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) query.append(key, item);
  }
  redirect(query.size ? path + "?" + query : path);
}
