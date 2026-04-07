export const getLocalizedUrl = (url: string) => {
  if (!url || url.startsWith("http")) return url

  let cleanUrl = url
  if (cleanUrl.startsWith("/en/")) {
    cleanUrl = cleanUrl.replace("/en/", "/")
  } else if (cleanUrl === "/en") {
    cleanUrl = "/"
  }

  return cleanUrl
}
