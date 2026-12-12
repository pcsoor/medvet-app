// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs"

import { getSentryEnvironment, IGNORED_CLIENT_ERRORS } from "@/lib/sentryEnvironment"

Sentry.init({
  dsn: "https://c12c7f14eab90b786fe9700e7d47793a@o4511135696814080.ingest.de.sentry.io/4511135704416336",
  enabled: process.env.NODE_ENV === "production",
  environment: getSentryEnvironment(),
  ignoreErrors: IGNORED_CLIENT_ERRORS,

  tracesSampleRate: 0.2,
  enableLogs: true,
  sendDefaultPii: false,

  beforeSendTransaction(event) {
    if (event.transaction?.startsWith("/admin")) return null
    return event
  },

  initialScope: {
    tags: {
      traffic_type: "user",
    },
  },
})

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
