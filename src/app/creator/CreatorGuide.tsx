"use client";

import { useMessages } from "@/utils/siteLocale";
import messages from "@/messages/creator";
import Image from "next/image";
import type { ReactNode } from "react";
import "./creator.css";
import CopyChip from "./CopyChip";

type Step = { label: string; detail?: ReactNode };
type Path = { tag: string; tab: string; title: string; desc: string; steps: Step[] };

type Gauge = { stops: string[]; on: number; label: string };

function guide(tr: (key: string) => string) {
  const STAGES = [
    { id: "check", name: tr("작품 확인"), sub: tr("원고와 자료 검토") },
    { id: "contract", name: tr("계약"), sub: tr("작품별 조건 협의, 계약 체결") },
    { id: "prepare", name: tr("판매 준비"), sub: tr("쏘빅툴 제작, 테스트, 판매 시작") },
    { id: "settle", name: tr("정산"), sub: tr("6개월마다 정산, 다음 달 말일 지급") },
  ];

  const PATHS: Path[] = [
    {
      tag: tr("이미 출시된 작품"),
      tab: tr("이미 출시된 작품"),
      title: tr("다른 곳에서 출시한 작품"),
      desc: tr("해외 작품처럼 이미 출시된 작품을 쏘빅툴로 들여오는 경우입니다."),
      steps: [
        { label: tr("쏘빅 홈페이지 오른쪽 아래 상담 버튼으로 연락") },
        { label: tr("작품과 자료 전달") },
        { label: tr("쏘빅툴로 제작할 수 있는지 확인") },
      ],
    },
    {
      tag: tr("작품 파일이 있는 경우"),
      tab: tr("작품 파일"),
      title: tr("파일로 작업한 작품"),
      desc: tr("PDF, Docs, HWP 파일 등으로 작업한 작품이 있는 경우입니다."),
      steps: [
        { label: tr("작품 파일 전달"), detail: <CopyChip text="team@ssobig.com" /> },
        { label: tr("쏘빅이 라이터에 옮기기") },
        { label: tr("코멘트로 함께 검수") },
        { label: tr("쏘빅툴 구현 시 주의사항 검토") },
      ],
    },
    {
      tag: tr("쏘빅 라이터 작가님"),
      tab: tr("쏘빅 라이터"),
      title: tr("쏘빅 라이터에서 쓴 작품"),
      desc: tr("쏘빅 라이터에서 작품을 쓰신 경우에는 원고가 라이터에 있어 따로 보내실 파일이 없습니다."),
      steps: [
        {
          label: tr("쏘빅 라이터에서 출품 신청"),
          detail: (
            <>
              <a href="https://writer.ssobig.com" target="_blank" rel="noopener noreferrer">
                writer.ssobig.com
              </a>{" "}
              {tr("→ 작품 출품하기. 7일 안에 답을 드립니다")}
            </>
          ),
        },
        { label: tr("코멘트로 함께 검수") },
        { label: tr("쏘빅툴로 1차 제작"), detail: tr("라이터 원고는 바로 옮길 수 있어 계약 전에 먼저 만들어 봅니다") },
        { label: tr("작가님 확인") },
      ],
    },
  ];

  const TERMS: { name: string; chips: { text: string; on?: boolean }[]; gauge?: Gauge; desc: string }[] = [
    {
      name: tr("이용 방식"),
      chips: [{ text: tr("독점") }, { text: tr("비독점") }],
      desc: tr("비독점이면 다른 판매처에서도 작품을 판매하실 수 있습니다."),
    },
    {
      name: tr("등록 언어"),
      chips: [{ text: tr("한국어") }, { text: tr("일본어") }, { text: tr("영어") }],
      desc: tr("쏘빅툴에서 판매할 언어판입니다. 번역은 작가님 동의를 받아 진행합니다."),
    },
    {
      name: tr("판매 채널"),
      chips: [{ text: tr("쏘빅툴") }, { text: tr("텀블벅") }, { text: tr("기타") }],
      desc: tr("텀블벅 같은 크라우드펀딩은 약 한 달 동안 판매하며, 이 계약이 아니라 별도 특약을 따릅니다."),
    },
    {
      name: tr("가격"),
      chips: [{ text: tr("텀블벅(펀딩)가") }, { text: tr("쏘빅툴 이용권") }],
      desc: tr("펀딩가는 미리 참여해 주시는 분들을 위한 혜택으로 쏘빅툴 정가보다 조금 낮습니다. 가격은 작품마다 작가님과 협의해 함께 수익이 커지는 쪽으로 정합니다."),
    },
    {
      name: tr("수익 배분율"),
      chips: [],
      gauge: { stops: ["10%", "20%", "30%", "40%", "50%"], on: 2, label: tr("작가 몫 10%에서 50% 사이, 기본 30%") },
      desc: tr("기본은 작가님 30%이고, 10~50% 사이에서 조정됩니다. 완성도가 높은 작품은 올라가고, BGM·일러스트·기믹 등 쏘빅의 제작 참여가 많아지면 내려갑니다."),
    },
    {
      name: tr("계약 기간"),
      chips: [],
      gauge: { stops: [tr("1년"), tr("2년"), tr("3년"), tr("4년"), tr("5년")], on: 2, label: tr("1년에서 5년 사이, 기본 3년") },
      desc: tr("판매개시일부터 정한 기간마다 갱신합니다. 변경 요청이 없으면 같은 조건으로 자동 갱신합니다. 변경을 협의해도 합의가 되지 않으면 갱신일부터 신규 판매를 끝냅니다."),
    },
  ];

  const CALC = [
    {
      tab: tr("쏘빅툴"),
      formula: tr("정가(토큰) × 100원 × 수익 배분율"),
      note: tr("할인해서 팔려도 정가로 계산하고, 할인 금액과 결제 수수료는 쏘빅이 부담합니다. 테스트 구매는 매출에서 뺍니다."),
      exampleTitle: tr("정가 300토큰, 수익 배분율 30%"),
      equation: tr("300 × 100원 × 30% = 9,000원"),
      exampleNote: tr("할인가로 팔려도 9,000원이 그대로 작가님 몫(세전 금액)입니다."),
    },
    {
      tab: tr("텀블벅"),
      formula: tr("(총매출 − 텀블벅 수수료 − 마케팅 비용) × 수익 배분율"),
      note: tr("마케팅 비용은 그 작품에 쓴 광고비, 응원권, 프로모션 비용을 합한 금액입니다."),
      exampleTitle: tr("총매출 5,122,000원, 수수료와 마케팅 비용 1,032,000원, 수익 배분율 30%"),
      equation: tr("(5,122,000 − 1,032,000) × 30% = 1,227,000원"),
      exampleNote: tr("순이익 4,090,000원의 30%가 작가님 몫(세전 금액)입니다."),
    },
  ];

  const PREPARE: [string, string, string][] = [
    [
      tr("쏘빅툴로 제작"),
      tr("자료 정리 · 번역 · 디지털 구현 중 정한 일을 맡고, 화면 · 정보 공개 순서 · 분기 · 연출을 구성합니다."),
      "—",
    ],
    [
      tr("테스트 플레이"),
      tr("기본으로 쏘빅이 테스터를 모아 테스트 플레이를 하고 결과를 공유합니다. 원하시면 작가님께도 테스트 링크를 드립니다."),
      tr("결과를 보시고 의견을 주세요. 테스트 링크를 받으시면 혼자 또는 지인들과 직접 플레이해 보실 수도 있습니다."),
    ],
    [tr("보완"), tr("의견을 반영해 고칩니다."), tr("줄거리·결말을 바꿔야 할 때는 동의 여부를 정해 주세요.")],
    [
      tr("판매 페이지 준비"),
      tr("판매 페이지와 구매 안내를 준비하고, 쏘빅 채널 · SNS · 관련 커뮤니티에서 작품을 소개합니다."),
      tr("소개 문구를 확인해 주세요."),
    ],
    [
      tr("판매 시작"),
      tr("판매개시일에 판매를 시작합니다. 구매자 문의는 쏘빅이 받아 답하고 환불도 처리합니다. 작품 내용과 관련된 문의는 작가님께 연락드려 함께 답합니다. 오류 수정과 업데이트도 반영합니다."),
      tr("작품 내용 관련 문의로 연락드리면 답변을 함께 정해 주세요. 그 밖의 문의와 환불은 따로 하실 일이 없습니다."),
    ],
  ];


  return { STAGES, PATHS, TERMS, CALC, PREPARE };
}

function GaugeBar({ gauge }: { gauge: Gauge }) {
  const tr = useMessages(messages);
  const pos = (i: number) => `${(i / (gauge.stops.length - 1)) * 100}%`;
  return (
    <div className="gauge" role="img" aria-label={gauge.label}>
      <span className="track" aria-hidden="true" />
      <span className="fill" style={{ width: pos(gauge.on) }} aria-hidden="true" />
      {gauge.stops.map((s, i) => (
        <span key={s} className={i === gauge.on ? "stop on" : "stop"} style={{ left: pos(i) }} aria-hidden="true">
          <i className="dot" />
          <span className="lab">{i === gauge.on ? `${s} · ${tr("기본")}` : s}</span>
        </span>
      ))}
    </div>
  );
}

function Flow({ items }: { items: string[] }) {
  return (
    <div className="flow">
      {items.map((t, i) => (
        <span key={t} className="flow-item">
          {i > 0 && <i aria-hidden="true">→</i>}
          <span className={i === items.length - 1 ? "flow-step last" : "flow-step"}>{t}</span>
        </span>
      ))}
    </div>
  );
}

function SecHead({ small, title, desc }: { small: string; title: string; desc: string }) {
  return (
    <div className="sec-head">
      <small>{small}</small>
      <h2>{title}</h2>
      <p>{desc}</p>
    </div>
  );
}

export default function CreatorGuide() {
  const tr = useMessages(messages);
  const { STAGES, PATHS, TERMS, CALC, PREPARE } = guide(tr);
  return (
    <div className="creator-page">
      <div className="wrap">
        <header className="cover">
          <div className="eyebrow">{tr("쏘빅툴 작가 안내")}</div>
          <h1>
            {tr("작품을 쏘빅툴에서")}{" "}
            <br />
            {tr("판매하기까지")}
          </h1>
          <p>
            {tr("쏘빅툴에 작품을 등록해 이용권을 판매하기까지의 과정입니다.")}{" "}
            <b>{tr("작품 확인 · 계약 · 판매 준비 · 정산")}</b>{" "}{tr("순서로 진행하며, 작품 확인 방법만 경로에 따라 다릅니다.")}
          </p>
          <ol className="stages" aria-label={tr("네 단계")}>
            {STAGES.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <small>{tr("N단계").replace("N", String(i + 1))}</small>
                  <b>{s.name}</b>
                  <span>{s.sub}</span>
                </a>
              </li>
            ))}
          </ol>
        </header>

        <section id="check">
          <SecHead
            small={tr("1단계 · 원고와 자료 검토")}
            title={tr("작품 확인")}
            desc={tr("이미 출시한 작품, 파일로 가진 작품, 쏘빅 라이터에서 쓴 작품 모두 등록하실 수 있습니다.")}
          />
          <div className="path-tabs">
            {PATHS.map((p, i) => (
              <input
                key={i}
                type="radio"
                name="path-tab"
                id={`path-tab-${i}`}
                defaultChecked={i === 0}
                aria-label={p.tab}
              />
            ))}
            <div className="tabs" aria-hidden="true">
              {PATHS.map((p, i) => (
                <label key={i} htmlFor={`path-tab-${i}`}>
                  {p.tab}
                </label>
              ))}
            </div>
          <div className="paths">
            {PATHS.map((p) => (
              <article className="path" key={p.title}>
                <span className="tag">{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <ol>
                  {p.steps.map((s, i) => (
                    <li key={s.label}>
                      <em>{i + 1}</em>
                      <span>
                        {s.label}
                        {s.detail && <small>{s.detail}</small>}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
          </div>
          <div className="note">
            {tr("작품에 쓰는 그림·음원 같은 자료를 작가님께서 직접 준비하시는 경우, 상업적 이용에 필요한 저작권(이용권)을 확보해 주세요.")}
            <br />
            {tr("검토를 위해 받은 원고와 자료는 쏘빅 안에서만 보며, 어디에도 공개하지 않습니다.")}
            <br />
            {tr("계약하지 않으시더라도 작품에 대한 권리는 그대로 작가님께 있습니다.")}
          </div>
        </section>

        <section id="contract">
          <SecHead
            small={tr("2단계 · 작품별 조건 협의, 계약 체결")}
            title={tr("계약")}
            desc={tr("작품 확인 결과를 바탕으로 쏘빅이 작품별 조건표를 제안하고, 작가님과 협의해 정합니다.")}
          />
          <div className="tbl">
            <table>
              <thead>
                <tr>
                  <th>{tr("항목")}</th>
                  <th>{tr("선택지")}</th>
                  <th>{tr("설명")}</th>
                </tr>
              </thead>
              <tbody>
                {TERMS.map((t) => (
                  <tr key={t.name}>
                    <td className="cell-name">{t.name}</td>
                    <td className="chips-cell">
                      {t.gauge ? (
                        <GaugeBar gauge={t.gauge} />
                      ) : (
                        <div className="chips">
                          {t.chips.map((c) => (
                            <span key={c.text} className={c.on ? "chip on" : "chip"}>
                              {c.text}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>{t.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3>{tr("계약 순서")}</h3>
          <Flow items={[tr("조건 제안"), tr("계약서 초안 검토"), tr("조정·반영"), tr("기본계약 동의"), tr("작품 등록·계약 성립")]} />
          <ul className="plain">
            <li>
              <b>{tr("저작권은 작가님께 그대로 있습니다.")}</b>
            </li>
            <li>
              {tr("첫 계약에 한 번만 동의하시면, 이후 작품은 한 편씩 등록을 신청해 작품별 조건을 정하시면 됩니다.")}
            </li>
            <li>{tr("쏘빅이 확정 조건과 판매개시일을 안내하고, 보관용 계약서를 드립니다.")}</li>
            <li>
              {tr("판매를 그만두고 싶으셔도 계약 만료일까지는 계약한 대로 판매합니다. 만료 뒤에는 작품을 숨김 처리해 더 팔리지 않게 합니다. 작품을 지우는 것이 아니라서 이미 구매한 분은 계속 이용할 수 있고, 남은 작가님 몫도 정산해 드립니다.")}
            </li>
          </ul>
        </section>

        <section id="prepare">
          <SecHead
            small={tr("3단계 · 쏘빅툴 제작, 테스트, 판매 시작")}
            title={tr("판매 준비")}
            desc={tr("계약을 마치면 쏘빅이 작품을 쏘빅툴로 제작하고, 테스트와 보완을 거쳐 판매를 시작합니다.")}
          />
          <div className="tbl scroll">
            <table>
              <thead>
                <tr>
                  <th>{tr("순서")}</th>
                  <th>{tr("쏘빅이 하는 일")}</th>
                  <th>{tr("작가님이 하시는 일")}</th>
                </tr>
              </thead>
              <tbody>
                {PREPARE.map(([step, ssobig, author]) => (
                  <tr key={step}>
                    <td className="cell-name">{step}</td>
                    <td data-label={tr("쏘빅이 하는 일")}>{ssobig}</td>
                    <td data-label={tr("작가님이 하시는 일")}>{author}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="settle">
          <SecHead
            small={tr("4단계 · 6개월마다 정산, 다음 달 말일 지급")}
            title={tr("정산")}
            desc={tr("쏘빅툴은 정가, 텀블벅은 순이익을 기준으로 정산합니다. 작가님이 따로 내시는 비용은 없습니다.")}
          />
          <div className="calc-tabs">
            {CALC.map((c, i) => (
              <input key={c.tab} type="radio" name="calc-tab" id={`calc-tab-${i}`} defaultChecked={i === 0} aria-label={c.tab} />
            ))}
            <div className="tabs" aria-hidden="true">
              {CALC.map((c, i) => (
                <label key={c.tab} htmlFor={`calc-tab-${i}`}>
                  {c.tab}
                </label>
              ))}
            </div>
            {CALC.map((c, i) => (
              <div className={`calc p${i}`} key={c.tab}>
                <div className="row">
                  <small>{tr("계산식")}</small>
                  <b className="formula">{c.formula}</b>
                </div>
                <div className="row">
                  <small>{tr("예시")}</small>
                  <div>
                    <span className="cond">{c.exampleTitle}</span>
                    <b className="eq">{c.equation}</b>
                    <span className="cond">{c.exampleNote}</span>
                  </div>
                </div>
                <div className="row">
                  <small>{tr("설명")}</small>
                  <p>{c.note}</p>
                </div>
              </div>
            ))}
          </div>

          <h3>{tr("정산 일정")}</h3>
          <Flow items={[tr("6개월 집계 마감"), tr("정산 명세서 발송"), tr("원천징수 반영"), tr("다음 달 말일까지 지급")]} />
          <ul className="plain">
            <li>
              {tr("1월~6월 판매분은 7월 31일까지, 7월~12월 판매분은 다음 해 1월 31일까지 정산 명세서와 함께 지급합니다.")}
            </li>
            <li>{tr("판매 현황은 작가 대시보드에서 언제든 보실 수 있고, 확정된 정산 금액은 6개월마다 정산 명세서로 보내 드립니다.")}</li>
            <li>{tr("원천징수 대상이면 세금을 떼고 지급합니다.")}</li>
            <li>
              {tr("국내 계좌는 원화로, 일본 계좌는 엔화로 보내 드립니다. 그 밖의 해외 계좌는 첫 지급 전에 지급 통화를 정합니다. 해외 송금 수수료는 쏘빅이 부담합니다.")}
            </li>
          </ul>

          <h3>{tr("작가 대시보드에서 확인하세요")}</h3>
          <p className="shots-intro">
            {tr("매출 현황을 실시간으로 확인하실 수 있도록 작가 대시보드를 제공해 드립니다. 초대받은 이메일로 로그인하시면 판매·리뷰·정산 내역을 직접 보실 수 있습니다.")}
          </p>
          <div className="shots">
            <figure className="shot">
              <Image
                src="/creator/settlement-sample-v5.jpg"
                alt={tr("작가 대시보드 정산 화면 예시. 누적 정산 수익과 채널별 판매, 정산 비율, 내 정산액이 표시됩니다.")}
                width={2000}
                height={1026}
                sizes="(max-width: 760px) 100vw, 1032px"
              />
              <figcaption>
                <b>{tr("정산")}</b>{" "}{tr("· 작품별·채널별 정산 금액")}
              </figcaption>
            </figure>
            <figure className="shot">
              <Image
                src="/creator/dashboard-sample-v5.jpg"
                alt={tr("작가 대시보드 화면 예시. 누적 판매, 채널별 판매, 만족도, 누적 판매 실적 그래프, 플레이어 분포, 최근 리뷰가 표시됩니다.")}
                width={2000}
                height={1628}
                sizes="(max-width: 760px) 100vw, 1032px"
              />
              <figcaption>
                <b>{tr("대시보드")}</b>{" "}{tr("· 판매 실적, 플레이어 분포, 리뷰")}
              </figcaption>
            </figure>
          </div>
          <p className="shots-note">{tr("*실제 작가 대시보드 화면이며, 작품 정보와 수치는 예시입니다.")}</p>
        </section>

        <footer className="creator-footer">{tr("쏘빅툴 작가 안내 · 주식회사 쏘빅")}</footer>
      </div>
    </div>
  );
}
