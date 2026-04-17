import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ✅ Middleware لحماية الصفحات والتحكم في الوصول
export function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const { pathname } = req.nextUrl;

  // 🧩 الصفحات العامة التي لا تحتاج تسجيل دخول
  const publicPaths = ["/login", "/register", "/forgot-password", "/reset-password"];

  // ✅ إذا المستخدم غير مسجل الدخول وحاول يدخل dashboard
  if (!token && pathname.startsWith("/dashboard")) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("from", pathname); // ⤵️ يحفظ الصفحة اللي كان فيها
    return NextResponse.redirect(loginUrl);
  }

  // ✅ إذا المستخدم داخل بالفعل وحاول يدخل صفحات التسجيل / الدخول
  if (token && publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // ✅ السماح بالمرور لباقي الصفحات
  return NextResponse.next();
}

// ✅ تحديد المسارات اللي ينطبق عليها الـ middleware
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password/:path*",
  ],
};
