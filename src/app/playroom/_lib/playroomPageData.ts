import type { PlayroomTemplateApiItem } from "../playroomApi";
import {
  buildPlayroomDetailPath,
  type PlayroomSiteLocale,
} from "../playroomSiteLocale";

import {
  type ContentCardProps,
  type BannerData,
  type PlayroomCampaignBannerApiItem,
  type PlayroomTemplateGroups,
} from "./playroomPageTypes";

export const PLAYROOM_CAMPAIGN_API_URL =
  "https://tlyioijsopxeegzfjlqe.supabase.co/functions/v1/marketing-management-api/public/playroom-campaign-banners";

export const PLAYROOM_TEMPLATE_API_URL = "/api/playroom/public-templates";

export function getPlayroomAssetPath(filename: string) {
  return `/ssobig_assets/playroom/${encodeURIComponent(filename)}`;
}

export const FALLBACK_BANNERS: BannerData[] = [
  {
    title1: "한강에서 폭탄이 터졌다.",
    title2: "다리 위엔 현수막, 섬 안엔 용의자.",
    subtitle: "4인용 서사 미스터리 [밤 아일랜드]",
    bgImage: getPlayroomAssetPath("히어로_밤아일랜드_데스크톱.jpg"),
    mobileImage: getPlayroomAssetPath("히어로_밤아일랜드_모바일.jpg"),
    bgGradient: "from-green-600 to-emerald-600",
    link: "https://relay.ssobig.com/mlsami",
  },
  {
    title1: "황후마마의 죽음,",
    title2: "그 원인은 궁 안에 있다.",
    subtitle:
      "사전예약 얼리버드 매진! 7인용 머더 미스터리 [황후마마 살인사건]",
    bgImage: getPlayroomAssetPath("히어로_황후마마_데스크톱.jpg"),
    mobileImage: getPlayroomAssetPath("히어로_황후마마_모바일.jpg"),
    bgGradient: "from-red-600 to-pink-600",
    link: "https://tool.ssobig.com/templates/d20f00fd",
  },
  {
    title1: "당신의 선택으로 완성되는",
    title2: "커플 전용 미스터리 게임",
    subtitle: "텀블벅 165% 달성! 기억 속의 너 펀딩 진행중",
    bgImage: getPlayroomAssetPath("히어로_기억 속의 너_데스크톱.jpg"),
    mobileImage: getPlayroomAssetPath("히어로_기억 속의 너_모바일.jpg"),
    bgGradient: "from-blue-600 to-cyan-600",
    link: "https://tool.ssobig.com/templates/0bb6fcf7",
  },
  {
    title1: "우주선에 선장이 죽었다",
    title2: "똑같이 생긴 당신은 누구?",
    subtitle: "323% 달성! 4인용 머더 미스터리 도플갱어",
    bgImage: getPlayroomAssetPath("히어로_도플갱어_데스크톱.jpg"),
    mobileImage: getPlayroomAssetPath("히어로_도플갱어_모바일.jpg"),
    bgGradient: "from-indigo-600 to-purple-600",
    link: "https://tool.ssobig.com/templates/3e7a2f6e",
  },
];

export function mapCampaignBanner(item: PlayroomCampaignBannerApiItem): BannerData {
  return {
    title1: item.title_line_1,
    title2: item.title_line_2,
    subtitle: item.subtitle,
    bgImage: item.desktop_image_url,
    mobileImage: item.mobile_image_url || undefined,
    bgGradient: "from-gray-700 to-gray-900",
    link: item.destination_url,
  };
}

export function emptyTemplateGroups(): PlayroomTemplateGroups {
  return { story_mystery: [], friends: [] };
}

export function pickTemplateNumber(
  ...values: Array<string | number | null | undefined>
) {
  for (const value of values) {
    const number = Number(value);
    if (Number.isFinite(number) && number > 0) return number;
  }
  return 0;
}

export function formatCardPlayers(item: PlayroomTemplateApiItem, locale: PlayroomSiteLocale) {
  const unit = { kr: "인", ja: "人", en: " players", zh: "人" }[locale];
  const minPlayers = pickTemplateNumber(
    item.minPlayerCount,
    item.minPlayers,
  );
  const maxPlayers = pickTemplateNumber(
    item.maxPlayerCount,
    item.maxPlayers,
  );

  if (minPlayers && maxPlayers) {
    return minPlayers === maxPlayers
      ? `${minPlayers}${unit}`
      : `${minPlayers}~${maxPlayers}${unit}`;
  }

  const playerCount = minPlayers || maxPlayers;
  if (playerCount) return `${playerCount}${unit}`;

  const rangeMatch = item.players_label.match(/(\d+)\s*[~\-]\s*(\d+)\s*인/);
  if (rangeMatch) return `${rangeMatch[1]}~${rangeMatch[2]}${unit}`;
  const singleMatch = item.players_label.match(/(\d+)\s*인/);
  return singleMatch ? `${singleMatch[1]}${unit}` : "";
}

export function formatCardDuration(item: PlayroomTemplateApiItem, locale: PlayroomSiteLocale) {
  const unit = { kr: "분", ja: "分", en: " min", zh: "分钟" }[locale];
  const minutes = pickTemplateNumber(
    item.maxTimeMinutes,
    item.minTimeMinutes,
  );
  if (minutes) return `${minutes}${unit}`;

  const rangeMatch = item.players_label.match(/(\d+)\s*[~\-]\s*(\d+)\s*분/);
  if (rangeMatch) return `${rangeMatch[2]}${unit}`;
  const singleMatch = item.players_label.match(/(\d+)\s*분/);
  return singleMatch ? `${singleMatch[1]}${unit}` : "";
}

export function mapPlayroomTemplate(
  item: PlayroomTemplateApiItem,
  locale: PlayroomSiteLocale,
): ContentCardProps {
  const internalDetailPath = item.game_settings_id
    ? buildPlayroomDetailPath(locale, item.game_settings_id)
    : item.destination_url;
  return {
    image: item.card_image_url,
    title: item.title,
    description: item.description,
    rating: pickTemplateNumber(item.rating_average) || undefined,
    players: formatCardPlayers(item, locale),
    duration: formatCardDuration(item, locale),
    price: item.price_label,
    link: internalDetailPath,
    templateId: item.ssobig_tool_template_id,
  };
}

export function groupPlayroomTemplates(
  items: PlayroomTemplateApiItem[],
  locale: PlayroomSiteLocale,
): PlayroomTemplateGroups {
  return items.reduce<PlayroomTemplateGroups>(
    (groups, item) => {
      if (item.category === "story_mystery" || item.category === "friends") {
        groups[item.category].push(mapPlayroomTemplate(item, locale));
      }
      return groups;
    },
    { story_mystery: [], friends: [] }
  );
}
