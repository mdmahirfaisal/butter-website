"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle, Loader2 } from "lucide-react";

function AuthSuccessPageContent() {


    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState("Finalizing login...");
    const [countdown, setCountdown] = useState(3);
    const [canRedirect, setCanRedirect] = useState(false);
    const [redirectPath, setRedirectPath] = useState<string | null>(null);

    useEffect(() => {
        const isNewUser = searchParams.get("new") === "true";
        const supabase = createClient();

        async function handleSuccess() {
            const urlEmail = searchParams.get("email");
            const { data: { session } } = await supabase.auth.getSession();
            const user = session?.user;

            if (user && user.email === urlEmail) {
                // Determine user state
                const profile = user.user_metadata?.profile;
                const isProfileCompleted = profile?.isProfileCompleted === true;
                // Always broadcast auth success to extension so it gets the session
                window.postMessage(
                    {
                        type: "BUTTER_AUTH_SUCCESS",
                        user: JSON.stringify(user),
                        session: JSON.stringify(session)
                    },
                    "*"
                );

                // If it's a new user OR profile is not complete, go to onboarding 
                if (isNewUser || !isProfileCompleted) {
                    setRedirectPath("/onboarding");
                } else {
                    setStatus("Notifying extension...");
                    setRedirectPath("https://www.google.com");
                }
                setCanRedirect(true);
            } else {
                // Fallback if no user found or email mismatch
                router.push("/auth/auth-code-error");
            }
        }

        handleSuccess();
    }, [router, searchParams]);

    // Countdown logic
    useEffect(() => {
        if (!canRedirect) return;

        if (countdown > 0) {
            const timer = setTimeout(() => {
                setCountdown(prev => prev - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (redirectPath) {
            if (redirectPath.startsWith("http")) {

                window.postMessage({ type: "BUTTER_OPEN_GOOGLE", url: redirectPath }, "*");
                // Silently redirect this original tab to the welcome dashboard
                setTimeout(() => {
                    router.push("/welcome");
                }, 100); // slight delay to ensure message fires first
            } else {
                router.push(redirectPath);
            }
        }
    }, [canRedirect, countdown, redirectPath, router]);

    // Update status based on countdown
    useEffect(() => {
        if (canRedirect && redirectPath) {
            const destination = redirectPath.includes("onboarding") ? "onboarding" : "Google";
            setStatus(`Redirecting to ${destination} in ${countdown}s...`);
        }
    }, [canRedirect, countdown, redirectPath]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
            <div className="w-full max-w-sm text-center">
                <div className="mb-6 flex justify-center">
                    <div className="relative">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
                            <CheckCircle className="h-8 w-8 text-primary-foreground" />
                        </div>
                        <div className="absolute -right-1 -top-1 h-4 w-4 animate-ping rounded-full bg-primary/40" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Login Successful
                </h1>

                <p className="mt-3 text-sm text-muted-foreground">
                    {status}
                </p>

                <div className="mt-8 flex justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
                </div>
            </div>
        </div>
    );
}

export default function AuthSuccessPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
                <div className="w-full max-w-sm text-center">
                    <div className="mb-6 flex justify-center">
                        <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
                    </div>
                </div>
            </div>
        }>
            <AuthSuccessPageContent />
        </Suspense>
    );
}

