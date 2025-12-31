import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
    console.log("🧭 Middleware path:", pathname);
  console.log("🍪 Cookies recibidas en Next:", req.headers.get("cookie"));

  // 🔹 Rutas públicas
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  // 🔹 Rutas protegidas
  const protectedRoutes = ["/admin", "/profesor", "/editor"];
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  try {
    // 🔐 Preguntamos al backend quién es el usuario
    console.log("📡 Llamando a /api/me con cookies...");
    const res = await fetch(`${API_URL}/api/me`, {
      headers: {
        cookie: req.headers.get("cookie") || "", // 🔴 reenviar cookies
      },
    });
    console.log("📡 /api/me status:", res.status);

    if (!res.ok) {
      throw new Error("No autenticado");
    }

    const user = await res.json();
    console.log("👤 Usuario desde /api/me:", user);
    const rol = user.rol;

    // 🔒 Validar rol según ruta
    if (pathname.startsWith("/admin") && rol !== "administrador") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/profesor") && rol !== "profesor") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/editor") && rol !== "editor") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();

  } catch (error) {
    // ❌ No autenticado → login
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/profesor/:path*", "/editor/:path*"],
};
