import { NextResponse } from "next/server";
import * as ERROR from "@/app/shared/error-msg";
import { NETWORK_STATUS } from "@/app/shared/constant";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;
    console.log("sd",process.env.DATABASE_URL);

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: ERROR.INVALID_INPUT },
        { status: NETWORK_STATUS.BAD_REQUEST },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: ERROR.USER_ALREADY_EXISTS },
        { status: NETWORK_STATUS.BAD_REQUEST },
      );
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { email: email, password: hashedPassword, name: name },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });
    return NextResponse.json(
      {
        message: "User registered successfully",
        data: newUser,
      },
      { status: NETWORK_STATUS.CREATED },
    );
  } catch (error) {
    return NextResponse.json(
      { message: ERROR.SOMETHING_WENT_WRONG },
      { status: NETWORK_STATUS.INTERNAL_SERVER_ERROR },
    );
  }
}
