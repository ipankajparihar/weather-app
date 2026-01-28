import { NextResponse } from "next/server";
import { NETWORK_STATUS } from "@/app/shared/constant";

export async function POST() {
  try {
    const response = NextResponse.json(
      { message: "Logged out successfully" },
      { status: NETWORK_STATUS.OK },
    );
    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      expires: new Date(0),
    });
    return response;
  } catch (error) {}
}
