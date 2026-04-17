import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "@/db/database";

const SECRET = process.env.JWT_SECRET || "YOUR_SECRET_KEY";

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
}

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password required" },
      { status: 400 }
    );
  }

  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as User | undefined;

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  // ✅ إنشاء JWT token
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    SECRET,
    { expiresIn: "1h" }
  );

  // ✅ إنشاء استجابة مع كوكي
  const response = NextResponse.json({
    message: "Login successful",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });

  // ✅ حفظ الكوكي
  response.cookies.set("token", token, {
    httpOnly: true, // آمن ولا يمكن الوصول له من الجافاسكريبت
    secure: process.env.NODE_ENV === "production", // آمن فقط على HTTPS في الإنتاج
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60, // ساعة واحدة
  });

  return response;
}
