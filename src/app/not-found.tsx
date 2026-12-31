"use client";

import { useMessages } from "@/utils/siteLocale";
import messages from "@/messages/common";
import Link from "next/link";

export default function NotFound() {
  const tr = useMessages(messages);
  return (
    <section className="mx-auto max-w-md px-6 py-20 text-gray-900">
      <h1 className="text-2xl font-bold">{tr("페이지를 찾을 수 없어요")}</h1>
      <p className="mt-5 leading-relaxed">
        {tr("주소를 복사했다면 끝까지 복사했는지 확인해 주세요. 추천 링크로 초대받으셨다면 원래 메시지의 추천 버튼을 다시 눌러 주세요.")}
      </p>
      <nav aria-label={tr("다른 페이지로 이동")} className="mt-6 flex flex-wrap gap-x-6">
        <Link href="/" className="py-2 font-semibold underline underline-offset-4">
          {tr("쏘빅 홈으로")}
        </Link>
        <Link href="/offline/11namme" className="py-2 underline underline-offset-4">
          {tr("일일남매 소개 보기")}
        </Link>
      </nav>
    </section>
  );
}
