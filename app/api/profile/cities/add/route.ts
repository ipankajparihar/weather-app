import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { NETWORK_STATUS } from "@/app/shared/constant";
import * as ERROR from "@/app/shared/error-msg";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: ERROR.UNAUTHORIZED },
        { status: NETWORK_STATUS.UNAUTHORIZED },
      );
    }

    const payload = verifyJwt(token);
    if (!payload?.userId) {
      return NextResponse.json(
        { error: ERROR.UNAUTHORIZED },
        { status: NETWORK_STATUS.UNAUTHORIZED },
      );
    }

    const city = await req.json();

    const profile = await prisma.userProfile.findUnique({
      where: { id: payload?.userId },
    });

    const cities = (profile?.cities as any[]) || [];
    const exists = cities.some((c) => c.name === city.name);
    if (exists) {
      return NextResponse.json(
        { message: ERROR.CITY_ALREADY_EXISTS },
        { status: NETWORK_STATUS.CONFLICT },
      );
    }

    cities.push({
      id: crypto.randomUUID(),
      ...city,
      isFavorite: false,
      addedAt: new Date().toISOString(),
    });

    await prisma.userProfile.upsert({
      where: { id: payload?.userId },
      update: { cities },
      create: {
        id: payload?.userId,
        cities,
      },
    });

    return NextResponse.json({ success: true, cities });
  } catch (error) {
    return NextResponse.json(
      { message: ERROR.SOMETHING_WENT_WRONG },
      { status: NETWORK_STATUS.INTERNAL_SERVER_ERROR },
    );
  }
}
