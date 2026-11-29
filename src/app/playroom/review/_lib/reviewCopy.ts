import type { ReviewLanguage } from "../reviewLanguage";

import {
  type ReviewContext,
  type RewardResult,
  type ChoiceOption,
  type ReviewCopy,
} from "./reviewTypes";
import { CHARM_POINT_OTHER_VALUE } from "./reviewFormState";

export function numberPrefixKo(context: ReviewContext) {
  return typeof context.player.number === "number" && context.player.number > 0
    ? `${context.player.number}번 `
    : "";
}

export function numberPrefixEn(context: ReviewContext) {
  return typeof context.player.number === "number" && context.player.number > 0
    ? `Player ${context.player.number} `
    : "";
}

export function numberPrefixJa(context: ReviewContext) {
  return typeof context.player.number === "number" && context.player.number > 0
    ? `${context.player.number}番 `
    : "";
}

export function numberPrefixZh(context: ReviewContext) {
  return typeof context.player.number === "number" && context.player.number > 0
    ? `${context.player.number}号 `
    : "";
}

export const REVIEW_COPY: Record<ReviewLanguage, ReviewCopy> = {
  ko: {
    eyebrow: "ssobig playroom",
    title: "플레이 리뷰",
    introDescription:
      "플레이가 끝난 뒤의 여운을 남겨주세요. 소중한 의견은 다음 플레이룸을 더 좋은 이야기로 만드는 데 도움이 됩니다.",
    loading: "플레이 정보를 확인하고 있어요.",
    loadingHint: "곧 리뷰를 작성하실 수 있습니다.",
    unavailableEyebrow: "리뷰 링크 확인",
    unavailableTitle: "리뷰를 작성할 수 없습니다",
    targetLabel: "리뷰할 플레이",
    rewardNotice:
      "쏘빅 소식지 및 혜택 알림 수신에 동의하고 리뷰를 작성하면 쏘빅툴에서 사용할 수 있는 30토큰을 지급합니다.",
    newsletterConsentLabel: "쏘빅 소식지 및 혜택 알림을 받을게요",
    newsletterConsentDescription:
      "신규 콘텐츠, 이벤트, 쿠폰 안내를 이메일/문자/카카오톡으로 받을 수 있으며, 동의하지 않아도 리뷰 작성과 서비스 이용은 가능합니다.",
    newsletterAlreadyConsented:
      "이미 쏘빅 소식지 및 혜택 알림 수신동의가 확인되어 별도 체크 없이 보상 대상에 포함됩니다.",
    satisfactionLabel: (context) => `"${context.game.title}"의 플레이는 어떠셨나요?`,
    playExperienceLabel: "머더 미스터리 게임을 몇 번 정도 해보셨나요?",
    inflowLabel: "이 게임을 어떻게 알게 되셨나요?",
    inflowOtherLabel: "기타 유입 경로",
    inflowOtherPlaceholder: "어디에서 알게 되었는지 적어주세요.",
    recommendationTargetLabel:
      "친구에게 이 게임을 영업한다면, 누구에게 추천하고 싶나요?",
    charmPointLabel: "이 게임의 매력은 어디에 있었나요?",
    charmPointPlaceholder: "기타 답변을 입력해 주세요.",
    sequelInterestLabel: "다음 작품이 출시된다면 플레이하실 의향이 있으신가요?",
    additionalCommentLabel:
      "작가에게 남기고 싶은 한마디나 후기가 있다면 자유롭게 적어주세요.",
    additionalCommentPlaceholder: "여기 입력하세요",
    containsSpoilersLabel: "스포일러 포함",
    containsSpoilersDescription:
      "범인, 결말, 반전 등 스포일러가 있다면 체크해 주세요. 공개 후기에서는 내용을 가려서 표시합니다.",
    submitIdle: "리뷰 남기기",
    submitEdit: "리뷰 수정하기",
    submitLoading: "저장 중",
    submitProgress: [
      "리뷰를 저장하고 있어요.",
      "리뷰 작성 여부를 확인하고 있어요.",
      "30토큰 지급을 처리하고 있어요.",
      "거의 완료되었습니다.",
    ],
    submitWaitShort:
      "리뷰 저장과 토큰 지급을 함께 처리하고 있어 조금 걸릴 수 있습니다.",
    submitWaitLong: "창을 닫지 말고 잠시만 기다려 주세요.",
    submitSuccess: "리뷰가 저장되었습니다.",
    modalEyebrow: "제출 완료",
    modalTitle: "리뷰 저장 완료",
    modalClose: "확인",
    rewardOptOutWarningEyebrow: "토큰 지급 확인",
    rewardOptOutWarningTitle: "토큰을 지급받을 수 없습니다",
    rewardOptOutWarningMessage:
      "쏘빅 소식지 및 혜택 알림 수신에 동의하지 않으면 리뷰는 제출되지만 30토큰은 지급받을 수 없습니다.",
    rewardOptOutWarningConfirm: "토큰 지급받지 않고 제출하기",
    rewardOptOutWarningCancel: "취소",
    optionalQuestionNumber: "Q7 (선택)",
    rewardSuccess: (previous, next, delta) =>
      previous !== null && next !== null
        ? `30토큰 보상이 적용되어 보유 토큰이 ${previous} → ${next}로 늘었습니다. 증가량: +${delta ?? 30}토큰`
        : `30토큰 보상이 적용되었습니다.`,
    rewardAlready: "이 템플릿 리뷰 보상은 이미 지급되어 추가 지급은 없습니다.",
    rewardSkipped: "리뷰는 저장되었지만 보상 지급 대상이 아닙니다.",
    rewardFailed: "리뷰는 저장되었지만 토큰 보상 처리에 실패했습니다. 잠시 후 다시 확인해 주세요.",
    validationSatisfaction: "만족도를 선택해 주세요.",
    missingLink: "리뷰 링크에 필요한 정보가 없습니다.",
    contextNotFound: "방 또는 플레이어 정보를 찾을 수 없습니다.",
    invalidLink: "리뷰 링크가 올바르지 않습니다.",
    contextLoadFailed:
      "방과 플레이어 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    contextLoadFailedShort: "리뷰 작성 정보를 불러오지 못했습니다.",
    submitFailedRetry: "리뷰 저장에 실패했습니다. 잠시 후 다시 제출해 주세요.",
    submitInvalid: "리뷰 링크 또는 입력값을 확인해 주세요.",
    submitFailed: "리뷰 제출 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    submitFailedShort: "리뷰를 저장하지 못했습니다.",
    botBlockedTitle: "리뷰를 작성할 수 없습니다",
    botBlockedMessage: "bot 플레이어는 작성할 수 없습니다.",
    contextTitle: (context) =>
      `${context.game.title} / ${numberPrefixKo(context)}${context.player.nickname}`,
  },
  en: {
    eyebrow: "ssobig playroom",
    title: "Play Review",
    introDescription:
      "Share what stayed with you after playing. Your thoughts help us shape the next Playroom into a better story.",
    loading: "Checking your play details.",
    loadingHint: "You will be able to write your review shortly.",
    unavailableEyebrow: "Review Link",
    unavailableTitle: "This review link is unavailable",
    targetLabel: "Reviewing This Play",
    rewardNotice:
      "Agree to receive SSOBIG news and benefit updates, then leave a review to receive 30 tokens for SsoBig Tool content.",
    newsletterConsentLabel: "Send me SSOBIG news and benefit updates",
    newsletterConsentDescription:
      "You may receive new content, event, and coupon updates by email, SMS, or KakaoTalk. You can still submit a review without agreeing.",
    newsletterAlreadyConsented:
      "Your SSOBIG news and benefit consent is already confirmed, so no extra checkbox is needed for the reward.",
    satisfactionLabel: (context) => `How was "${context.game.title}"?`,
    playExperienceLabel: "How much murder mystery experience do you have?",
    inflowLabel: "How did you hear about this game?",
    inflowOtherLabel: "Other source",
    inflowOtherPlaceholder: "Tell us where you found this game.",
    recommendationTargetLabel: "Who do you think would enjoy this game most?",
    charmPointLabel: "What stood out to you the most?",
    charmPointPlaceholder: "Write your answer here.",
    sequelInterestLabel: "Would you be interested in playing another story?",
    additionalCommentLabel:
      "Anything else you would like to tell the creator?",
    additionalCommentPlaceholder: "Share any extra thoughts here.",
    containsSpoilersLabel: "Contains spoilers",
    containsSpoilersDescription:
      "Check this if your review reveals the culprit, ending, or a twist. Your review text will be hidden until readers choose to reveal it.",
    submitIdle: "Submit Review",
    submitEdit: "Edit Review",
    submitLoading: "Saving",
    submitProgress: [
      "Saving your review.",
      "Checking review status.",
      "Applying the 30-token reward.",
      "Almost done.",
    ],
    submitWaitShort:
      "Saving the review and applying the token reward can take a moment.",
    submitWaitLong: "Please keep this window open for a little longer.",
    submitSuccess: "Your review has been saved.",
    modalEyebrow: "Submitted",
    modalTitle: "Review Saved",
    modalClose: "OK",
    rewardOptOutWarningEyebrow: "Token Reward",
    rewardOptOutWarningTitle: "You will not receive tokens",
    rewardOptOutWarningMessage:
      "If you do not agree to receive SSOBIG news and benefit updates, your review will be submitted but the 30-token reward will not be applied.",
    rewardOptOutWarningConfirm: "Submit without tokens",
    rewardOptOutWarningCancel: "Cancel",
    optionalQuestionNumber: "Q7 (Optional)",
    rewardSuccess: (previous, next, delta) =>
      previous !== null && next !== null
        ? `Your 30-token reward has been added. Your balance is now ${next}, up from ${previous}. +${delta ?? 30} tokens.`
        : "Your 30-token reward has been added.",
    rewardAlready: "You have already received the review reward for this template.",
    rewardSkipped: "Your review was saved, but this submission is not eligible for a reward.",
    rewardFailed: "Your review was saved, but the token reward could not be applied. Please check again later.",
    validationSatisfaction: "Please select your satisfaction level.",
    missingLink: "This review link is missing required information.",
    contextNotFound: "Room or player information could not be found.",
    invalidLink: "This review link is invalid.",
    contextLoadFailed:
      "Could not load the room and player information. Please try again shortly.",
    contextLoadFailedShort: "Could not load the review details.",
    submitFailedRetry: "Could not save your review. Please try again shortly.",
    submitInvalid: "Please check the review link or your input.",
    submitFailed: "Something went wrong while submitting your review. Please try again shortly.",
    submitFailedShort: "Could not save your review.",
    botBlockedTitle: "This review cannot be submitted",
    botBlockedMessage: "Bot players cannot submit reviews.",
    contextTitle: (context) =>
      `${context.game.title} / ${numberPrefixEn(context)}${context.player.nickname}`,
  },
  ja: {
    eyebrow: "ssobig playroom",
    title: "プレイレビュー",
    introDescription:
      "プレイ後に残った余韻をお聞かせください。いただいた声は、次の Playroom をより良い物語に育てる力になります。",
    loading: "プレイ情報を確認しています。",
    loadingHint: "まもなくレビューを作成できます。",
    unavailableEyebrow: "レビューリンク確認",
    unavailableTitle: "レビューを作成できません",
    targetLabel: "レビューするプレイ",
    rewardNotice:
      "SSOBIG のニュースと特典案内の受信に同意してレビューを投稿すると、SsoBig Tool で使える30トークンを付与します。",
    newsletterConsentLabel: "SSOBIG のニュースと特典案内を受け取ります",
    newsletterConsentDescription:
      "新作コンテンツ、イベント、クーポン案内をメール/SMS/KakaoTalkで受け取れます。同意しなくてもレビュー投稿とサービス利用は可能です。",
    newsletterAlreadyConsented:
      "すでにSSOBIGのニュースと特典案内への同意が確認されているため、追加のチェックなしで特典対象になります。",
    satisfactionLabel: (context) => `「${context.game.title}」のプレイはいかがでしたか？`,
    playExperienceLabel: "マーダーミステリーゲームを何回くらいプレイしましたか？",
    inflowLabel: "このゲームをどのように知りましたか？",
    inflowOtherLabel: "その他の流入経路",
    inflowOtherPlaceholder: "どこで知ったか入力してください。",
    recommendationTargetLabel: "友人にすすめるなら、誰にすすめたいですか？",
    charmPointLabel: "このゲームの魅力はどこにありましたか？",
    charmPointPlaceholder: "その他の回答を入力してください。",
    sequelInterestLabel: "次回作が発売されたらプレイしたいですか？",
    additionalCommentLabel:
      "作者に伝えたい一言やレビューがあれば自由に書いてください。",
    additionalCommentPlaceholder: "ここに入力してください",
    containsSpoilersLabel: "ネタバレを含む",
    containsSpoilersDescription:
      "犯人、結末、どんでん返しなどのネタバレがある場合はチェックしてください。公開レビューでは本文を隠して表示します。",
    submitIdle: "レビューを送信",
    submitEdit: "レビューを修正",
    submitLoading: "保存中",
    submitProgress: [
      "レビューを保存しています。",
      "レビュー作成状況を確認しています。",
      "30トークン特典を処理しています。",
      "まもなく完了します。",
    ],
    submitWaitShort:
      "レビュー保存とトークン付与を同時に処理しているため、少し時間がかかる場合があります。",
    submitWaitLong: "この画面を閉じずに、もう少しお待ちください。",
    submitSuccess: "レビューが保存されました。",
    modalEyebrow: "送信完了",
    modalTitle: "レビュー保存完了",
    modalClose: "OK",
    rewardOptOutWarningEyebrow: "トークン特典確認",
    rewardOptOutWarningTitle: "トークンを受け取れません",
    rewardOptOutWarningMessage:
      "SSOBIGのニュースと特典案内の受信に同意しない場合、レビューは送信されますが30トークンの特典は付与されません。",
    rewardOptOutWarningConfirm: "トークンを受け取らずに送信",
    rewardOptOutWarningCancel: "キャンセル",
    optionalQuestionNumber: "Q7（任意）",
    rewardSuccess: (previous, next, delta) =>
      previous !== null && next !== null
        ? `30トークンの特典が適用され、保有トークンが ${previous} → ${next} に増えました。増加量: +${delta ?? 30}トークン`
        : "30トークンの特典が適用されました。",
    rewardAlready: "このテンプレートのレビュー特典はすでに付与されています。",
    rewardSkipped: "レビューは保存されましたが、特典付与の対象ではありません。",
    rewardFailed: "レビューは保存されましたが、トークン特典を適用できませんでした。しばらくしてから確認してください。",
    validationSatisfaction: "満足度を選択してください。",
    missingLink: "レビューリンクに必要な情報がありません。",
    contextNotFound: "ルームまたはプレイヤー情報が見つかりません。",
    invalidLink: "レビューリンクが正しくありません。",
    contextLoadFailed:
      "ルームとプレイヤー情報を読み込めませんでした。しばらくしてからもう一度お試しください。",
    contextLoadFailedShort: "レビュー作成情報を読み込めませんでした。",
    submitFailedRetry: "レビューの保存に失敗しました。しばらくしてからもう一度送信してください。",
    submitInvalid: "レビューリンクまたは入力内容を確認してください。",
    submitFailed: "レビュー送信中に問題が発生しました。しばらくしてからもう一度お試しください。",
    submitFailedShort: "レビューを保存できませんでした。",
    botBlockedTitle: "レビューを作成できません",
    botBlockedMessage: "bot プレイヤーはレビューを作成できません。",
    contextTitle: (context) =>
      `${context.game.title} / ${numberPrefixJa(context)}${context.player.nickname}`,
  },
  zh: {
    eyebrow: "ssobig playroom",
    title: "游玩评价",
    introDescription:
      "请留下游玩结束后的余韵与感受。你的声音会帮助我们把下一次 Playroom 打磨成更好的故事。",
    loading: "正在确认本次游玩信息。",
    loadingHint: "很快就可以填写评价了。",
    unavailableEyebrow: "评价链接确认",
    unavailableTitle: "无法填写评价",
    targetLabel: "本次游玩",
    rewardNotice:
      "同意接收 SSOBIG 新闻和福利通知并提交评价后，将发放可用于 SsoBig Tool 内容的 30 个代币。",
    newsletterConsentLabel: "接收 SSOBIG 新闻和福利通知",
    newsletterConsentDescription:
      "你可以通过邮件、短信或 KakaoTalk 接收新内容、活动和优惠券通知。不同意也可以提交评价并使用服务。",
    newsletterAlreadyConsented:
      "已确认你同意接收 SSOBIG 新闻和福利通知，无需再次勾选也可计入奖励对象。",
    satisfactionLabel: (context) => `你觉得《${context.game.title}》的游玩体验如何？`,
    playExperienceLabel: "你玩过多少次谋杀推理游戏？",
    inflowLabel: "你是怎么知道这个游戏的？",
    inflowOtherLabel: "其他来源",
    inflowOtherPlaceholder: "请写下你是在哪里知道这个游戏的。",
    recommendationTargetLabel: "如果推荐给朋友，你想推荐给哪类人？",
    charmPointLabel: "这个游戏最吸引你的地方是什么？",
    charmPointPlaceholder: "请输入其他回答。",
    sequelInterestLabel: "如果推出下一部作品，你愿意游玩吗？",
    additionalCommentLabel: "如果有想对作者说的话或评价，请自由填写。",
    additionalCommentPlaceholder: "请在这里输入",
    containsSpoilersLabel: "包含剧透",
    containsSpoilersDescription:
      "如果评价透露了凶手、结局或反转，请勾选此项。公开评价中的内容会被隐藏，读者可以选择查看。",
    submitIdle: "提交评价",
    submitEdit: "修改评价",
    submitLoading: "保存中",
    submitProgress: [
      "正在保存评价。",
      "正在确认评价状态。",
      "正在处理 30 个代币奖励。",
      "即将完成。",
    ],
    submitWaitShort: "评价保存和代币发放需要一点时间。",
    submitWaitLong: "请不要关闭窗口，再稍等一下。",
    submitSuccess: "评价已保存。",
    modalEyebrow: "提交完成",
    modalTitle: "评价保存完成",
    modalClose: "OK",
    rewardOptOutWarningEyebrow: "代币奖励确认",
    rewardOptOutWarningTitle: "将无法获得代币",
    rewardOptOutWarningMessage:
      "如果不同意接收 SSOBIG 新闻和福利通知，评价仍会提交，但不会发放 30 个代币奖励。",
    rewardOptOutWarningConfirm: "不领取代币并提交",
    rewardOptOutWarningCancel: "取消",
    optionalQuestionNumber: "Q7（可选）",
    rewardSuccess: (previous, next, delta) =>
      previous !== null && next !== null
        ? `30 个代币奖励已发放。你的代币余额从 ${previous} 增加到 ${next}。增加量：+${delta ?? 30} 个代币。`
        : "30 个代币奖励已发放。",
    rewardAlready: "此模板的评价奖励已经发放过，不会重复发放。",
    rewardSkipped: "评价已保存，但本次提交不符合奖励条件。",
    rewardFailed: "评价已保存，但代币奖励处理失败。请稍后再确认。",
    validationSatisfaction: "请选择满意度。",
    missingLink: "评价链接缺少必要信息。",
    contextNotFound: "找不到房间或玩家信息。",
    invalidLink: "评价链接无效。",
    contextLoadFailed: "无法加载房间和玩家信息。请稍后重试。",
    contextLoadFailedShort: "无法加载评价信息。",
    submitFailedRetry: "评价保存失败。请稍后重新提交。",
    submitInvalid: "请检查评价链接或输入内容。",
    submitFailed: "提交评价时发生问题。请稍后重试。",
    submitFailedShort: "无法保存评价。",
    botBlockedTitle: "无法填写评价",
    botBlockedMessage: "Bot 玩家不能提交评价。",
    contextTitle: (context) =>
      `${context.game.title} / ${numberPrefixZh(context)}${context.player.nickname}`,
  },
};

export const CHOICE_LABELS: Record<ReviewLanguage, Record<string, string>> = {
  ko: {
    excellent: "🥰 최고예요",
    okay: "🙂 괜찮아요",
    poor: "🥲 아쉬워요",
    "2~5회": "2~5회",
    "6회~15회": "6회~15회",
    "16~25회": "16~25회",
    "26회 이상": "26회 이상",
    "온라인 광고": "온라인 광고",
    "지인 추천": "지인 추천",
    "텀블벅 펀딩": "텀블벅 펀딩",
    "머더 미스터리가 처음인 '입문자'": "머더 미스터리가 처음인 '입문자'",
    "몇 번 해본 적 있는 '경험자'": "몇 번 해본 적 있는 '경험자'",
    "추리에 자신 있는 '고인물'": "추리에 자신 있는 '고인물'",
    "단서를 모아 범인을 추리하는 과정이 재밌었어요":
      "단서를 모아 범인을 추리하는 과정이 재밌었어요",
    "캐릭터가 되어 연기하고 대화하는 롤플레이가 재밌었어요":
      "캐릭터가 되어 연기하고 대화하는 롤플레이가 재밌었어요",
    [CHARM_POINT_OTHER_VALUE]: "기타 답변 작성하기",
    "네 무조건 플레이하고 싶습니다.": "네 무조건 플레이하고 싶습니다.",
    "주제나 스토리를 보고 결정할 것 같습니다.":
      "주제나 스토리를 보고 결정할 것 같습니다.",
    "아니요, 이번 경험으로 충분합니다.": "아니요, 이번 경험으로 충분합니다.",
  },
  en: {
    excellent: "🥰 Excellent",
    okay: "🙂 Good",
    poor: "🥲 Not for me",
    "2~5회": "A few times",
    "6회~15회": "Several times",
    "16~25회": "Quite a lot",
    "26회 이상": "Very experienced",
    "온라인 광고": "Online ad",
    "지인 추천": "Friend recommendation",
    "텀블벅 펀딩": "Tumblbug funding",
    "머더 미스터리가 처음인 '입문자'": "First-time murder mystery players",
    "몇 번 해본 적 있는 '경험자'": "Players with some mystery game experience",
    "추리에 자신 있는 '고인물'": "Players who love solving tough mysteries",
    "단서를 모아 범인을 추리하는 과정이 재밌었어요":
      "Piecing together clues to find the culprit was fun.",
    "캐릭터가 되어 연기하고 대화하는 롤플레이가 재밌었어요":
      "Getting into character and role-playing with others was fun.",
    [CHARM_POINT_OTHER_VALUE]: "Something else",
    "네 무조건 플레이하고 싶습니다.": "Yes, definitely.",
    "주제나 스토리를 보고 결정할 것 같습니다.":
      "Maybe, depending on the theme and story.",
    "아니요, 이번 경험으로 충분합니다.": "Probably not for now.",
  },
  ja: {
    excellent: "🥰 最高です",
    okay: "🙂 よかったです",
    poor: "🥲 惜しかったです",
    "2~5회": "2〜5回",
    "6회~15회": "6〜15回",
    "16~25회": "16〜25回",
    "26회 이상": "26回以上",
    "온라인 광고": "オンライン広告",
    "지인 추천": "知人のおすすめ",
    "텀블벅 펀딩": "Tumblbugファンディング",
    "머더 미스터리가 처음인 '입문자'": "マーダーミステリー初心者",
    "몇 번 해본 적 있는 '경험자'": "何度か遊んだ経験者",
    "추리에 자신 있는 '고인물'": "推理に自信がある上級者",
    "단서를 모아 범인을 추리하는 과정이 재밌었어요":
      "手がかりを集めて犯人を推理する過程が楽しかったです。",
    "캐릭터가 되어 연기하고 대화하는 롤플레이가 재밌었어요":
      "キャラクターになって演じ、会話するロールプレイが楽しかったです。",
    [CHARM_POINT_OTHER_VALUE]: "その他の回答を書く",
    "네 무조건 플레이하고 싶습니다.": "はい、ぜひプレイしたいです。",
    "주제나 스토리를 보고 결정할 것 같습니다.":
      "テーマやストーリーを見て決めたいです。",
    "아니요, 이번 경험으로 충분합니다.": "いいえ、今回の体験で十分です。",
  },
  zh: {
    excellent: "🥰 很喜欢",
    okay: "🙂 还不错",
    poor: "🥲 有些可惜",
    "2~5회": "2-5 次",
    "6회~15회": "6-15 次",
    "16~25회": "16-25 次",
    "26회 이상": "26 次以上",
    "온라인 광고": "线上广告",
    "지인 추천": "朋友推荐",
    "텀블벅 펀딩": "Tumblbug 众筹",
    "머더 미스터리가 처음인 '입문자'": "第一次玩谋杀推理的新手",
    "몇 번 해본 적 있는 '경험자'": "玩过几次的有经验玩家",
    "추리에 자신 있는 '고인물'": "对推理有信心的资深玩家",
    "단서를 모아 범인을 추리하는 과정이 재밌었어요":
      "收集线索并推理凶手的过程很有趣。",
    "캐릭터가 되어 연기하고 대화하는 롤플레이가 재밌었어요":
      "扮演角色并进行对话的过程很有趣。",
    [CHARM_POINT_OTHER_VALUE]: "填写其他回答",
    "네 무조건 플레이하고 싶습니다.": "是的，一定想玩。",
    "주제나 스토리를 보고 결정할 것 같습니다.":
      "会根据主题或故事再决定。",
    "아니요, 이번 경험으로 충분합니다.": "不了，这次体验已经足够。",
  },
};

export function buildChoiceOptions<T extends readonly string[]>(
  values: T,
  language: ReviewLanguage
): ChoiceOption[] {
  return values.map((value) => ({
    value,
    label: CHOICE_LABELS[language][value] || value,
  }));
}

export function rewardMessage(copy: ReviewCopy, reward: RewardResult | null) {
  if (!reward) return copy.rewardSkipped;
  if (reward.status === "rewarded") {
    return copy.rewardSuccess(reward.previousCredit, reward.remainCredit, reward.delta);
  }
  if (reward.status === "already_rewarded") {
    return copy.rewardAlready;
  }
  if (reward.status === "failed") {
    return copy.rewardFailed;
  }
  return copy.rewardSkipped;
}

export function contextErrorMessage(copy: ReviewCopy, status: number, serverError?: string) {
  if (status === 404) {
    return serverError || copy.contextNotFound;
  }

  if (status === 400) {
    return serverError || copy.invalidLink;
  }

  return copy.contextLoadFailed;
}

export function submitErrorMessage(copy: ReviewCopy, status: number, serverError?: string) {
  if (status === 403) {
    return serverError || copy.botBlockedMessage;
  }

  if (status === 502) {
    return copy.submitFailedRetry;
  }

  if (status === 400 || status === 404) {
    return serverError || copy.submitInvalid;
  }

  return copy.submitFailed;
}
