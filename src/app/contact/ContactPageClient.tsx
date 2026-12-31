"use client";

import { useMessages, getLegalUrl, useSiteLocale } from "@/utils/siteLocale";
import messages from "@/messages/contact";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import Footer from "../../components/Footer";
import {
  CONTACT_CATEGORIES,
  CONTACT_CATEGORY_KEYS,
  CONTACT_LIMITS,
  DEFAULT_CONTACT_EXAMPLE,
} from "./categories";

const HINT = `\n\n이런 내용이 있으면 더 빨리 답할 수 있어요\n· 무엇을 하고 싶은지\n· 행사라면 언제쯤, 몇 명쯤, 어디서\n· 참고할 링크 (회사·작품·채널 소개, 기획서)`;

type Status = "idle" | "sending" | "done" | "error";

export default function ContactPageClient() {
  const tr = useMessages(messages);
  const [locale] = useSiteLocale();
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [showPolicy, setShowPolicy] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState("");
  const [receiptId, setReceiptId] = useState("");

  // 분야 카드나 링크에서 ?type=ip 처럼 들어오면 그 분야를 미리 골라 둔다
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    if (type && CONTACT_CATEGORY_KEYS.has(type)) setSelected([type]);
  }, []);

  const lastKey = selected[selected.length - 1];
  const example =
    CONTACT_CATEGORIES.find((c) => c.key === lastKey)?.example ??
    DEFAULT_CONTACT_EXAMPLE;

  const toggle = (key: string) =>
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    if (!message.trim() || !name.trim() || !contact.trim()) {
      setStatus("error");
      setErrorText("하고 싶은 이야기, 성함 또는 회사명, 연락처를 적어 주세요.");
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorText("개인정보 수집·이용에 동의해 주셔야 문의를 보낼 수 있어요.");
      return;
    }
    setStatus("sending");
    setErrorText("");
    const params = new URLSearchParams(window.location.search);
    const utm = ["utm_source", "utm_medium", "utm_campaign"]
      .map((k) => (params.get(k) ? `${k}=${params.get(k)}` : ""))
      .filter(Boolean)
      .join("&");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categories: selected,
          message,
          name,
          contact,
          consent,
          website,
          pageUrl: window.location.href,
          referrer: document.referrer,
          utm,
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        id?: string;
      } | null;
      if (!response.ok || !result?.success) throw new Error("failed");
      setReceiptId(result.id ?? "");
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
      setErrorText(
        "보내지 못했어요. 잠시 뒤 다시 시도해 주세요. 계속 안 되면 채팅 상담으로 알려 주세요."
      );
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="pt-[100px] sm:pt-[110px] md:pt-[100px] pb-16 md:pb-24">
        <div className="max-w-[720px] mx-auto px-5 md:px-8">
          {status === "done" ? (
            <div className="py-10 md:py-16">
              <h1 className="text-[26px] sm:text-[30px] md:text-[36px] font-bold text-gray-900 leading-tight mb-4">
                {tr("문의가 접수됐어요")}
              </h1>
              <p className="text-[15px] md:text-lg text-gray-600 leading-relaxed mb-2">
                {tr("확인 후 영업일 기준 3일 안에 연락드릴게요.")}
              </p>
              {receiptId && (
                <p className="text-sm text-gray-500 mb-10">
                  {tr("접수 번호")}{" "}<span className="font-semibold text-gray-800">{receiptId}</span>
                </p>
              )}
              <Link
                href="/project"
                className="inline-block bg-black text-white px-8 py-3.5 text-sm sm:text-base font-semibold hover:bg-gray-800 transition-colors"
              >
                {tr("다른 프로젝트 보기")}
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-10 md:mb-14">
                <h1 className="text-[26px] sm:text-[30px] md:text-[36px] font-bold text-gray-900 leading-tight mb-4">
                  {tr("쏘빅과 함께 만들 프로젝트를")}
                  <br />
                  {tr("알려 주세요")}
                </h1>
                <p className="text-[15px] md:text-lg text-gray-600 leading-relaxed">
                  {tr("모든 만남이 즐거운 경험이 되도록, 공간·행사·콘텐츠 무엇이든 함께 고민해요. 정해진 형식 없이 편하게 적어 주세요.")}
                </p>
              </div>

              <form onSubmit={onSubmit} noValidate className="space-y-10">
                <fieldset>
                  <legend className="text-base md:text-lg font-bold text-gray-900 mb-1">
                    {tr("어떤 협업인가요?")}{" "}
                    <span className="text-sm font-normal text-gray-400">{tr("선택")}</span>
                  </legend>
                  <p className="text-sm text-gray-500 mb-3">
                    {tr("가까운 것을 골라 주세요. 어렵다면 건너뛰어도 돼요.")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {CONTACT_CATEGORIES.map((category) => {
                      const on = selected.includes(category.key);
                      return (
                        <button
                          key={category.key}
                          id={`contact-category-${category.key}`}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(category.key)}
                          className={`min-h-[44px] px-4 py-2 rounded-full text-[14px] md:text-[15px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 ${
                            on
                              ? "bg-black text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {tr(category.label)}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-base md:text-lg font-bold text-gray-900 mb-1"
                  >
                    {tr("하고 싶은 이야기를 자유롭게 들려주세요")}{" "}
                    <span className="text-sm font-semibold text-red-600">{tr("필수")}</span>
                  </label>
                  <p className="text-sm text-gray-500 mb-3">
                    {tr("정해진 형식은 없어요. 아는 만큼만 적어 주세요.")}
                  </p>
                  <textarea
                    id="contact-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={CONTACT_LIMITS.message}
                    rows={8}
                    placeholder={`${tr(example)}${tr(HINT)}`}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base leading-relaxed text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                  />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-base font-bold text-gray-900 mb-2"
                    >
                      {tr("성함 또는 회사명")}{" "}
                      <span className="text-sm font-semibold text-red-600">{tr("필수")}</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={CONTACT_LIMITS.name}
                      placeholder={tr("편하게 불러 드릴 이름")}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-contact"
                      className="block text-base font-bold text-gray-900 mb-2"
                    >
                      {tr("연락처")}{" "}
                      <span className="text-sm font-semibold text-red-600">{tr("필수")}</span>
                    </label>
                    <input
                      id="contact-contact"
                      type="text"
                      autoComplete="email"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      maxLength={CONTACT_LIMITS.contact}
                      placeholder={tr("이메일이나 전화번호 중 편한 것")}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                    />
                  </div>
                </div>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">{tr("웹사이트")}</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="rounded-lg bg-gray-50 px-4 py-4">
                  <div className="flex items-start gap-3">
                    <input
                      id="contact-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-5 w-5 flex-none accent-black"
                    />
                    <label htmlFor="contact-consent" className="text-[15px] text-gray-800">
                      <span className="font-semibold">{tr("[필수]")}</span>{" "}{tr("개인정보 수집·이용에 동의합니다")}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPolicy((v) => !v)}
                      aria-expanded={showPolicy}
                      aria-controls="contact-policy"
                      className="ml-auto flex-none text-sm text-gray-500 underline underline-offset-2 hover:text-gray-900"
                    >
                      {showPolicy ? tr("접기") : tr("자세히 보기")}
                    </button>
                  </div>
                  {showPolicy && (
                    <div
                      id="contact-policy"
                      className="mt-4 border-t border-gray-200 pt-4 text-sm leading-relaxed text-gray-600"
                    >
                      <p className="mb-2">
                        {tr("주식회사 쏘빅은 협업 문의에 답하기 위해 아래와 같이 개인정보를 수집·이용합니다.")}
                      </p>
                      <ul className="list-disc space-y-1 pl-5">
                        <li>
                          {tr("수집 항목: 성함 또는 회사명, 연락처(이메일 또는 전화번호), 문의 내용에 직접 적은 정보")}
                        </li>
                        <li>{tr("이용 목적: 협업 문의 확인, 답변과 상담 연락")}</li>
                        <li>
                          {tr("보관 기간: 문의를 받은 날부터 1년 동안 보관한 뒤 지체 없이 파기합니다. 협업 계약으로 이어지면 관련 법령이 정한 기간 동안 보관합니다.")}
                        </li>
                        <li>
                          {tr("동의하지 않으실 수 있어요. 다만 동의하지 않으시면 문의를 접수할 수 없어요.")}
                        </li>
                      </ul>
                      <p className="mt-2">
                        {tr("자세한 내용은")}{" "}
                        <a
                          href={getLegalUrl("privacy_policy", locale)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2"
                        >
                          {tr("개인정보 처리방침")}
                        </a>
                        {tr("을 확인해 주세요.")}
                      </p>
                    </div>
                  )}
                </div>

                {status === "error" && errorText && (
                  <p role="alert" className="text-[15px] font-medium text-red-600">
                    {tr(errorText)}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full sm:w-auto bg-black text-white px-10 py-4 text-base font-semibold hover:bg-gray-800 transition-colors disabled:opacity-60"
                >
                  {status === "sending" ? tr("보내는 중…") : tr("문의 보내기")}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
      <Footer mode="light" />
    </div>
  );
}
