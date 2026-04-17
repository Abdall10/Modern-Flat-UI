import { NextRequest, NextResponse } from "next/server";
import db from "@/db/database";
import crypto from "crypto";
import nodemailer from "nodemailer";

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
}

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  // ✅ البحث عن المستخدم
  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as User | undefined;

  if (!user) {
    return NextResponse.json(
      { error: "No account found with that email" },
      { status: 404 }
    );
  }

  // ✅ إنشاء رمز مؤقت صالح لمدة ساعة
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 3600 * 1000;

  // ✅ إنشاء جدول الرموز إن لم يكن موجودًا
  db.prepare(`
    CREATE TABLE IF NOT EXISTS reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `).run();

  // 🧹 حذف الرموز القديمة للمستخدم
  db.prepare("DELETE FROM reset_tokens WHERE user_id = ?").run(user.id);

  // 💾 حفظ الرمز الجديد
  db.prepare(
    "INSERT INTO reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)"
  ).run(user.id, token, expiresAt);

  // ✅ إعداد MailHog (أو أي SMTP)
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "localhost",
    port: Number(process.env.SMTP_PORT) || 1025,
    secure: false,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined, // MailHog لا يحتاج مصادقة
  });

  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password/${token}`;

  const mailOptions = {
    from: `"Admin Dashboard" <no-reply@yourapp.com>`,
    to: email,
    subject: "Password Reset Request",
    html: `
      <h2>Hello ${user.name || "User"},</h2>
      <p>You requested to reset your password.</p>
      <p>Click below to reset it (valid for 1 hour):</p>
      <a href="${resetLink}" target="_blank"
         style="background:#007bff;color:#fff;padding:10px 20px;
         border-radius:5px;text-decoration:none;">
         Reset Password
      </a>
      <p>If you didn’t request this, please ignore this email.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return NextResponse.json({ message: "Reset link sent successfully!" });
  } catch (error) {
    console.error("Email sending error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
