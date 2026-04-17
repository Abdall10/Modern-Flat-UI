import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "@/db/database";

const SECRET = process.env.JWT_SECRET || "fallback_secret";

interface User {
  id: number;
  email: string;
  password: string;
}

// ✅ تحديث كلمة المرور
export async function POST(req: NextRequest) {
  try {
    const { currentPassword, newPassword } = await req.json();

    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, SECRET) as { id: number };
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(decoded.id) as User | undefined;

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });

    const hashed = await bcrypt.hash(newPassword, 10);
    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(hashed, user.id);

    return NextResponse.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Error changing password:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
