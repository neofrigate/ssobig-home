"use client";

export const PLAYROOM_TRACKING_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "utm_creative",
  "utm_keyword",
  "utm_name",
  "fbclid",
];

export function appendPlayroomTrackingParams(url: string): string {
  if (typeof window === "undefined") {
    return url;
  }

  try {
    const sourceParams = new URLSearchParams(window.location.search);
    const isExternalUrl = url.startsWith("http");
    const urlObj = isExternalUrl
      ? new URL(url)
      : new URL(url, window.location.origin);

    PLAYROOM_TRACKING_QUERY_KEYS.forEach((key) => {
      const value = sourceParams.get(key);
      if (value && !urlObj.searchParams.has(key)) {
        urlObj.searchParams.set(key, value);
      }
    });

    return isExternalUrl
      ? urlObj.toString()
      : `${urlObj.pathname}${urlObj.search}`;
  } catch (error) {
    console.error("플레이룸 추적 파라미터 추가 실패:", error);
    return url;
  }
}

export function extractTemplateId(url: string) {
  try {
    const parsedUrl = new URL(url, "https://www.ssobig.com");
    const match = parsedUrl.pathname.match(/^\/templates\/([^/?#]+)/);

    if (match?.[1]) {
      return match[1];
    }
  } catch {}

  return null;
}

export function buildTemplateClickPayload({
  href,
  title,
  price,
  sourceArea,
  templateId,
}: {
  href: string;
  title: string;
  price?: string;
  sourceArea: string;
  templateId?: string;
}) {
  try {
    const parsedUrl = new URL(href, "https://www.ssobig.com");
    return {
      template_id: templateId ?? extractTemplateId(parsedUrl.pathname) ?? undefined,
      template_name: title,
      price_label: price,
      source_area: sourceArea,
      destination_host: parsedUrl.hostname,
      target_url: parsedUrl.toString(),
    };
  } catch {
    return {
      template_name: title,
      price_label: price,
      source_area: sourceArea,
      target_url: href,
    };
  }
}

export function buildViewContentPayload({
  href,
  title,
  templateId,
}: {
  href: string;
  title: string;
  templateId?: string;
}) {
  const resolvedTemplateId = templateId ?? extractTemplateId(href);
  if (!resolvedTemplateId) {
    return null;
  }

  return {
    content_ids: [resolvedTemplateId],
    content_name: title,
    content_type: "product",
  };
}
