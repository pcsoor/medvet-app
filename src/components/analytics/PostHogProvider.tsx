"use client"

import { PostHogProvider as PHProvider } from "posthog-js/react"

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  console.log("PostHog key:", process.env.NEXT_PUBLIC_POSTHOG_KEY)
  console.log("PostHog host:", process.env.NEXT_PUBLIC_POSTHOG_HOST)
  return (
    <PHProvider
      apiKey={process.env.NEXT_PUBLIC_POSTHOG_KEY!}
      options={{
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com",
        person_profiles: "identified_only",
        capture_pageview: false,
        capture_pageleave: true,
        before_send: (event) => {
          if (event?.properties?.["$current_url"]?.includes("/admin")) return null
          return event
        },
      }}
    >
      {children}
    </PHProvider>
  )
}
