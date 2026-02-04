import type { Page } from "@/payload-types" // Import your generated type

type Destination = string | Page | null | undefined

export const getHref = (destination: Destination): string | null => {
  if (!destination) return null

  if (typeof destination === "object" && "slug" in destination) {
    return destination.slug === "home" ? "/" : `/${destination.slug}`
  }

  if (typeof destination === "string") {
    return destination
  }

  return null
}
