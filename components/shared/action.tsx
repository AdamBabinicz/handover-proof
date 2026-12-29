import Link from 'next/link'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type ActionVariant = 'primary' | 'secondary' | 'ghost'

const ACTION_BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50'

const ACTION_VARIANTS: Record<ActionVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'border border-border bg-card text-foreground hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
}

export function actionClasses(
  variant: ActionVariant = 'primary',
  className?: string,
): string {
  return cn(ACTION_BASE, ACTION_VARIANTS[variant], className)
}

export function ActionLink({
  variant = 'primary',
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ActionVariant }) {
  return <Link className={actionClasses(variant, className)} {...props} />
}

export function ActionButton({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: ActionVariant }) {
  return (
    <button
      type={type}
      className={actionClasses(variant, className)}
      {...props}
    />
  )
}
