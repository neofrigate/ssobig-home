"use client";

import type { ReactNode } from "react";
import { useSiteLocale } from "@/utils/siteLocale";

const guides = {
  "11namme": {
    en: [
      "Siblings for a Day",
      "Team up with a mystery sibling for a day. Get to know each other, then help one another meet someone special.",
      "Meet your sibling",
      "We pair you at random. Write an introduction that brings out your partner’s best qualities, then share it with the group.",
      "Pass notes and take on missions",
      "Three standing sessions give you time to mingle. Send a private note, introduce your sibling or use a mission to start a conversation.",
      "Compare your dating values",
      "See how your answers overlap on a graph. Explore your ten closest matches at the event and find out what you have in common.",
      "If a date is full, choose a session with waitlist alerts. We’ll contact you if a spot opens. The waitlist can also fill up.",
    ],
    ja: [
      "一日きょうだい",
      "今日だけのきょうだいとペアに。お互いを知って、気になる人との出会いを応援し合いましょう。",
      "きょうだいを紹介",
      "ペアはランダムに決まります。相手の魅力を盛り込んだ紹介文を書き、みんなに伝えましょう。",
      "秘密のメッセージとミッション",
      "立って交流する時間は3回。メッセージを送ったり、きょうだいを紹介したり、ミッションをきっかけに話しかけたりできます。",
      "恋愛観を比べよう",
      "回答の重なりをグラフで確認。会場では相性の良い上位10人を知ることができます。",
      "満席の場合は空席通知を受け付けている回を選んでください。空きが出たらご連絡します。通知登録も定員で締め切ります。",
    ],
    zh: [
      "一日兄妹",
      "和随机搭档做一天兄妹。先了解彼此，再互相助攻，结识心仪的人。",
      "介绍你的兄妹搭档",
      "活动开始时随机配对。为搭档写一份展现魅力的介绍，再介绍给大家。",
      "秘密留言与任务",
      "三轮自由站立交流，给感兴趣的人发私信，介绍自己的搭档，或通过任务主动搭话。",
      "对比恋爱观",
      "通过图表查看答案的重合度，现场还可以了解与你最合拍的十个人。",
      "场次满员时可选择开放候补的场次。有空位时会通知你，候补名额也可能提前满员。",
    ],
  },
  mafia: {
    en: [
      "Insomnia Mafia",
      "Love the twists of a TV strategy show? Join a live game with more than 20 players. Nobody closes their eyes.",
      "Everyone plays at once",
      "Citizens, Mafia, doctors, detectives and other roles vote on their own phones at the same time. The big screen shows results and changes with the game.",
      "The two-hour lineup",
      "Allow 15 minutes for attendance and missions, 15 for instructions, then three rounds of 20, 30 and 30 minutes. Finish with 20 minutes to discuss the game and vote for MVP.",
      "Stay connected",
      "Revisit the game log with new friends. You can also join an optional gathering afterward.",
      "Please register early. We can’t manage a separate waiting list.",
    ],
    ja: [
      "不眠症マフィア",
      "テレビのような心理戦を20人以上で体験。夜も目を閉じないマフィアゲームです。",
      "全員が同時にプレイ",
      "市民、マフィア、医者、警察などがそれぞれのスマホから同時に投票。大画面で結果を確認し、戦況に合わせた演出を楽しめます。",
      "ゲームの流れ",
      "受付とミッション15分、説明15分、20分・30分・30分の3回戦、最後に感想共有とMVP投票が20分です。",
      "ゲームの後も",
      "記録を振り返りながら新しい仲間と交流。希望者は二次会にも参加できます。",
      "個別のキャンセル待ちは受け付けていないため早めにお申し込みください。",
    ],
    zh: [
      "失眠黑手党",
      "喜欢电视综艺里的心理博弈？和20多人一起体验全程不闭眼的黑手党游戏。",
      "全员同步进行",
      "平民、黑手党、医生、警察等角色通过各自手机同时投票。大屏幕实时公布结果，背景随战况变化。",
      "游戏流程",
      "签到和任务15分钟，规则说明15分钟，三轮比赛分别20、30、30分钟，最后20分钟分享感受并投票选出MVP。",
      "游戏结束后",
      "和新朋友一起回顾游戏记录，也可自愿参加续摊。",
      "无法单独管理候补名单，请尽早报名。",
    ],
  },
  manito: {
    en: [
      "Alpha Manito",
      "Meet your secret friend online. This five-day program is for guests who placed in the top three in a Siblings for a Day popularity vote.",
      "How groups form",
      "Matching considers your answers, interests and personalities, with an age gap of up to five years. Groups of six to eight start once matched.",
      "Monday to Thursday · 8–9 pm",
      "Read each day’s prompt and prepare your answers. Spend an hour on anonymous games, missions and conversation. Please make time each evening and respect everyone’s privacy.",
      "Friday reveal",
      "Meet your secret friends in the group chat. Arrange an optional in-person get-together. Friendship is welcome too.",
      "The online program costs ₩30,000. Have your phone ready. The event guide says refunds are available until four days before the start.",
    ],
    ja: [
      "アルファマニト",
      "秘密の友達とオンラインで出会う5日間。一日きょうだいの人気投票で上位3人に入った方限定です。",
      "グループの決め方",
      "回答や興味、性格を考慮し、年齢差5歳以内でマッチング。6〜8人のグループが決まると始まります。",
      "月〜木曜 20〜21時",
      "毎日のテーマを確認し、回答を準備。匿名のゲーム、ミッション、会話を1時間楽しみましょう。毎晩の参加とプライバシーへの配慮をお願いします。",
      "金曜に正体を公開",
      "グループチャットで正体を明かし、希望者は実際に会う約束もできます。友達作りも歓迎です。",
      "オンライン参加費は30,000ウォン。スマホをご用意ください。イベント案内では返金は開始4日前までです。",
    ],
    zh: [
      "阿尔法秘密好友",
      "五天线上结交秘密好友，仅限一日兄妹人气投票前三名参加。",
      "如何分组",
      "结合问卷、兴趣和性格进行匹配，年龄相差不超过五岁。组成6至8人的小组后开始活动。",
      "周一至周四 20至21点",
      "提前查看每日主题并准备答案。每晚一小时匿名游戏、任务与交流。请按时参与并尊重彼此隐私。",
      "周五揭晓身份",
      "在群聊中认识你的秘密好友，可自愿约定线下见面。单纯交朋友也欢迎。",
      "线上活动费用为30,000韩元，请准备好手机。根据活动说明，最晚可在开始前四天退款。",
    ],
  },
} as const;

export default function EventGuide({ event, cover, children }: {
  event: keyof typeof guides;
  cover?: boolean;
  children: ReactNode;
}) {
  const [locale] = useSiteLocale();
  if (locale === "ko") return children;

  const [title, intro, first, a, second, b, third, c, note] = guides[event][locale];
  const accent = event === "mafia" ? "text-violet-300" : "text-pink-300";
  return (
    <section className="bg-[#161419] text-white leading-normal">
      {cover ? (
        <div
          className="bg-cover bg-center px-6 py-12 md:px-10 md:py-16"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(13,10,16,.92), rgba(13,10,16,.72)), url('/ssobig_assets/${event === "mafia" ? "gameorb" : "lovebuddies"}/hero-main.jpg')`,
          }}
        >
          <p className={`text-xs tracking-widest font-bold uppercase ${accent}`}>SsoBig · {event === "manito" ? "Online" : "Offline"}</p>
          <h1 className="my-4 font-bold text-4xl md:text-5xl tracking-tight">{title}</h1>
          <p className="text-lg leading-relaxed text-white/85">{intro}</p>
        </div>
      ) : (
        <div className="space-y-7 px-6 py-10 md:px-10">
          {[[first, a], [second, b], [third, c]].map(([heading, text]) => (
            <div key={heading}>
              <h2 className={`mb-2 text-xl font-bold ${accent}`}>{heading}</h2>
              <p className="text-base leading-relaxed text-white/85">{text}</p>
            </div>
          ))}
          <p className="border-t border-white/20 pt-5 text-sm leading-relaxed text-white/75">{note}</p>
        </div>
      )}
      <details className="border-t border-white/10">
        <summary className="cursor-pointer px-6 py-4 text-sm font-medium md:px-10">
          {{ en: "View original images (Korean)", ja: "韓国語の原画像を見る", zh: "查看韩语原图" }[locale]}
        </summary>
        {children}
      </details>
    </section>
  );
}
