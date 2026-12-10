export type ContactCategory = {
  key: string;
  label: string;
  example: string;
};

export const CONTACT_CATEGORIES: ContactCategory[] = [
  {
    key: "space",
    label: "공간·매장 파트너",
    example:
      "예) 강남에서 보드게임카페를 해요. 평일 낮 시간이 비는데 회차를 열어 볼 수 있을까요?",
  },
  {
    key: "workshop",
    label: "기업·단체 워크숍·팀빌딩",
    example:
      "예) 신입사원 60명, 3월 중 2시간 팀빌딩을 찾고 있어요. 장소는 회사 강당이에요.",
  },
  {
    key: "public",
    label: "공공기관·지자체·축제",
    example: "예) 5월 구민 축제에서 200명쯤 참여하는 체험 부스를 운영하고 싶어요.",
  },
  {
    key: "brand",
    label: "브랜드·홍보 이벤트",
    example: "예) 4월 성수 팝업에서 방문객이 참여하는 게임 이벤트를 하고 싶어요.",
  },
  {
    key: "ip",
    label: "IP·콘텐츠 협업",
    example:
      "예) 저희 웹툰 IP로 독자들이 직접 플레이하는 머더미스터리를 만들고 싶어요.",
  },
  {
    key: "creator",
    label: "작가·크리에이터",
    example:
      "예) 직접 쓴 머더미스터리 시나리오가 있어요. 쏘빅에서 출품할 수 있을까요?",
  },
  {
    key: "license",
    label: "운영 라이선스·해외",
    example: "예) 일본 도쿄에서 쏘빅 형식으로 소셜링 행사를 열고 싶어요.",
  },
  {
    key: "media",
    label: "영상·방송",
    example: "예) 유튜브 게임 예능 콘텐츠를 함께 기획하고 싶어요.",
  },
  {
    key: "etc",
    label: "기타",
    example: "예) 이런 걸 같이 해 보고 싶어요.",
  },
];

export const CONTACT_CATEGORY_KEYS = new Set(
  CONTACT_CATEGORIES.map((category) => category.key)
);

export const DEFAULT_CONTACT_EXAMPLE = "예) 이런 걸 같이 해 보고 싶어요.";

export const CONTACT_LIMITS = {
  message: 3000,
  name: 100,
  contact: 200,
};
