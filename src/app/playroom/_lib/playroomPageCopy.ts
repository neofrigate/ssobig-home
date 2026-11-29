import { type PlayroomSiteLocale } from "../playroomSiteLocale";

export const PLAYROOM_UI_COPY: Record<
  PlayroomSiteLocale,
  {
    free: string;
    inquiry: string;
    fundingInProgress: string;
    fundingEnded: string;
    preRegistration: string;
    tokenSuffix: string;
    loadingTemplates: string;
    storyMystery: string;
    playWithFriends: string;
    companyName: string;
    businessInfo: string;
    ceo: string;
    businessNumber: string;
    phone: string;
    salesRegistration: string;
    address: string;
    privacyPolicy: string;
    termsOfService: string;
    refundPolicy: string;
    previousBanner: string;
    nextBanner: string;
    bannerIndicator: (n: number) => string;
    instagram: string;
    youtube: string;
  }
> = {
  kr: {
    free: "무료",
    inquiry: "문의",
    fundingInProgress: "펀딩 진행중",
    fundingEnded: "펀딩 종료",
    preRegistration: "사전예약 진행중",
    tokenSuffix: "토큰",
    loadingTemplates: "템플릿을 불러오는 중입니다",
    storyMystery: "스토리 추리게임",
    playWithFriends: "친구들과 함께 즐기기",
    companyName: "주식회사 쏘빅",
    businessInfo: "사업자 정보",
    ceo: "대표자 : 조원철, 김수린",
    businessNumber: "사업자등록번호 : 140-87-03096",
    phone: "전화번호 : 02-2635-7942",
    salesRegistration: "통신판매업신고번호 : 제2026-서울서초-3828호",
    address:
      "주소 : 서울특별시 서초구 사평대로55길 37, (실란트로타워)지하2층 (반포동)",
    privacyPolicy: "개인정보 처리방침",
    termsOfService: "이용약관",
    refundPolicy: "환불 정책",
    previousBanner: "이전 캠페인",
    nextBanner: "다음 캠페인",
    bannerIndicator: (n) => `${n}번 배너로 이동`,
    instagram: "인스타그램",
    youtube: "유튜브",
  },
  en: {
    free: "Free",
    inquiry: "Inquiry",
    fundingInProgress: "Funding",
    fundingEnded: "Funding Ended",
    preRegistration: "Pre-registration",
    tokenSuffix: "Tokens",
    loadingTemplates: "Loading templates",
    storyMystery: "Story Mystery Games",
    playWithFriends: "Play with Friends",
    companyName: "ssobig Corp.",
    businessInfo: "Business Info",
    ceo: "Representatives: Wonchul Cho, Surin Kim",
    businessNumber: "Business Reg. No.: 140-87-03096",
    phone: "Phone: 02-2635-7942",
    salesRegistration: "E-commerce Reg. No.: 2026-Seoul Seocho-3828",
    address:
      "Address: B2, Cilantro Tower, 37, Sapyeong-daero 55-gil, Seocho-gu, Seoul",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    refundPolicy: "Refund Policy",
    previousBanner: "Previous campaign",
    nextBanner: "Next campaign",
    bannerIndicator: (n) => `Go to banner ${n}`,
    instagram: "Instagram",
    youtube: "YouTube",
  },
  ja: {
    free: "無料",
    inquiry: "お問い合わせ",
    fundingInProgress: "ファンディング中",
    fundingEnded: "ファンディング終了",
    preRegistration: "事前予約受付中",
    tokenSuffix: "トークン",
    loadingTemplates: "テンプレートを読み込んでいます",
    storyMystery: "ストーリー推理ゲーム",
    playWithFriends: "友達と一緒に楽しむ",
    companyName: "株式会社 SSOBIG",
    businessInfo: "事業者情報",
    ceo: "代表者：チョ・ウォンチョル",
    businessNumber: "事業者登録番号：140-87-03096",
    phone: "電話番号：02-2635-7942",
    salesRegistration: "通信販売業届出番号：第2026-ソウル瑞草-3828号",
    address:
      "住所：ソウル特別市瑞草区サピョンデロ55ギル37、(シラントロタワー)地下2階",
    privacyPolicy: "プライバシーポリシー",
    termsOfService: "利用規約",
    refundPolicy: "返金ポリシー",
    previousBanner: "前のキャンペーン",
    nextBanner: "次のキャンペーン",
    bannerIndicator: (n) => `バナー${n}へ移動`,
    instagram: "Instagram",
    youtube: "YouTube",
  },
  zh: {
    free: "免费",
    inquiry: "咨询",
    fundingInProgress: "众筹进行中",
    fundingEnded: "众筹结束",
    preRegistration: "预约进行中",
    tokenSuffix: "代币",
    loadingTemplates: "正在加载模板",
    storyMystery: "剧情推理游戏",
    playWithFriends: "和朋友一起玩",
    companyName: "SSOBIG 株式会社",
    businessInfo: "企业信息",
    ceo: "代表人：赵元哲",
    businessNumber: "营业执照号：140-87-03096",
    phone: "电话：02-2635-7942",
    salesRegistration: "通信销售业申报号：第2026-首尔瑞草-3828号",
    address: "地址：首尔特别市瑞草区沙坪大路55街37号，(Cilantro Tower)地下2层",
    privacyPolicy: "隐私政策",
    termsOfService: "使用条款",
    refundPolicy: "退款政策",
    previousBanner: "上一个活动",
    nextBanner: "下一个活动",
    bannerIndicator: (n) => `前往第${n}个横幅`,
    instagram: "Instagram",
    youtube: "YouTube",
  },
};

export const PROMO_VIDEO_ID: Partial<Record<PlayroomSiteLocale, string>> = {
  kr: "7hXV32lXd9s",
  en: "pqz6kgT7xTg",
  ja: "UTWic-wLc18",
};
