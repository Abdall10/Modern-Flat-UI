import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "@/db/database";

const SECRET = process.env.JWT_SECRET || "fallback_secret";

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, SECRET) as { id: number };
    const { name, email, currentPassword, newPassword } = await req.json();

    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(decoded.id) as User;

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // ✅ تحقق من كلمة المرور القديمة إن كانت مطلوبة
    if (newPassword && currentPassword) {
      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid)
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      db.prepare("UPDATE users SET password = ? WHERE id = ?").run(hashedPassword, user.id);
    }

    // ✅ تحديث الاسم والإيميل
    db.prepare("UPDATE users SET name = ?, email = ? WHERE id = ?").run(name, email, user.id);

    // ✅ إصدار توكن جديد بالبيانات المحدثة
    const newToken = jwt.sign(
      { id: user.id, email, role: user.role, name },
      SECRET,
      { expiresIn: "1h" }
    );

    const response = NextResponse.json({ message: "Profile updated", token: newToken });
    response.cookies.set("token", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
