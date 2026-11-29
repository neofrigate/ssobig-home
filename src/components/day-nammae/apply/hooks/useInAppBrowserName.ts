import { useEffect, useState } from "react";
import { getCurrentInAppBrowserName } from "../lib/in-app-browser";

export function useInAppBrowserName() {
  const [inAppBrowserName, setInAppBrowserName] = useState("");

  useEffect(() => {
    setInAppBrowserName(getCurrentInAppBrowserName());
  }, []);

  return inAppBrowserName;
}
