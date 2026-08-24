export const maxDuration = 60; 
export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import { createWorker } from "tesseract.js";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const length = (formData.get("length") as string) || "medium";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    let summaryText = "";

    const prompt = `
      Analyze the attached document and produce a clear summary with a detail level of "${length}".
      Include key takeaways in a bulleted section at the end.
    `;

    if (file.type === "application/pdf") {
      const res = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            inlineData: {
              mimeType: "application/pdf",
              data: buffer.toString("base64"),
            },
          },
          prompt,
        ],
      });
      summaryText = res.text || "";
    } else if (file.type.startsWith("image/")) {
      const worker = await createWorker("eng");
      const result = await worker.recognize(buffer);
      const text = result.data.text;
      await worker.terminate();

      if (!text.trim()) {
        return NextResponse.json(
          { error: "Could not read text from image" },
          { status: 400 }
        );
      }

      const res = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `${prompt}\n\nDocument Text:\n${text.substring(0, 15000)}`,
      });
      summaryText = res.text || "";
    } else {
      return NextResponse.json(
        { error: "Invalid file type. Please upload a PDF or image." },
        { status: 400 }
      );
    }

    return NextResponse.json({ summary: summaryText });
  } catch (err: any) {
    console.error("Summarization error:", err);

    let message = err.message || "Failed to process document";
    try {
      const parsed = JSON.parse(err.message);
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
      // ignore json parse fallback
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}