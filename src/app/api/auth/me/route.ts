import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import db from "@/db/database";

const SECRET = process.env.JWT_SECRET || "fallback_secret";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export async function GET(req: NextRequest) {
  try {
    // ✅ قراءة الكوكي
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({ loggedIn: false });
    }

    // ✅ فك التوكن والتحقق من صحته
    const decoded = jwt.verify(token, SECRET) as { id: number };

    // ✅ جلب بيانات المستخدم من قاعدة البيانات
    const user = db
      .prepare("SELECT id, name, email, role FROM users WHERE id = ?")
      .get(decoded.id) as User | undefined;

    if (!user) {
      return NextResponse.json({ loggedIn: false });
    }

    // ✅ المستخدم داخل النظام
    return NextResponse.json({ loggedIn: true, user });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ loggedIn: false });
  }
}
