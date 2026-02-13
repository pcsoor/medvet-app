"use client"

import { usePathname } from "next/navigation"
import { useState, useCallback, useEffect } from "react"

import { NavLink, type NavItem } from "@/components/layout/NavLink"
import { Button } from "@/components/ui/Button"

export type { NavItem }

type MobileMenuProps = {
  navItems: NavItem[]
  cta?: NavItem | null
}

export const MobileMenu = ({ navItems, cta }: MobileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  // Close the menu on any route change (e.g. logo click, back/forward)
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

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
