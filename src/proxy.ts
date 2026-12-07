import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Runs before every page: refreshes the Supabase session cookie.
// Everything is open to everyone: players get an anonymous session on
// their first guess, and can attach Google later to save progress.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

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
          Object.entries(headers).forEach(([k, v]) =>
            response.headers.set(k, v),
          );
        },
      },
    },
  );

  // Refreshes an expiring session; the result itself isn't needed here.
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: [
    // Everything except the Supabase pass-through, static files, map data and metadata images.
    "/((?!sb/|_next/static|_next/image|favicon.ico|manifest.webmanifest|icon|apple-icon|maps/|.*opengraph-image|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml|json)$).*)",
  ],
};
