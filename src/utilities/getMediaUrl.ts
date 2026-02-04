/**
 * Processes media resource URL to ensure proper formatting
 * @param url The original URL from the resource
 * @param cacheTag Optional cache tag to append to the URL
 * @returns Properly formatted URL with cache tag if provided
 */
export const getMediaUrl = (url: string | null | undefined, cacheTag?: string | null): string => {
  if (!url) return ""

  let encodedCacheTag = ""
  if (cacheTag && cacheTag !== "") {
    encodedCacheTag = encodeURIComponent(cacheTag)
  }

  // For both absolute URLs (http/https) and relative URLs (starting with /),
  // just append the cache tag if provided. Don't transform the URL to avoid
  // hydration mismatches between server and client rendering.
  return encodedCacheTag ? `${url}?${encodedCacheTag}` : url
}
