import type { PlaytestLocale } from "../../locales";

import { type LanguagePromptCopy } from "./playtestTypes";

export function getLanguagePromptCopy(
  currentLocale: PlaytestLocale,
  targetLocale: PlaytestLocale
): LanguagePromptCopy {
  const targetLabels = {
    ko: { ko: "한국어", en: "Korean", ja: "韓国語", zh: "韩文" },
    en: { ko: "영어", en: "English", ja: "英語", zh: "英文" },
    ja: { ko: "일본어", en: "Japanese", ja: "日本語", zh: "日文" },
    zh: { ko: "중국어", en: "Chinese", ja: "中国語", zh: "中文" },
  } as const;

  if (currentLocale === "ko") {
    return {
      title: `${targetLabels[targetLocale].ko}로 보시겠어요?`,
      body:
        "언어를 바꾸면 현재 작성 중인 내용은 사라집니다. 다음 페이지에서 해당 언어 신청서를 볼 수 있습니다.",
      cancel: "계속 작성하기",
      confirm: `${targetLabels[targetLocale].ko} 신청서 보기`,
    };
  }

  if (currentLocale === "ja") {
    return {
      title: `${targetLabels[targetLocale].ja}版を表示しますか？`,
      body:
        "言語を切り替えると、現在入力中の内容は消えます。次のページで該当言語のフォームを表示できます。",
      cancel: "このまま入力する",
      confirm: `${targetLabels[targetLocale].ja}版フォームを見る`,
    };
  }

  if (currentLocale === "zh") {
    return {
      title: `要切换到${targetLabels[targetLocale].zh}版吗？`,
      body:
        "切换语言后，当前填写的内容会被清除。你可以在下一页继续填写对应语言版本的表单。",
      cancel: "继续填写当前内容",
      confirm: `查看${targetLabels[targetLocale].zh}版表单`,
    };
  }

  return {
    title: `View this form in ${targetLabels[targetLocale].en}?`,
    body:
      "Your current answers will be lost when you switch languages. You can continue on the next page in the selected language.",
    cancel: "Stay here",
    confirm: `View ${targetLabels[targetLocale].en} form`,
  };
}

export const content = {
  en: {
    eyebrow: "ssobig PLAYROOM",
    title: "Early Access Playtest",
    intro:
      "Try ssobig's English-first story mystery games before launch and share your feedback. Selected testers will receive a free play coupon by email.",
    sourcePattern: "Playtest form",
    howItWorks: {
      title: "How it works",
      items: [
        "Submit this form.",
        "We review applications and email selected testers within 3-5 business days.",
        "Selected testers receive a free play coupon and access instructions by email.",
        "Play on web, Android, or iOS, then share brief feedback after playing.",
      ],
    },
    sections: {
      profile: {
        step: "Q1",
        title: "How can we contact you?",
        description: "We will only use this email for playtest access and follow-up.",
      },
      group: {
        step: "Q2",
        title: "Which ssobig title would you most like to try?",
        description: "Choose one title you want to play first.",
      },
      experience: {
        step: "Q3",
        title: "What kind of mystery-game player are you?",
        description: "Choose the closest option.",
      },
      source: {
        step: "Q4",
        title: "Where did you hear about this playtest?",
        description: "Select every channel that applies.",
      },
      motivation: {
        step: "Q5",
        title: "What would you like to help us evaluate?",
        description: "Short notes are enough.",
      },
    },
    labels: {
      name: "Name or nickname",
      email: "Email",
      country: "Country or region",
      sourceOther: "Other channel",
      motivationOther: "Other note",
      detail: "Details",
      rating: "Rating",
      consent:
        "I agree to receive playtest access, coupons, and follow-up emails from ssobig.",
      submit: "Apply for playtest",
      submitting: "Submitting...",
      languageSwitch: "EN",
    },
    placeholders: {
      name: "Alex",
      email: "alex@example.com",
      country: "Select country or region",
      sourceOther: "Tell us where",
      motivationOther: "Tell us what else you want to evaluate",
    },
    experienceOptions: [
      "New to murder mystery",
      "Played digital mystery games",
      "Played tabletop murder mystery",
      "Hosted games before",
    ],
    sourceOptions: ["Reddit", "Discord", "Facebook group", "BoardGameGeek", "Friend", "Other"],
    motivationOptions: [
      "Translation clarity",
      "Story pacing",
      "Onboarding",
      "Group play",
      "Payment flow",
      "Other",
    ],
    validation: {
      required: "Please fill in the required fields.",
      email: "Please enter a valid email address.",
      consent: "Please agree to receive playtest access emails.",
      sourceOther: "Please tell us the other channel.",
      motivationOther: "Please tell us the other note.",
      generic: "We could not submit your signup. Please try again later.",
    },
    successTitle: "Signup received",
    successBody:
      "Thanks. If you are selected, we will send play access and coupon instructions by email.",
    dryRunNote:
      "Preview mode: your submission was saved locally for testing, but the production collection endpoint is not connected yet.",
    storyOptionsLoading: "Loading available titles...",
    storyOptionsError:
      "We could not load the title list right now. Please refresh and try again.",
    storyInfoLinkLabel: "(Click) See title details here",
    languageSwitch: {
      title: "View this form in Korean?",
      body:
        "Your current answers will be lost when you switch languages. You can continue in Korean on the next page.",
      cancel: "Stay here",
      confirm: "View Korean form",
    },
  },
  ko: {
    eyebrow: "ssobig PLAYROOM",
    title: "얼리 액세스 사전 체험 신청",
    intro:
      "쏘빅의 영어권 스토리 추리게임을 정식 출시 전에 먼저 체험하고 의견을 남겨주세요. 선정된 테스터에게는 무료 플레이 쿠폰을 이메일로 보내드립니다.",
    sourcePattern: "Playtest form",
    howItWorks: {
      title: "진행 방식",
      items: [
        "신청서를 제출해주세요.",
        "신청 내용을 확인한 뒤 선정된 분께 3-5영업일 내 이메일로 안내드립니다.",
        "선정된 테스터에게 무료 플레이 쿠폰과 접속 방법을 보내드립니다.",
        "웹, Android, iOS에서 플레이한 뒤 간단한 피드백을 남겨주세요.",
      ],
    },
    sections: {
      profile: {
        step: "Q1",
        title: "연락받을 정보를 알려주세요.",
        description: "플레이 권한과 후속 안내 이메일 발송에만 사용합니다.",
      },
      group: {
        step: "Q2",
        title: "어떤 쏘빅 작품을 가장 해보고 싶나요?",
        description: "가장 먼저 체험해보고 싶은 작품 하나를 선택해주세요.",
      },
      experience: {
        step: "Q3",
        title: "추리게임 경험은 어느 쪽에 가까운가요?",
        description: "가장 가까운 항목을 선택해주세요.",
      },
      source: {
        step: "Q4",
        title: "이 플레이테스트를 어디에서 알게 되었나요?",
        description: "해당되는 채널을 모두 선택해주세요.",
      },
      motivation: {
        step: "Q5",
        title: "어떤 부분을 중점적으로 봐주고 싶나요?",
        description: "짧게 적어주셔도 충분합니다.",
      },
    },
    labels: {
      name: "이름 또는 닉네임",
      email: "이메일",
      country: "국가 또는 지역",
      sourceOther: "기타 채널",
      motivationOther: "기타 메모",
      detail: "상세보기",
      rating: "평점",
      consent:
        "쏘빅의 플레이테스트 권한, 쿠폰, 후속 안내 이메일 수신에 동의합니다.",
      submit: "플레이테스트 신청하기",
      submitting: "신청 제출 중...",
      languageSwitch: "KO",
    },
    placeholders: {
      name: "Alex",
      email: "alex@example.com",
      country: "국가 또는 지역 선택",
      sourceOther: "알게 된 경로를 적어주세요",
      motivationOther: "추가로 확인하고 싶은 내용을 적어주세요",
    },
    experienceOptions: [
      "머더미스터리는 처음",
      "디지털 추리게임 경험 있음",
      "오프라인/보드게임형 머더미스터리 경험 있음",
      "게임 진행/호스트 경험 있음",
    ],
    sourceOptions: ["Reddit", "Discord", "Facebook 그룹", "BoardGameGeek", "지인 추천", "기타"],
    motivationOptions: [
      "번역 자연스러움",
      "스토리 진행 흐름",
      "첫 진입 경험",
      "그룹 플레이",
      "결제 흐름",
      "기타",
    ],
    validation: {
      required: "필수 항목을 입력해주세요.",
      email: "올바른 이메일 주소를 입력해주세요.",
      consent: "플레이테스트 안내 이메일 수신에 동의해주세요.",
      sourceOther: "기타 채널을 입력해주세요.",
      motivationOther: "기타 메모를 입력해주세요.",
      generic: "신청을 제출하지 못했습니다. 잠시 후 다시 시도해주세요.",
    },
    successTitle: "신청이 접수되었습니다",
    successBody:
      "감사합니다. 선정되면 플레이 권한과 쿠폰 안내를 이메일로 보내드리겠습니다.",
    dryRunNote:
      "미리보기 모드: 제출 내용은 로컬 테스트용으로 저장되었지만, 운영 수집 엔드포인트는 아직 연결되지 않았습니다.",
    storyOptionsLoading: "체험 가능한 작품을 불러오는 중입니다...",
    storyOptionsError:
      "작품 목록을 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.",
    storyInfoLinkLabel: "(클릭) 작품정보는 여기서 확인하세요",
    languageSwitch: {
      title: "영어로 보시겠어요?",
      body:
        "언어를 바꾸면 현재 작성 중인 내용은 사라집니다. 다음 페이지에서 영어로 신청서를 볼 수 있습니다.",
      cancel: "계속 작성하기",
      confirm: "영어 신청서 보기",
    },
  },
  ja: {
    eyebrow: "ssobig PLAYROOM",
    title: "先行体験テスター応募",
    intro:
      "ssobigの日本語版ストーリーミステリーゲームを正式リリース前に体験し、ご意見をお聞かせください。選ばれたテスターには無料プレイクーポンをメールでお送りします。",
    sourcePattern: "Playtest form",
    howItWorks: {
      title: "参加の流れ",
      items: [
        "このフォームを送信してください。",
        "内容を確認後、選ばれた方へ3〜5営業日以内にメールでご案内します。",
        "選ばれたテスターには無料プレイクーポンとアクセス方法をメールでお送りします。",
        "Web、Android、iOSでプレイ後、簡単なフィードバックをお寄せください。",
      ],
    },
    sections: {
      profile: {
        step: "Q1",
        title: "連絡先情報を教えてください。",
        description: "プレイ権限とご案内メール送信のためだけに使用します。",
      },
      group: {
        step: "Q2",
        title: "最初に体験してみたいssobig作品はどれですか？",
        description: "最も体験してみたい作品を1つ選んでください。",
      },
      experience: {
        step: "Q3",
        title: "推理ゲーム経験はどれに近いですか？",
        description: "最も近いものを選んでください。",
      },
      source: {
        step: "Q4",
        title: "このプレイテストをどこで知りましたか？",
        description: "当てはまるものをすべて選んでください。",
      },
      motivation: {
        step: "Q5",
        title: "どの部分を重点的に見てみたいですか？",
        description: "短くても大丈夫です。",
      },
    },
    labels: {
      name: "名前またはニックネーム",
      email: "メールアドレス",
      country: "国または地域",
      sourceOther: "その他の経路",
      motivationOther: "その他メモ",
      detail: "詳細を見る",
      rating: "評価",
      consent:
        "ssobigからのプレイテスト権限、クーポン、フォローアップメールの受信に同意します。",
      submit: "プレイテストに応募する",
      submitting: "送信中...",
      languageSwitch: "JA",
    },
    placeholders: {
      name: "Alex",
      email: "alex@example.com",
      country: "国または地域を選択",
      sourceOther: "知ったきっかけを入力してください",
      motivationOther: "追加で確認したい内容を入力してください",
    },
    experienceOptions: [
      "マーダーミステリーは初めて",
      "デジタル推理ゲームの経験あり",
      "オフライン/ボードゲーム型マーダーミステリーの経験あり",
      "ゲーム進行/ホスト経験あり",
    ],
    sourceOptions: ["Reddit", "Discord", "Facebookグループ", "BoardGameGeek", "知人の紹介", "その他"],
    motivationOptions: [
      "翻訳の自然さ",
      "ストーリー進行の流れ",
      "初回体験",
      "グループプレイ",
      "決済フロー",
      "その他",
    ],
    validation: {
      required: "必須項目を入力してください。",
      email: "有効なメールアドレスを入力してください。",
      consent: "プレイテスト案内メールの受信に同意してください。",
      sourceOther: "その他の経路を入力してください。",
      motivationOther: "その他メモを入力してください。",
      generic: "応募を送信できませんでした。しばらくしてから再度お試しください。",
    },
    successTitle: "応募を受け付けました",
    successBody:
      "ありがとうございます。選ばれた場合は、プレイ権限とクーポン案内をメールでお送りします。",
    dryRunNote:
      "プレビューモード: 送信内容はローカルテスト用に保存されましたが、本番収集エンドポイントはまだ接続されていません。",
    storyOptionsLoading: "体験可能な作品を読み込み中です...",
    storyOptionsError:
      "作品一覧を読み込めませんでした。ページを更新してもう一度お試しください。",
    storyInfoLinkLabel: "（クリック）作品情報はこちらで確認してください",
    languageSwitch: {
      title: "英語版を表示しますか？",
      body:
        "言語を切り替えると、現在入力中の内容は消えます。次のページで英語版フォームを表示できます。",
      cancel: "このまま入力する",
      confirm: "英語版フォームを見る",
    },
  },
  zh: {
    eyebrow: "ssobig PLAYROOM",
    title: "抢先体验测试报名",
    intro:
      "欢迎在正式上线前体验ssobig中文版剧情推理游戏，并向我们分享你的反馈。入选的测试者将通过电子邮件收到免费游玩优惠券。",
    sourcePattern: "Playtest form",
    howItWorks: {
      title: "参与流程",
      items: [
        "请先提交这份表单。",
        "我们会审核申请，并在3到5个工作日内向入选者发送邮件。",
        "入选测试者将通过邮件收到免费游玩优惠券和访问方式。",
        "请在Web、Android或iOS上体验后，提交简短反馈。",
      ],
    },
    sections: {
      profile: {
        step: "Q1",
        title: "请填写联系方式。",
        description: "仅用于发送游玩权限和后续通知邮件。",
      },
      group: {
        step: "Q2",
        title: "你最想先体验哪一部ssobig作品？",
        description: "请选择你最想先体验的一部作品。",
      },
      experience: {
        step: "Q3",
        title: "你的推理游戏经验更接近哪一项？",
        description: "请选择最接近的一项。",
      },
      source: {
        step: "Q4",
        title: "你是通过哪里了解到这次测试的？",
        description: "请选择所有符合的渠道。",
      },
      motivation: {
        step: "Q5",
        title: "你最想重点体验哪些部分？",
        description: "简短填写也可以。",
      },
    },
    labels: {
      name: "姓名或昵称",
      email: "电子邮箱",
      country: "国家或地区",
      sourceOther: "其他渠道",
      motivationOther: "其他备注",
      detail: "查看详情",
      rating: "评分",
      consent:
        "我同意接收ssobig发送的测试资格、优惠券以及后续通知邮件。",
      submit: "报名参加测试",
      submitting: "提交中...",
      languageSwitch: "中文",
    },
    placeholders: {
      name: "Alex",
      email: "alex@example.com",
      country: "请选择国家或地区",
      sourceOther: "请填写了解渠道",
      motivationOther: "请填写你想进一步体验的内容",
    },
    experienceOptions: [
      "第一次接触谋杀之谜",
      "有数字推理游戏经验",
      "有线下/桌游类谋杀之谜经验",
      "有主持或带局经验",
    ],
    sourceOptions: ["Reddit", "Discord", "Facebook小组", "BoardGameGeek", "朋友推荐", "其他"],
    motivationOptions: [
      "翻译是否自然",
      "剧情推进节奏",
      "首次上手体验",
      "多人游玩体验",
      "支付流程",
      "其他",
    ],
    validation: {
      required: "请填写必填项。",
      email: "请输入有效的电子邮箱地址。",
      consent: "请同意接收测试通知邮件。",
      sourceOther: "请填写其他渠道。",
      motivationOther: "请填写其他备注。",
      generic: "提交申请失败，请稍后再试。",
    },
    successTitle: "报名已提交",
    successBody:
      "感谢你的报名。如被选中，我们将通过电子邮件发送游玩权限和优惠券说明。",
    dryRunNote:
      "预览模式：提交内容已保存到本地测试记录中，但尚未连接正式收集接口。",
    storyOptionsLoading: "正在加载可体验作品...",
    storyOptionsError:
      "无法加载作品列表，请刷新页面后重试。",
    storyInfoLinkLabel: "（点击）请在这里查看作品信息",
    languageSwitch: {
      title: "要切换到英文版吗？",
      body:
        "切换语言后，当前填写的内容会被清除。你可以在下一页继续填写英文版表单。",
      cancel: "继续填写当前内容",
      confirm: "查看英文版表单",
    },
  },
} as const;
