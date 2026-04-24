import * as Sentry from "@sentry/nextjs"
import { NextRequest } from "next/server"
import createMiddleware from "next-intl/middleware"

import { routing } from "@/i18n/routing"

const intlMiddleware = createMiddleware(routing)

export default function middleware(req: NextRequest) {
  Sentry.setTag("traffic_type", req.nextUrl.pathname.startsWith("/admin") ? "cms_admin" : "user")
  return intlMiddleware(req)
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|admin|.*\\..*).*)",
}
