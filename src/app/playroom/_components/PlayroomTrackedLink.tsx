"use client";

import { useState, useEffect } from "react";
import { trackLinkClick } from "../../../utils/gtag";
import { safeFbq } from "../../../utils/metaPixel";

import { type TrackedLinkProps } from "../_lib/playroomPageTypes";
import {
  appendPlayroomTrackingParams,
  buildTemplateClickPayload,
  buildViewContentPayload,
} from "../_lib/playroomPageTracking";

export function TrackedLink({
  href,
  title,
  sourceArea,
  price,
  templateId,
  className,
  children,
}: TrackedLinkProps) {
  const [trackedHref, setTrackedHref] = useState(href);
  const isExternalHref = /^https?:\/\//i.test(trackedHref);

  useEffect(() => {
    setTrackedHref(appendPlayroomTrackingParams(href));
  }, [href]);

  const handleClick = () => {
    const payload = buildTemplateClickPayload({
      href: trackedHref,
      title,
      price,
      sourceArea,
      templateId,
    });

    trackLinkClick({
      linkUrl: trackedHref,
      linkText: title,
      brandPage: "playroom",
      buttonType: sourceArea,
      destination: payload.destination_host ?? "external",
    });
    safeFbq("trackCustom", "TemplateClick", payload);

    const viewContentPayload = buildViewContentPayload({
      href: trackedHref,
      title,
      templateId,
    });
    if (viewContentPayload) {
      safeFbq("track", "ViewContent", viewContentPayload);
    }
  };

  return (
    <a
      href={trackedHref}
      target={isExternalHref ? "_blank" : undefined}
      rel={isExternalHref ? "noopener noreferrer" : undefined}
      className={className}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
