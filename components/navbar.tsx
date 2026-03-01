"use client"

import Link from "next/link"

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 sm:py-5">
        <Link href="/" className="text-xl font-bold tracking-tight text-foreground">
          butter
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="#how-it-works"
            className="hidden text-sm font-medium text-foreground/80 transition-colors hover:text-foreground md:block"
          >
            How It Works
          </Link>
          <Link
            href="#features"
            className="hidden text-sm font-medium text-foreground/80 transition-colors hover:text-foreground md:block"
          >
            Features
          </Link>
          <Link
            href="#"
            className="rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
          >
            Add to Chrome
          </Link>
        </div>
      </nav>
    </header>
  )
}


