import { getRequestLocale } from "@/utils/requestLocale";

// Public HTML documents are served without the Next.js root layout.
export async function GET() {
  return Response.json(
    { locale: await getRequestLocale() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
