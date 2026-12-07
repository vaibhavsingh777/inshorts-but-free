import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Runs before every page: refreshes the Supabase session cookie.
// The game is open to everyone (players get an anonymous session on their
// first guess). Only the reading brief at /brief needs a Google account.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const cacheHeaders: Record<string, string> = {};

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.assign(cacheHeaders, headers);
          Object.entries(headers).forEach(([k, v]) =>
            response.headers.set(k, v),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims) && !data?.claims.is_anonymous;
  const path = request.nextUrl.pathname;

  const redirectTo = (pathname: string) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // Keep any refreshed auth cookies on the redirect.
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    Object.entries(cacheHeaders).forEach(([k, v]) => redirect.headers.set(k, v));
    return redirect;
  };

  if (!signedIn && path.startsWith("/brief")) return redirectTo("/login");
  if (signedIn && path === "/login") return redirectTo("/brief");

  return response;
}

export const config = {
  matcher: [
    // Everything except the Supabase pass-through, static files, map data and metadata images.
    "/((?!sb/|_next/static|_next/image|favicon.ico|manifest.webmanifest|icon|apple-icon|maps/|.*opengraph-image|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml|json)$).*)",
  ],
};
