import { randomUUID } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextResponse } from "next/server";
import {
  CONTACT_CATEGORIES,
  CONTACT_CATEGORY_KEYS,
  CONTACT_LIMITS,
} from "@/app/contact/categories";

// 협업 문의 응답 시트에 붙은 Apps Script 웹 앱. 「홈페이지 문의」 탭에 쌓고 #9bot-협업문의로 알린다
const DEFAULT_CONTACT_SHEET_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbytXBTpq9d6VHNlTaIIiiVkF3xNcQE7568UGjVDlBC2NYyHb8a79QS2VT5ZY8xaeUSH/exec";
const PREVIEW_DIR = join(tmpdir(), "ssobig-contact-preview");
const PREVIEW_FILE = join(PREVIEW_DIR, "contact-inquiries.jsonl");
const SLACK_MESSAGE_PREVIEW = 300;

type Inquiry = {
  id: string;
  submittedAt: string;
  categories: string[];
  message: string;
  name: string;
  contact: string;
  consent: boolean;
  pageUrl: string;
  referrer: string;
  utm: string;
};

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function categoryLabels(keys: string[]) {
  return keys
    .map((key) => CONTACT_CATEGORIES.find((c) => c.key === key)?.label)
    .filter((label): label is string => Boolean(label));
}

function koreanTime(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function makeId(now: Date) {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const ymd = kst.toISOString().slice(2, 10).replace(/-/g, "");
  return `C${ymd}-${randomUUID().slice(0, 4).toUpperCase()}`;
}

// 슬랙 mrkdwn에서 특수 문자로 읽히는 &, <, > 를 바꾼다
function slackEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendToSheet(url: string, inquiry: Inquiry) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      접수번호: inquiry.id,
      접수일시: koreanTime(inquiry.submittedAt),
      협업분야: categoryLabels(inquiry.categories).join(", "),
      문의내용: inquiry.message,
      "성함·회사명": inquiry.name,
      연락처: inquiry.contact,
      개인정보동의: inquiry.consent ? "동의" : "",
      들어온페이지: inquiry.pageUrl,
      유입경로: [inquiry.utm, inquiry.referrer].filter(Boolean).join(" / "),
    }),
    redirect: "follow",
  });
  const result = (await response.json().catch(() => null)) as {
    success?: boolean;
    error?: string;
  } | null;
  if (!response.ok || !result?.success) {
    throw new Error(`sheet ${response.status} ${result?.error ?? ""}`.trim());
  }
}

async function sendToSlack(
  url: string,
  inquiry: Inquiry,
  includeContact: boolean
) {
  const labels = categoryLabels(inquiry.categories);
  const message =
    inquiry.message.length > SLACK_MESSAGE_PREVIEW
      ? `${inquiry.message.slice(0, SLACK_MESSAGE_PREVIEW)}…`
      : inquiry.message;
  const lines = [
    `*새 협업 문의* · ${inquiry.id}`,
    `*분야*: ${labels.length ? labels.join(", ") : "고르지 않음"}`,
    `*내용*\n${slackEscape(message)}`,
    includeContact
      ? `*보낸 사람*: ${slackEscape(inquiry.name)} · ${slackEscape(inquiry.contact)}`
      : "이름·연락처는 문의 시트에서 확인해 주세요.",
    `${koreanTime(inquiry.submittedAt)} · ssobig.com/contact`,
  ];
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: lines.join("\n") }),
  });
  if (!response.ok) {
    throw new Error(`slack ${response.status}`);
  }
}

async function storePreview(inquiry: Inquiry) {
  await mkdir(PREVIEW_DIR, { recursive: true });
  await appendFile(PREVIEW_FILE, `${JSON.stringify(inquiry)}\n`, "utf8");
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (!body) {
    return jsonResponse({ success: false, error: "invalid_body" }, 400);
  }

  // 사람에게 보이지 않는 칸에 값이 있으면 자동 입력으로 보고 조용히 넘긴다
  if (text(body.website, 200)) {
    return jsonResponse({ success: true, id: "" });
  }

  const categories = Array.isArray(body.categories)
    ? body.categories.filter(
        (key): key is string =>
          typeof key === "string" && CONTACT_CATEGORY_KEYS.has(key)
      )
    : [];
  const now = new Date();
  const inquiry: Inquiry = {
    id: makeId(now),
    submittedAt: now.toISOString(),
    categories: Array.from(new Set(categories)),
    message: text(body.message, CONTACT_LIMITS.message),
    name: text(body.name, CONTACT_LIMITS.name),
    contact: text(body.contact, CONTACT_LIMITS.contact),
    consent: body.consent === true,
    pageUrl: text(body.pageUrl, 500),
    referrer: text(body.referrer, 500),
    utm: text(body.utm, 500),
  };

  if (!inquiry.message || !inquiry.name || !inquiry.contact) {
    return jsonResponse({ success: false, error: "missing_fields" }, 400);
  }
  if (!inquiry.consent) {
    return jsonResponse({ success: false, error: "consent_required" }, 400);
  }

  const sheetUrl =
    process.env.CONTACT_SHEET_WEBHOOK_URL?.trim() ||
    DEFAULT_CONTACT_SHEET_WEBHOOK_URL;
  const slackUrl = process.env.CONTACT_SLACK_WEBHOOK_URL?.trim();

  if (!sheetUrl && !slackUrl) {
    if (process.env.NODE_ENV === "production") {
      return jsonResponse({ success: false, error: "not_configured" }, 503);
    }
    await storePreview(inquiry);
    console.info("[contact:preview-stored]", { id: inquiry.id, file: PREVIEW_FILE });
    return jsonResponse({ success: true, id: inquiry.id, dryRun: true });
  }

  let sheetOk = false;
  let slackOk = false;
  if (sheetUrl) {
    try {
      await sendToSheet(sheetUrl, inquiry);
      sheetOk = true;
    } catch (error) {
      console.error("[contact:sheet-failed]", { id: inquiry.id, reason: String(error) });
    }
  }
  if (slackUrl) {
    try {
      // 시트에 못 남겼으면 연락처가 사라지지 않게 슬랙 알림에 이름·연락처를 함께 넣는다
      await sendToSlack(slackUrl, inquiry, !sheetOk);
      slackOk = true;
    } catch (error) {
      console.error("[contact:slack-failed]", { id: inquiry.id, reason: String(error) });
    }
  }

  if (!sheetOk && !slackOk) {
    return jsonResponse({ success: false, error: "forward_failed" }, 502);
  }
  return jsonResponse({ success: true, id: inquiry.id });
}
