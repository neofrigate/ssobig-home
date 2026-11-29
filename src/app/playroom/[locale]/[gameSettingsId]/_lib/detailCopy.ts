import { type PlayroomSiteLocale } from "@/app/playroom/playroomSiteLocale";

export const DETAIL_UI_COPY: Record<
  PlayroomSiteLocale,
  {
    backToList: string;
    playNow: string;
    players: (count: string) => string;
    minutes: (count: string) => string;
    noRecommendation: string;
    showSpoiler: string;
    anonymous: string;
    free: string;
    tokens: (count: string) => string;
    detailSuffix: string;
    satisfactionTitle: string;
    reviewTitle: string;
    localeLabel: string;
    excellent: string;
    okay: string;
    notForMe: string;
    noReviews: string;
    loadingMoreReviews: string;
    share: string;
  }
> = {
  kr: {
    backToList: "목록으로 돌아가기",
    playNow: "바로 게임하러 가기",
    players: (count) => `${count}인`,
    minutes: (count) => `${count}분`,
    noRecommendation: "추천 대상 데이터가 아직 부족해요.",
    showSpoiler: "스포일러 보기",
    anonymous: "익명",
    free: "무료",
    tokens: (count) => `${count}토큰`,
    detailSuffix: "상세 설명",
    satisfactionTitle: "만족도",
    reviewTitle: "후기",
    localeLabel: "한국어",
    excellent: "최고예요",
    okay: "괜찮아요",
    notForMe: "아쉬워요",
    noReviews: "아직 등록된 후기가 없어요.",
    loadingMoreReviews: "후기를 더 불러오는 중입니다.",
    share: "공유하기",
  },
  en: {
    backToList: "Back to List",
    playNow: "Play Now",
    players: (count) => `${count} ${count === "1" ? "player" : "players"}`,
    minutes: (count) => `${count} min`,
    noRecommendation: "Not enough data for a recommendation yet.",
    showSpoiler: "Show spoiler",
    anonymous: "Anonymous",
    free: "Free",
    tokens: (count) => `${count} ${count === "1" ? "token" : "tokens"}`,
    detailSuffix: "Details",
    satisfactionTitle: "Satisfaction",
    reviewTitle: "Reviews",
    localeLabel: "English",
    excellent: "Loved it",
    okay: "Okay",
    notForMe: "Mixed",
    noReviews: "No reviews yet.",
    loadingMoreReviews: "Loading more reviews.",
    share: "Share",
  },
  ja: {
    backToList: "一覧に戻る",
    playNow: "プレイする",
    players: (count) => `${count}人`,
    minutes: (count) => `${count}分`,
    noRecommendation: "おすすめのプレイヤー層を表示するには、まだ回答が足りません。",
    showSpoiler: "ネタバレを見る",
    anonymous: "匿名",
    free: "無料",
    tokens: (count) => `${count}トークン`,
    detailSuffix: "詳細説明",
    satisfactionTitle: "満足度",
    reviewTitle: "レビュー",
    localeLabel: "日本語",
    excellent: "とても良い",
    okay: "普通",
    notForMe: "惜しい",
    noReviews: "まだレビューがありません。",
    loadingMoreReviews: "レビューをさらに読み込んでいます。",
    share: "共有",
  },
  zh: {
    backToList: "返回列表",
    playNow: "开始游戏",
    players: (count) => `${count}人`,
    minutes: (count) => `${count}分钟`,
    noRecommendation: "推荐数据暂时不足。",
    showSpoiler: "查看剧透",
    anonymous: "匿名",
    free: "免费",
    tokens: (count) => `${count}代币`,
    detailSuffix: "详细说明",
    satisfactionTitle: "满意度",
    reviewTitle: "评价",
    localeLabel: "中文",
    excellent: "很喜欢",
    okay: "还不错",
    notForMe: "一般",
    noReviews: "还没有评价。",
    loadingMoreReviews: "正在加载更多评价。",
    share: "分享",
  },
};
