"use client"

import Link from "next/link"
import { useState, useCallback } from "react"

import { Button } from "@/components/ui/Button"

export type NavItem = {
  id: string
  label: string
  href: string
  newTab: boolean | null
}

type MobileMenuProps = {
  navItems: NavItem[]
  cta?: NavItem | null
}

const NavLink = ({
  item,
  onClick,
  children,
}: {
  item: NavItem
  onClick: () => void
  children: React.ReactNode
}) => (
  <Link
    href={item.href}
    target={item.newTab ? "_blank" : "_self"}
    rel={item.newTab ? "noopener noreferrer" : undefined}
    onClick={onClick}
  >
    {children}
  </Link>
)

export const MobileMenu = ({ navItems, cta }: MobileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  const closeMenu = useCallback(() => {
    setIsOpen(false)
  }, [])

  return (
    <>
      <button
        className={`header__menu-toggle ${isOpen ? "header__menu-toggle--open" : ""}`}
        onClick={toggleMenu}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        className={`header__mobile-menu ${isOpen ? "header__mobile-menu--open" : ""}`}
        aria-label="Mobile navigation"
      >
        <ul>
          {navItems.map((item) => (
            <li key={item.id}>
              <NavLink item={item} onClick={closeMenu}>
                {item.label}
              </NavLink>
            </li>
          ))}

          {cta && (
            <li className="mobile-cta">
              <NavLink item={cta} onClick={closeMenu}>
                <Button size="lg">{cta.label}</Button>
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
    </>
  )
}
