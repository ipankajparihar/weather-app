import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyJwt } from "@/lib/auth";
import axios from "axios";
import { runWeatherAgent } from "@/lib/weather-agent";
import { cookies } from "next/headers";
import { StoredCity } from "@/types/dashboard";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = verifyJwt(token);
    const { question } = await req.json();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await prisma.userProfile.findMany({
      where: { id: user.userId },
    });
    // const cities = JSON.parse(data[0]?.cities as string) as StoredCity[];
    // const weatherData = await Promise.all(
    //   cities.map(async (city) => {
    //     const res = await axios.get(
    //       `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`,
    //     );

    //     const current = res.data.current_weather;
    //     console.log("Current Weather Data:", current);
    //     return {
    //       name: city.name,
    //       temperature: current.temperature,
    //       windspeed: current.windspeed,
    //       condition: current.weathercode,
    //       isFavorite: city.isFavorite,
    //     };
    //   }),
    // );
    // console.log("Weather Data for Agent:", weatherData);
    console.log("Cities Data for Agent:");
    const answer = await runWeatherAgent(question);

    return NextResponse.json({ answer });
  } catch (err) {
    return NextResponse.json({ error: "AI agent failed" }, { status: 500 });
  }
}
