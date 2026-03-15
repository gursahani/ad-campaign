import { NextRequest, NextResponse } from "next/server";
import yaml from "js-yaml";
import { GoogleGenAI } from "@google/genai";
// You will need to install sharp: npm install sharp
import sharp from "sharp";
import { writeFile } from "node:fs/promises";


export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const campaignFile = formData.get("config");
  const assetFiles = formData.getAll("assets");

  if (!campaignFile || typeof campaignFile === "string") {
    return NextResponse.json(
      { error: "Campaign configuration file is required." },
      { status: 400 }
    );
  }

  let campaignDetails: any;
  try {
    const fileContent = await campaignFile.text();
    if (campaignFile.name.endsWith(".yml") || campaignFile.name.endsWith(".yaml")) {
      campaignDetails = yaml.load(fileContent);
    } else if (campaignFile.name.endsWith(".json")) {
      campaignDetails = JSON.parse(fileContent);
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload a JSON or YAML file." },
        { status: 400 }
      );
    }
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to parse campaign file." },
      { status: 400 }
    );
  }

  const message = campaignDetails?.campaign_message || "Generated Campaign Message";

  // 1. Initialize the Google GenAI client
  if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY is not set.");
    return NextResponse.json(
      { error: "Server configuration error: Missing API key." },
      { status: 500 }
    );
  }
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  // 2. Prepare uploaded assets for a multimodal prompt
  const assetParts = await Promise.all(
    assetFiles.map(async (file) => {
      const buffer = Buffer.from(await (file as File).arrayBuffer());
      return {
        inlineData: {
          data: buffer.toString("base64"),
          mimeType: (file as File).type,
        },
      };
    })
  );

  // 3. Generate a single 16:9 image from the AI
  const baseRatio = "16:9";
  const textPrompt = `Generate a single, high-quality marketing image with a ${baseRatio} aspect ratio.
      The campaign has the following details:
      - Product(s): ${campaignDetails?.products?.join(', ') || 'Not specified'}
      - Target Region: ${campaignDetails?.target_region || 'Not specified'}
      - Target Audience: ${campaignDetails?.target_audience || 'Not specified'}
      DO NOT ADD TEXT OVERLAYS TO THE IMAGE. The image should visually represent the campaign message and details in a compelling way.
      ${assetParts.length > 0 ? 'Use the provided image(s) as inspiration for the style, content, and branding.' : 'Generate a new creative image from scratch based on the campaign details.'}`;

  const promptParts = [{ text: textPrompt }, ...assetParts];
  let results = [];
  let timestamp: number | null = null;

  try {
    console.log(`Generating base image with ratio ${baseRatio}...`);
    const response = await genAI.models.generateContent({
      model: "gemini-3.1-flash-image-preview",
      contents: promptParts,
    });
    const imagePart = response.candidates?.[0]?.content?.parts?.find((part: any) => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      const base64Data = imagePart.inlineData.data;
      const originalBuffer = Buffer.from(base64Data, "base64");

      timestamp = Date.now();
      await writeFile(`${timestamp}.png`, originalBuffer);
      console.log(`Image saved as ${timestamp}.png`);

      console.log(`Successfully generated base image.`);

      // 4. Create different aspect ratios
      const { width, height } = await sharp(originalBuffer).metadata();
      if (!width || !height) throw new Error("Could not get base image dimensions");

      // 16:9
      results.push({ ratio: "16x9", imageUrl: `data:image/png;base64,${originalBuffer.toString("base64")}`, message });

      // 1:1
      const buffer1x1 = await sharp(originalBuffer).resize(height, height, { fit: 'cover' }).toBuffer();
      results.push({ ratio: "1x1", imageUrl: `data:image/png;base64,${buffer1x1.toString("base64")}`, message });

      // 9:16
      const targetWidth9x16 = Math.floor(height * 9 / 16);
      const buffer9x16 = await sharp(originalBuffer).resize(targetWidth9x16, height, { fit: 'cover' }).toBuffer();
      results.push({ ratio: "9x16", imageUrl: `data:image/png;base64,${buffer9x16.toString("base64")}`, message });

    } else {
      throw new Error("API response did not contain image data.");
    }
  } catch (error) {
    console.error(`Failed to generate campaign:`, error);
    // Return placeholders on failure
    results = [
      { ratio: "16:9", imageUrl: `https://placehold.co/711x400?text=Error+16:9`, message },
      { ratio: "1:1", imageUrl: `https://placehold.co/400x400?text=Error+1:1`, message },
      { ratio: "9:16", imageUrl: `https://placehold.co/400x711?text=Error+9:16`, message },
    ];
  }
  return NextResponse.json({ results, timestamp });
}
