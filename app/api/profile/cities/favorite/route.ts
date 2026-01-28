// app/api/profile/cities/favorite/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";

export async function POST(req: Request) {
    
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const payload = verifyJwt(token!);
  if (!payload?.userId) {
    return NextResponse.json({ cities: [] }, { status: 200 });
  }

  const { cityId } = await req.json();

  const profile = await prisma.userProfile.findUnique({
    where: { id: payload.userId },
  });

  const cities = (profile?.cities as any[]) || [];

  const updated = cities.map((city) =>
    city.id === cityId
      ? { ...city, isFavorite: !city.isFavorite }
      : city,
  );

  await prisma.userProfile.update({
    where: { id: payload.userId },
    data: { cities: updated },
  });

  return NextResponse.json({ cities: updated });
}
