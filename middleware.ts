import NextAuth from "next-auth"
import { NextResponse, type NextRequest } from "next/server"
import { authConfig } from "./auth.config"

const { auth } = NextAuth(authConfig)

// www is live with its own 200s (no redirect), which let Google index either
// host and split ranking signals. Redirect it to the bare domain here,
// ahead of NextAuth — returning this from authConfig's `authorized` callback
// instead gets its hostname stripped back to the request's own origin
// (NextAuth only trusts same-origin redirects there), causing a loop.
export default function middleware(req: NextRequest) {
  if (req.nextUrl.hostname === "www.alhaddafcarwash.com") {
    const canonical = req.nextUrl.clone()
    canonical.hostname = "alhaddafcarwash.com"
    return NextResponse.redirect(canonical, 308)
  }
  return (auth as unknown as (req: NextRequest) => ReturnType<typeof NextResponse.next>)(req)
}

export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  // Skip every static file, not just .png — this used to exclude only
  // .png, so .jpg/.jpeg/.svg/etc still ran through the www -> bare-domain
  // redirect above. On www.alhaddafcarwash.com that meant every hero/
  // gallery image took an extra 308 hop before it could even start
  // downloading, which was silently breaking Lighthouse/PSI's LCP
  // detection on the www host (the exact host PSI/GTmetrix test).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*$).*)"],
}
