"use client"

import { AlertCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function AuthCodeErrorPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
            <div className="w-full max-w-md rounded-2xl border border-foreground/10 bg-card p-8 text-center shadow-xl">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                    <AlertCircle className="h-8 w-8" />
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    Authentication Error
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    Something went wrong while verifying your login. This can happen if the link has expired or has already been used.
                </p>

                <div className="mt-8 space-y-4">
                    <Link
                        href="/welcome"
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Login
                    </Link>

                    <p className="text-[10px] uppercase tracking-widest text-foreground/30">
                        Error Code: AUTH_CODE_ERROR
                    </p>
                </div>
            </div>

            <p className="mt-8 text-xs text-muted-foreground/40">
                &copy; {new Date().getFullYear()} Butter. All rights reserved.
            </p>
        </div>
    )
}
