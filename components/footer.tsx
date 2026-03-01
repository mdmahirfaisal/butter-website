import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-foreground/10 bg-background px-5 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight text-foreground">
            butter
          </span>
        </div>
        <div className="flex items-center justify-center gap-6">
          <Link
            href="#"
            className="text-sm text-foreground/60 transition-colors hover:text-foreground"
          >
            Terms of Service
          </Link>
          <Link
            href="#"
            className="text-sm text-foreground/60 transition-colors hover:text-foreground"
          >
            Privacy Policy
          </Link>
          <Link
            href="#"
            className="text-sm text-foreground/60 transition-colors hover:text-foreground"
          >
            Contact
          </Link>
        </div>
        <p className="text-sm text-foreground/40">
          {"© 2026 The Peace Effect. All rights reserved."}
        </p>
      </div>
    </footer>
  )
}
