/**
 * Sentry environment name, so staging errors don't show up as "production".
 *
 * Server and edge: set SENTRY_ENVIRONMENT on the deployment (e.g. "staging").
 * Without it, the environment is derived from NEXT_PUBLIC_SERVER_URL.
 * Browser: derived from the hostname, which needs no build-time variable.
 */
export function getSentryEnvironment(): string {
  if (typeof window !== "undefined") {
    return window.location.hostname.startsWith("staging.") ? "staging" : "production"
  }

  if (process.env.SENTRY_ENVIRONMENT) return process.env.SENTRY_ENVIRONMENT

  return process.env.NEXT_PUBLIC_SERVER_URL?.includes("://staging.") ? "staging" : "production"
}

/**
 * Server errors caused by bots and vulnerability scanners sending malformed
 * POST requests to arbitrary paths. Next.js rejects them correctly; they are
 * not actionable and only hide real errors.
 */
export const IGNORED_SERVER_ERRORS: (string | RegExp)[] = [
  "Failed to find Server Action",
  "Failed to parse body as FormData",
  "The router state header was sent but could not be parsed",
]

/**
 * Browser errors thrown by third-party code injected into the page, not by this app.
 */
export const IGNORED_CLIENT_ERRORS: (string | RegExp)[] = [
  // Facebook / Instagram in-app browser on Android
  "Java object is gone",
]
