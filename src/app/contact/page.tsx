import type { Metadata } from "next";
import ContactPageClient from "./ContactPageClient";

export const metadata: Metadata = {
  title: "협업 문의",
  description:
    "쏘빅과 함께 만들 프로젝트를 알려 주세요. 공간 파트너, 기업·단체 워크숍, 공공기관 행사, 브랜드 이벤트, IP·콘텐츠 협업까지 문의를 받아요.",
  openGraph: {
    title: "협업 문의 | 쏘빅 ssobig",
    description: "쏘빅과 함께 만들 프로젝트를 알려 주세요.",
    url: "https://www.ssobig.com/contact",
  },
  alternates: {
    canonical: "https://www.ssobig.com/contact",
  },
};

export default function ContactPage() {
  return <ContactPageClient />;
}
