import { NextResponse } from "next/server";

export async function POST() {
  try {
    // 🧹 إنشاء رد بحذف الكوكي "token"
    const response = NextResponse.json({
      message: "Logged out successfully",
    });

    // ✅ حذف الكوكي بشكل آمن
    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      expires: new Date(0), // فورًا
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ error: "Logout failed" }, { status: 500 });
  }
}
