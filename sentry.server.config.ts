// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs"

import { getSentryEnvironment, IGNORED_SERVER_ERRORS } from "@/lib/sentryEnvironment"

Sentry.init({
  dsn: "https://c12c7f14eab90b786fe9700e7d47793a@o4511135696814080.ingest.de.sentry.io/4511135704416336",
  enabled: process.env.NODE_ENV === "production",
  environment: getSentryEnvironment(),
  ignoreErrors: IGNORED_SERVER_ERRORS,

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 0.2,
  enableLogs: true,
  sendDefaultPii: false,

  beforeSendTransaction(event) {
    if (event.transaction?.startsWith("/admin")) return null
    return event
  },
})
