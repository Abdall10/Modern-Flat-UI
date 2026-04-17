import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import db from "@/db/database";

interface ResetToken {
  id: number;
  user_id: number;
  token: string;
  expires_at: number;
}

/* ==========================================
   ✅ التحقق من صلاحية التوكن (GET)
   ========================================== */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.json({ error: "Token required" }, { status: 400 });
  }

  const record = db
    .prepare("SELECT * FROM reset_tokens WHERE token = ?")
    .get(token) as ResetToken | undefined;

  if (!record) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  // ⏰ التحقق من انتهاء الصلاحية
  if (Date.now() > record.expires_at) {
    db.prepare("DELETE FROM reset_tokens WHERE token = ?").run(token);
    return NextResponse.json({ error: "Token expired" }, { status: 400 });
  }

  return NextResponse.json({ message: "Token valid" });
}

/* ==========================================
   🔐 تحديث كلمة المرور (POST)
   ========================================== */
export async function POST(req: NextRequest) {
  const { token, password } = await req.json();

  if (!token || !password) {
    return NextResponse.json(
      { error: "Token and password required" },
      { status: 400 }
    );
  }

  // ✅ الحصول على سجل التوكن
  const record = db
    .prepare("SELECT * FROM reset_tokens WHERE token = ?")
    .get(token) as ResetToken | undefined;

  if (!record) {
    return NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 400 }
    );
  }

  // 🕒 التحقق من انتهاء صلاحية الرمز
  if (Date.now() > record.expires_at) {
    db.prepare("DELETE FROM reset_tokens WHERE token = ?").run(token);
    return NextResponse.json({ error: "Token expired" }, { status: 400 });
  }

  // 🔒 تشفير كلمة المرور الجديدة
  const hashedPassword = await bcrypt.hash(password, 10);

  // ✅ تحديث كلمة المرور في قاعدة البيانات
  db.prepare("UPDATE users SET password = ? WHERE id = ?").run(
    hashedPassword,
    record.user_id
  );

  // 🧹 حذف التوكن بعد الاستخدام
  db.prepare("DELETE FROM reset_tokens WHERE token = ?").run(token);

  return NextResponse.json({
    message: "Password reset successfully!",
    redirect: "/login",
  });
}
