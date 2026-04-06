export const getLocalizedUrl = (url: string, currentLocale: string) => {
  if (!url || url.startsWith("http")) return url

  let cleanUrl = url
  if (cleanUrl.startsWith("/en/")) {
    cleanUrl = cleanUrl.replace("/en/", "/")
  } else if (cleanUrl === "/en") {
    cleanUrl = "/"
  }

  if (currentLocale === "hu") return cleanUrl

  if (currentLocale === "en") {
    if (cleanUrl.startsWith("/#")) {
      return `/en${cleanUrl.substring(1)}`
    }
  }

  return cleanUrl
}
