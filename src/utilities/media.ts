import { Media } from "@/payload-types"

export const isMediaObject = (media: string | Media | null | undefined): media is Media => {
  return typeof media === "object" && media !== null && "url" in media
}
