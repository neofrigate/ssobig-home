import { NextResponse, type NextRequest } from "next/server.js";

const applicationPath = "/offline/11namme/apply";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (url.pathname.replace(/%0[ad]/gi, "") !== applicationPath) {
    return NextResponse.next();
  }

  // A copied invitation can wrap inside the path, the ref key, or the code.
  // Keep unrelated query parameters in their original encoded form.
  const search = url.search.slice(1).split("&").map((field) => {
    const clean = field.replace(/%0[ad]/gi, "");
    return clean.startsWith("ref=") ? clean : field;
  }).join("&");

  if (url.pathname === applicationPath && search === url.search.slice(1)) {
    return NextResponse.next();
  }

  url.pathname = applicationPath;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/offline/11namme/apply", "/(.*%0[aAdD].*)"],
};
