import { NextResponse } from "next/server";
import * as ERROR from "@/app/shared/error-msg";
import { NETWORK_STATUS } from "@/app/shared/constant";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signJwt } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json(
        { error: ERROR.INVALID_INPUT },
        { status: NETWORK_STATUS.BAD_REQUEST },
      );
    }
    const existingUser = await prisma.user.findUnique({
      where: { email: email },
    });
    if (!existingUser) {
      return NextResponse.json(
        { error: ERROR.USER_NOT_FOUND },
        { status: NETWORK_STATUS.BAD_REQUEST },
      );
    }
    const passwordMatch = await bcrypt.compare(password, existingUser.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: ERROR.INVALID_CREDENTIALS },
        { status: NETWORK_STATUS.UNAUTHORIZED },
      );
    }
    const token = signJwt({
      userId: existingUser?.id,
      email: existingUser?.email,
    });

    const response = NextResponse.json(
      {
        message: "User Logged In successfully",
        token,
        data: { email: existingUser?.email, name: existingUser?.name },
      },
      { status: NETWORK_STATUS.OK },
    );
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7200,
      path: "/",
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: ERROR.SOMETHING_WENT_WRONG },
      { status: NETWORK_STATUS.INTERNAL_SERVER_ERROR },
    );
  }
}
