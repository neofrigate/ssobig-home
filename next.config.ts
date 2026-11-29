import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.facebook.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "prod-files-secure.s3.us-west-2.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.s3.us-west-2.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "tlyioijsopxeegzfjlqe.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/playroom-campaign-assets/**",
      },
      {
        protocol: "https",
        hostname: "tlyioijsopxeegzfjlqe.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/playroom-template-card-assets/**",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        port: "",
        pathname: "/v0/b/**",
      },
    ],
    unoptimized: false,
  },
  productionBrowserSourceMaps: true,
  allowedDevOrigins: [
    "https://undepressive-makenzie-supernaturally.ngrok-free.dev",
    "https://leah-energetistic-exhilaratingly.ngrok-free.dev",
  ],
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/",
        permanent: true,
      },
      {
        source: "/privacy_policy",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/privacy_policy.html",
        permanent: true,
      },
      {
        source: "/privacy_policy.html",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/privacy_policy.html",
        permanent: true,
      },
      {
        source: "/terms_of_service",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/terms_of_service.html",
        permanent: true,
      },
      {
        source: "/terms_of_service.html",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/terms_of_service.html",
        permanent: true,
      },
      {
        source: "/refund_policy",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/refund_policy.html",
        permanent: true,
      },
      {
        source: "/refund_policy.html",
        has: [{ type: "host", value: "about.ssobig.com" }],
        destination: "https://www.ssobig.com/refund_policy.html",
        permanent: true,
      },
      {
        source: "/privacy_policy",
        destination: "/privacy_policy.html",
        permanent: true,
      },
      {
        source: "/terms_of_service",
        destination: "/terms_of_service.html",
        permanent: true,
      },
      {
        source: "/refund_policy",
        destination: "/refund_policy.html",
        permanent: true,
      },
      {
        source: "/brand/love_buddies",
        destination: "/offline/11namme",
        permanent: true,
      },
      {
        source: "/brand/love_buddies/detail",
        destination: "/offline/11namme",
        permanent: true,
      },
      {
        source: "/brand/love_buddies/alpha",
        destination: "/offline/manito",
        permanent: true,
      },
      {
        source: "/offline/alpha",
        destination: "/offline/manito",
        permanent: true,
      },
      {
        source: "/brand/game_orb",
        destination: "/legacy/socialing/game-orb",
        permanent: true,
      },
      // Old ad links: game-orb moved under /legacy (2025-12) and left these 404.
      {
        source: "/socialing/game-orb",
        destination: "/legacy/socialing/game-orb",
        permanent: false,
      },
      {
        source: "/socialing/game-orb/event",
        destination: "/legacy/socialing/game-orb/event",
        permanent: false,
      },
      {
        source: "/socialing/love-buddies",
        destination: "/offline/11namme",
        permanent: false,
      },
      // Removed legacy pages (2026-11): keep old URLs off 404.
      {
        source: "/legacy/game-orb/real_genius",
        destination: "/offline/mafia",
        permanent: false,
      },
      {
        source: "/legacy/game-orb/devils-plan",
        destination: "/offline",
        permanent: false,
      },
      {
        source: "/legacy/game-orb/demoday",
        destination: "/offline",
        permanent: false,
      },
      {
        source: "/legacy/love-buddies/detail",
        destination: "/offline/11namme",
        permanent: false,
      },
      {
        source: "/legacy/love-buddies/detail2",
        destination: "/offline/11namme",
        permanent: false,
      },
      {
        source: "/legacy/love-buddies/day_nammae",
        destination: "/offline/11namme",
        permanent: false,
      },
      {
        source: "/legacy/socialing/love-buddies",
        destination: "/offline/11namme",
        permanent: false,
      },
      {
        source: "/legacy/socialing",
        destination: "/offline",
        permanent: false,
      },
      {
        source: "/offline/11nam",
        destination: "/offline/11namme",
        permanent: false,
      },
      {
        source: "/brand/game_orb/real_genius",
        destination: "/offline/mafia",
        permanent: true,
      },
      {
        source: "/offline/social_genius",
        destination: "/offline/mafia",
        permanent: true,
      },
      {
        source: "/socialing/love-buddies/11namme",
        destination: "/offline/11namme",
        permanent: true,
      },
      {
        source: "/offline/11namme에",
        destination: "/offline/11namme",
        permanent: true,
      },
      {
        source: "/socialing/love-buddies/alpha",
        destination: "/offline/manito",
        permanent: true,
      },
      {
        source: "/socialing/game-orb/social_genius",
        destination: "/offline/mafia",
        permanent: true,
      },
      {
        source: "/lovebuddies",
        destination: "https://www.ssobig.com/offline/11namme",
        permanent: true,
      },
      {
        source: "/realgenius",
        destination: "https://www.ssobig.com/offline/mafia",
        permanent: true,
      },
      {
        source: "/manito",
        destination: "https://www.ssobig.com/offline/manito",
        permanent: true,
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: "ice-crusher",
  project: "ssobig-home",
  authToken: process.env.SENTRY_AUTH_TOKEN,
  debug: Boolean(process.env.SENTRY_DEBUG),
  silent: !process.env.CI,
  widenClientFileUpload: true,
  sourcemaps: {
    assets: [
      ".next/static/chunks/**/*.js",
      ".next/static/chunks/**/*.js.map",
    ],
    deleteSourcemapsAfterUpload: false,
  },
  release: {
    setCommits: {
      auto: true,
      ignoreEmpty: true,
      ignoreMissing: true,
    },
  },
});
