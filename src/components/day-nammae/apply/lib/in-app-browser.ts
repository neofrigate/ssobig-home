import { IN_APP_BROWSER_PATTERNS } from "./constants";

export function getInAppBrowserName(userAgent: string) {
  for (const [name, pattern] of IN_APP_BROWSER_PATTERNS) {
    if (pattern.test(userAgent)) {
      return name;
    }
  }

  return "";
}

export function getCurrentInAppBrowserName() {
  if (typeof window === "undefined") {
    return "";
  }

  return getInAppBrowserName(window.navigator.userAgent);
}

export function getInAppBrowserLabel(inAppBrowserName: string) {
  switch (inAppBrowserName) {
    case "instagram":
      return "인스타그램";
    case "facebook":
      return "페이스북";
    case "kakao":
      return "카카오톡";
    case "naver":
      return "네이버";
    case "line":
      return "라인";
    default:
      return "앱 내";
  }
}
