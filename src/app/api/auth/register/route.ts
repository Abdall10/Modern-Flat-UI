import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import db from "@/db/database";

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    // التحقق من وجود كل الحقول
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // تشفير الباسورد
    const hashedPassword = await bcrypt.hash(password, 10);

    // إدخال المستخدم في قاعدة البيانات مع القيم الافتراضية للـ role و status
    const stmt = db.prepare(
      "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)"
    );
    stmt.run(name, email, hashedPassword, "User", "Active");

    return NextResponse.json({ message: "User registered successfully" });
  } catch (err: unknown) {
    // التعامل مع الأخطاء
    if (err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unknown error occurred" }, { status: 400 });
  }
}
