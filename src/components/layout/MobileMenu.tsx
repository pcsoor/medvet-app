"use client"

import { AnimatePresence, motion } from "framer-motion"
import { usePathname } from "next/navigation"
import { useState, useCallback } from "react"

import { LocaleSwitcher } from "@/components/features/locale-switcher/LocaleSwitcher"
import { NavLink, type NavItem } from "@/components/layout/NavLink"
import { Button } from "@/components/ui/Button"

export type { NavItem }

type MobileMenuProps = {
  navItems: NavItem[]
  cta?: NavItem | null
  menuOpenLabel?: string
  menuCloseLabel?: string
  mobileNavLabel?: string
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
}

const menuVariants = {
  hidden: { x: "100%" },
  visible: {
    x: 0,
    transition: { type: "spring" as const, damping: 25, stiffness: 200 },
  },
  exit: {
    x: "100%",
    transition: { duration: 0.25, ease: "easeIn" as const },
  },
}

const navListVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.15 },
  },
}

const navItemVariants = {
  hidden: { opacity: 0, x: 30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] as const },
  },
}

export const MobileMenu = ({
  navItems,
  cta,
  menuOpenLabel = "Menü megnyitása",
  menuCloseLabel = "Menü bezárása",
  mobileNavLabel = "Mobil navigáció",
}: MobileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const [prevPathname, setPrevPathname] = useState(pathname)

  if (prevPathname !== pathname) {
    setPrevPathname(pathname)
    setIsOpen(false)
  }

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
        aria-label={isOpen ? menuCloseLabel : menuOpenLabel}
        aria-expanded={isOpen}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              className="header__mobile-backdrop"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.3 }}
              onClick={closeMenu}
            />

            {/* Slide-in menu panel */}
            <motion.nav
              className="header__mobile-menu header__mobile-menu--animated"
              aria-label={mobileNavLabel}
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <motion.ul
                variants={navListVariants}
                initial="hidden"
                animate="visible"
                className="header__mobile-menu__list"
              >
                {navItems.map((item) => (
                  <motion.li key={item.id} variants={navItemVariants}>
                    <NavLink item={item} onClick={closeMenu}>
                      {item.label}
                    </NavLink>
                  </motion.li>
                ))}

                <motion.li
                  variants={navItemVariants}
                  className="block md:hidden w-full"
                  aria-hidden="true"
                >
                  <hr />
                </motion.li>

                <motion.li variants={navItemVariants} className="block md:hidden">
                  <LocaleSwitcher />
                </motion.li>

                {cta && (
                  <motion.li className="mobile-cta" variants={navItemVariants}>
                    <NavLink item={cta} onClick={closeMenu}>
                      <Button size="lg">{cta.label}</Button>
                    </NavLink>
                  </motion.li>
                )}
              </motion.ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
