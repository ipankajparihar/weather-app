// app/api/profile/cities/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ cities: [] }, { status: 200 });
    }

    const payload = verifyJwt(token);
    if (!payload?.userId) {
      return NextResponse.json({ cities: [] }, { status: 200 });
    }

    const profile = await prisma.userProfile.findUnique({
      where: { id: payload.userId },
    });

    return NextResponse.json({
      cities: (profile?.cities as any[]) || [],
    });
  } catch (error) {}
}
