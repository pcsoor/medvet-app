import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react"

import { LinkAppearances } from "@/payload/fields/linkField"

type ButtonSize = "sm" | "md" | "lg"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LinkAppearances
  size?: ButtonSize
  fullWidth?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "default",
      size = "md",
      fullWidth = false,
      iconLeft,
      iconRight,
      className = "",
      ...props
    },
    ref,
  ) => {
    const classes = [
      "btn",
      `btn__${variant}`,
      `btn__${size}`,
      fullWidth && "btn__full-width",
      (iconLeft || iconRight) && "btn__with-icon",
      className,
    ]
      .filter(Boolean)
      .join(" ")

    return (
      <button ref={ref} className={classes} {...props}>
        {iconLeft && <span className="btn__icon btn__icon--left">{iconLeft}</span>}
        {children}
        {iconRight && <span className="btn__icon btn__icon--right">{iconRight}</span>}
      </button>
    )
  },
)

Button.displayName = "Button"
