import type { ReactNode } from 'react'

export function PageHeading({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string
  title: string
  lead: string
  children?: ReactNode
}) {
  return (
    <header className="border-b border-border pb-8">
      <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        <span aria-hidden="true" className="h-px w-8 bg-border" />
        {eyebrow}
      </p>
      <h1 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
        {lead}
      </p>
      {children ? <div className="mt-6">{children}</div> : null}
    </header>
  )
}
