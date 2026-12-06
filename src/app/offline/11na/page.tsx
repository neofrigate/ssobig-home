import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "일일남매 추천 링크 안내",
  robots: { index: false },
};

export default function TruncatedInvitationPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-20 text-gray-900">
      <h1 className="text-2xl font-bold">일일남매 링크가 중간에 끊겼어요</h1>
      <p className="mt-5 leading-relaxed">
        추천 할인을 받으려면 초대 메시지로 돌아가 원래의 추천 버튼을 다시 눌러 주세요.
      </p>
      <p className="mt-8 mb-3">프로그램이 궁금하다면 소개부터 살펴보세요.</p>
      <Link
        href="/offline/11namme"
        className="inline-block py-2 font-semibold underline underline-offset-4"
      >
        일일남매 소개 보기
      </Link>
    </main>
  );
}
