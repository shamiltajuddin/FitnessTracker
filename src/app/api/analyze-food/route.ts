import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

export async function POST(request: NextRequest) {
  try {
    const { description, image } = await request.json();

    if (!process.env.ANTHROPIC_API_KEY) {
      // Return mock data when no API key is configured
      return NextResponse.json({
        name: description || "Sample Food",
        nutrients: {
          calories: Math.round(200 + Math.random() * 600),
          protein: Math.round(10 + Math.random() * 40),
          carbs: Math.round(20 + Math.random() * 60),
          fat: Math.round(5 + Math.random() * 30),
          fiber: Math.round(2 + Math.random() * 10),
          sodium: Math.round(200 + Math.random() * 800),
          sugar: Math.round(5 + Math.random() * 30),
        },
        description: "Nutritional estimate (demo mode - no API key configured)",
      });
    }

    const systemPrompt = `You are a nutritional analysis AI. Analyze the food described or shown in the image and return a JSON object with the following structure. Be as accurate as possible with nutritional estimates.

Return ONLY valid JSON, no other text:
{
  "name": "Name of the food/meal",
  "description": "Brief description of what was identified",
  "nutrients": {
    "calories": <number>,
    "protein": <number in grams>,
    "carbs": <number in grams>,
    "fat": <number in grams>,
    "fiber": <number in grams>,
    "sodium": <number in mg>,
    "sugar": <number in grams>,
    "vitaminA": <number in mcg, optional>,
    "vitaminC": <number in mg, optional>,
    "calcium": <number in mg, optional>,
    "iron": <number in mg, optional>
  }
}`;

    const content: Anthropic.MessageCreateParams["messages"][0]["content"] = [];

    if (image) {
      const mediaType = image.startsWith("data:image/png")
        ? "image/png"
        : image.startsWith("data:image/webp")
          ? "image/webp"
          : image.startsWith("data:image/gif")
            ? "image/gif"
            : "image/jpeg";

      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

      content.push({
        type: "image",
        source: {
          type: "base64",
          media_type: mediaType,
          data: base64Data,
        },
      });
    }

    content.push({
      type: "text",
      text: description
        ? `Analyze this food: ${description}`
        : "Analyze the food shown in this image and provide nutritional information.",
    });

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content }],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse nutritional data from AI response");
    }

    const nutritionData = JSON.parse(jsonMatch[0]);

    return NextResponse.json(nutritionData);
  } catch (error) {
    console.error("Food analysis error:", error);
    return NextResponse.json(
      {
        error: "Failed to analyze food. Please try again.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
