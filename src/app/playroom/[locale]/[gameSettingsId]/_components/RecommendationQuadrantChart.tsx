import { type PlayroomSiteLocale } from "@/app/playroom/playroomSiteLocale";

import { type PlayroomReviewSummary } from "../_lib/detailTypes";
import { DETAIL_UI_COPY } from "../_lib/detailCopy";
import {
  getRecommendationCopy,
  resolveQuadrantPoint,
} from "../_lib/detailRecommendation";
import { hexToRgbaString } from "../_lib/detailFormat";

export function RecommendationQuadrantChart({
  accentColor,
  quadrant,
  locale,
}: {
  accentColor: string;
  quadrant: PlayroomReviewSummary["quadrant"];
  locale: PlayroomSiteLocale;
}) {
  const axis = getRecommendationCopy(locale).axis;
  const point = resolveQuadrantPoint(quadrant);
  if (!point) {
    return (
      <div className="flex h-[130px] w-[142px] items-center justify-center text-center text-[12px] leading-[18px] text-[#94a3b8]">
        {DETAIL_UI_COPY[locale].noRecommendation}
      </div>
    );
  }

  const chartSize = 92;
  const axisLeft = 42;
  const axisBottom = 22;
  const originX = axisLeft;
  const originY = 8;
  const half = chartSize / 2;
  const inset = 6;
  const markerX = originX + inset + (1 - point.y) * (chartSize - inset * 2);
  const markerY = originY + inset + (1 - point.x) * (chartSize - inset * 2);
  const highlightX = point.y >= 0.5 ? originX : originX + half;
  const highlightY = point.x >= 0.5 ? originY : originY + half;

  return (
    <svg
      viewBox="0 0 142 130"
      className="h-[130px] w-[142px] shrink-0"
      role="presentation"
      focusable="false"
    >
      <rect x={originX} y={originY} width={chartSize} height={chartSize} rx="4" fill="#f8f8f8" />
      <rect
        x={highlightX}
        y={highlightY}
        width={half}
        height={half}
        fill={hexToRgbaString(accentColor, 0.14)}
      />
      <line
        x1={originX + half}
        y1={originY}
        x2={originX + half}
        y2={originY + chartSize}
        stroke="rgba(0,0,0,0.2)"
        strokeWidth="0.5"
        strokeDasharray="4 4"
      />
      <line
        x1={originX}
        y1={originY + half}
        x2={originX + chartSize}
        y2={originY + half}
        stroke="rgba(0,0,0,0.2)"
        strokeWidth="0.5"
        strokeDasharray="4 4"
      />
      <circle cx={markerX} cy={markerY} r="6" fill={accentColor} />
      <text x={originX - 12} y={originY + 16} textAnchor="end" fontSize="10" fill="#767676">
        {axis.experienced}
      </text>
      <text x={originX - 12} y={originY + chartSize - 8} textAnchor="end" fontSize="10" fill="#767676">
        {axis.beginner}
      </text>
      <text x={originX} y={originY + chartSize + axisBottom - 2} textAnchor="start" fontSize="10" fill="#767676">
        {axis.immersion}
      </text>
      <text x={originX + chartSize} y={originY + chartSize + axisBottom - 2} textAnchor="end" fontSize="10" fill="#767676">
        {axis.deduction}
      </text>
    </svg>
  );
}
