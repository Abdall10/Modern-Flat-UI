// app/api/users/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";

// ✅ GET: جلب كل المستخدمين
export async function GET() {
  try {
    const allUsers = await db.select().from(users);
    return NextResponse.json(allUsers);
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

// ✅ POST: إضافة مستخدم جديد
export async function POST(req: Request) {
  try {
    const { name, email, role, status } = await req.json();

    if (!name || !email || !role || !status) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const [newUser] = await db
      .insert(users)
      .values({ name, email, role, status })
      .returning();

    return NextResponse.json(newUser || {}, { status: 201 });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json({ error: "Failed to add user" }, { status: 500 });
  }
}

// ✅ DELETE: حذف مستخدم
export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing user id" }, { status: 400 });
    }

    await db.delete(users).where(eq(users.id, Number(id)));

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/users error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}

// ✅ PATCH: تحديث مستخدم
export async function PATCH(req: Request) {
  try {
    const { id, name, email, role, status } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Missing user id" }, { status: 400 });
    }

    const [updatedUser] = await db
      .update(users)
      .set({ name, email, role, status })
      .where(eq(users.id, Number(id)))
      .returning();

    return NextResponse.json(updatedUser || {}, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/users error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
