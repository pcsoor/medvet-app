"use client"

import { usePlausible } from "next-plausible"

type DeveloperLinkProps = {
  href: string
  label: string
}

export function DeveloperLink({ href, label }: DeveloperLinkProps) {
  const plausible = usePlausible()

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="footer__link"
      onClick={() => {
        plausible("developer_link_click", { props: { href, label } })
      }}
    >
      {label}
    </a>
  )
}
