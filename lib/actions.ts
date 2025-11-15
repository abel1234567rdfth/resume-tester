"use server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GEMINI_API_KEY });

export async function testResume(arrayBuffer: ArrayBuffer) {
  const pdfResp = arrayBuffer;

  const contents = [
    {
      text: `
Evaluate the uploaded resume and return ONLY the following JSON. 
Do NOT include any extra text.

{
  "score": <number from 1 to 10>,
  "status": "<Passed or Failed>"
}

SCORING RULES:
- Be VERY strict.
- 10 = exceptional, flawless professional resume.
- 8–9 = strong resume, minor issues.
- 6–7 = acceptable but weak. (Score 6 means fail.)
- 1–5 = poor resume.

STATUS RULES:
- If score < 6 → "failed"
- If score >= 6 → "passed"

Analyze clarity, formatting, grammar, achievements, structure, and professionalism.
Return ONLY the JSON.
`,
    },
    {
      inlineData: {
        mimeType: "application/pdf",
        data: Buffer.from(pdfResp).toString("base64"),
      },
    },
  ];

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: contents,
  });
  console.log(response.text);
  const rawText = response.text;

  const cleanText = rawText!.replace(/```(json)?/g, "").trim();
  const result = JSON.parse(cleanText);
  return result;
}
