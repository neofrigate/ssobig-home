#!/usr/bin/env bash
# PR을 병합하기 전에 상태·대상 브랜치·HEAD SHA·충돌·CI를 점검하고, 모두 통과할 때만 병합한다.
# 사용법: bash scripts/pr_merge_checked.sh <PR번호> <예상 HEAD SHA> [--merge|--squash] [--dry-run]
set -euo pipefail

DEFAULT_METHOD="merge"

usage() {
  echo "사용법: bash scripts/pr_merge_checked.sh <PR번호> <예상 HEAD SHA> [--merge|--squash] [--dry-run]" >&2
  echo "  기본 병합 방식: --${DEFAULT_METHOD}" >&2
  echo "  --dry-run: 점검 결과만 출력하고 병합하지 않는다" >&2
}

if ! command -v gh >/dev/null 2>&1; then
  echo "gh CLI를 찾을 수 없습니다." >&2
  usage
  exit 2
fi

method="$DEFAULT_METHOD"
dry_run=0
positional=()
for arg in "$@"; do
  case "$arg" in
    --merge) method="merge" ;;
    --squash) method="squash" ;;
    --dry-run) dry_run=1 ;;
    -h|--help) usage; exit 2 ;;
    -*) echo "알 수 없는 옵션: $arg" >&2; usage; exit 2 ;;
    *) positional+=("$arg") ;;
  esac
done

if [ "${#positional[@]}" -ne 2 ]; then
  usage
  exit 2
fi

pr="${positional[0]}"
expected_sha="${positional[1]}"

if ! [[ "$pr" =~ ^[0-9]+$ ]]; then
  echo "PR 번호는 숫자여야 합니다: $pr" >&2
  usage
  exit 2
fi
if ! [[ "$expected_sha" =~ ^[0-9a-fA-F]{7,40}$ ]]; then
  echo "예상 HEAD SHA는 7자 이상 16진수여야 합니다: $expected_sha" >&2
  usage
  exit 2
fi
expected_sha="$(printf '%s' "$expected_sha" | tr 'A-F' 'a-f')"

# gh pr view를 한 번만 부르고, gh 내장 jq로 한 줄씩 요약한다(별도 jq 설치 불필요).
# 첫 줄: PR<TAB>state<TAB>isDraft<TAB>base<TAB>headOid<TAB>mergeable<TAB>url
# 이후 줄: CHECK<TAB>이름<TAB>PENDING|결론
summary_filter='
  (["PR", .state, (.isDraft|tostring), .baseRefName, .headRefOid, .mergeable, .url] | @tsv),
  ((.statusCheckRollup // [])[] |
    if has("context") or .__typename == "StatusContext" then
      ["CHECK", (.context // "?"),
        (if (.state == "PENDING" or .state == "EXPECTED") then "PENDING" else (.state // "UNKNOWN") end)]
    else
      ["CHECK", (.name // "?"),
        (if .status != "COMPLETED" then "PENDING" else (.conclusion // "UNKNOWN") end)]
    end | @tsv)
'

if ! summary="$(gh pr view "$pr" --json state,isDraft,baseRefName,headRefOid,mergeable,statusCheckRollup,url --jq "$summary_filter")"; then
  echo "PR #$pr 정보를 가져오지 못했습니다." >&2
  exit 1
fi

pr_line="$(printf '%s\n' "$summary" | grep -m1 '^PR	' || true)"
if [ -z "$pr_line" ]; then
  echo "PR #$pr 정보를 해석하지 못했습니다." >&2
  exit 1
fi
IFS=$'\t' read -r _ state is_draft base head_oid mergeable url <<<"$pr_line"

failures=()
echo "PR #$pr: $url"

if [ "$state" = "OPEN" ]; then
  echo "  [통과] state가 OPEN"
else
  failures+=("state가 OPEN이 아님 (현재: $state)")
fi

if [ "$is_draft" = "false" ]; then
  echo "  [통과] draft 아님"
else
  failures+=("draft PR임")
fi

if [ "$base" = "main" ]; then
  echo "  [통과] base 브랜치가 main"
else
  failures+=("base 브랜치가 main이 아님 (현재: $base)")
fi

if [[ "$head_oid" == "$expected_sha"* ]]; then
  echo "  [통과] HEAD SHA 일치 ($head_oid)"
else
  failures+=("HEAD SHA 불일치 (예상: $expected_sha, 실제: $head_oid)")
fi

if [ "$mergeable" = "CONFLICTING" ]; then
  failures+=("충돌이 있어 병합할 수 없음 (mergeable: CONFLICTING)")
else
  echo "  [통과] 충돌 없음 (mergeable: $mergeable)"
fi

check_total=0
check_pending=()
check_failed=()
while IFS=$'\t' read -r kind name result; do
  [ "$kind" = "CHECK" ] || continue
  check_total=$((check_total + 1))
  case "$result" in
    PENDING) check_pending+=("$name") ;;
    SUCCESS|SKIPPED|NEUTRAL) ;;
    *) check_failed+=("$name($result)") ;;
  esac
done <<<"$summary"

if [ "$check_total" -eq 0 ]; then
  echo "  [통과] CI 체크 없음"
elif [ "${#check_pending[@]}" -gt 0 ]; then
  failures+=("CI 진행 중: ${check_pending[*]}")
elif [ "${#check_failed[@]}" -gt 0 ]; then
  failures+=("CI 실패: ${check_failed[*]}")
else
  echo "  [통과] CI 체크 ${check_total}개 모두 성공"
fi
if [ "${#check_pending[@]}" -gt 0 ] && [ "${#check_failed[@]}" -gt 0 ]; then
  failures+=("CI 실패: ${check_failed[*]}")
fi

if [ "${#failures[@]}" -gt 0 ]; then
  echo "병합하지 않습니다. 점검 실패:" >&2
  for f in "${failures[@]}"; do
    echo "  - $f" >&2
  done
  exit 1
fi

if [ "$dry_run" -eq 1 ]; then
  echo "점검 통과. --dry-run이라 병합하지 않습니다. (병합 방식: --$method)"
  exit 0
fi

echo "점검 통과. --$method 방식으로 병합합니다."
gh pr merge "$pr" "--$method" --match-head-commit "$head_oid"

merge_sha="$(gh pr view "$pr" --json mergeCommit --jq '.mergeCommit.oid // ""')"
echo "병합 완료"
echo "  병합 커밋: ${merge_sha:-확인 못 함}"
echo "  PR: $url"
