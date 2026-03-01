import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  console.log("Auth Callback: Reached with URL:", request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      let { data: { user } } = await supabase.auth.getUser();
      console.log("user: ", user)
      // Ensure profile metadata exists
      if (!user?.user_metadata?.profile) {
        const { data: { user: updatedUser } } = await supabase.auth.updateUser({
          data: { profile: { isProfileCompleted: false } }
        });
        user = updatedUser;
      }

      // Check if user has completed their profile via auth metadata
      const isNewUser = !user?.user_metadata?.profile?.isProfileCompleted;

      const baseUrl = origin;
      const successUrl = new URL("/auth/success", baseUrl);
      
      successUrl.searchParams.set("new", isNewUser.toString());
      if (user?.email) {
        successUrl.searchParams.set("email", user.email);
      }

      return NextResponse.redirect(successUrl.toString());
    }
  }

  // return the user to an error page with instructions
  const errorUrl = new URL("/auth/auth-code-error", origin);
  return NextResponse.redirect(errorUrl.toString());
}
