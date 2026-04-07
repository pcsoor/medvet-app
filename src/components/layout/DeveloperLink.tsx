"use client"

import { usePlausible } from "next-plausible"

type DeveloperLinkProps = {
  href: string
  label: string
}

export function DeveloperLink({ href, label }: DeveloperLinkProps) {
  const plausible = usePlausible()

  const handleClick = () => {
    plausible("developer_link_click", { props: { href, label } })

    // Track click in Payload global
    fetch("/api/track/developer-click", {
      method: "POST",
      keepalive: true,
    }).catch((err) => console.error("Failed to track developer link click:", err))
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="footer__link"
      onClick={handleClick}
    >
      {label}
    </a>
  )
}
