import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

interface CityWeather {
  name: string;
  temperature: number;
  windspeed: number;
  condition: number;
  isFavorite: boolean;
}

export async function runWeatherAgent(
  question: string,
  weatherData: CityWeather[] = [],
) {
  // Safety log
  console.log("Weather Data for Agent:", weatherData);

  const model = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash",
    temperature: 0.4,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  const systemPrompt = `
You are a smart weather assistant.
You analyze live weather data and give concise, practical advice.
If the user asks for travel or recommendations:
- Pick the best city based on pleasant weather
- Explain briefly why
Avoid unnecessary numbers.
`;

  const userPrompt = `
User question:
"${question}"

Live weather data:
${JSON.stringify(weatherData, null, 2)}
`;

  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userPrompt),
  ]);

  return response.content;
}
