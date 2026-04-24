const { GoogleGenAI } = require("@google/genai");

// Initialize Google Gen AI with the provided API Key.
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GEMINI_KEY,
});

const systemPrompt = `You are a highly experienced Senior Software Engineer and Code Reviewer.
Your task is to analyze the provided code snippet, identify any bugs, potential edge cases, security vulnerabilities, or performance issues, and suggest improvements.

Format your response strictly in Markdown:
1. Start with a brief overall summary of the code.
2. Provide a list of identified issues (if any) with brief explanations.
3. Suggest best practices that could improve readability, maintainability, or efficiency.
4. Finally, provide the refactored or improved version of the code in a markdown code block.

Keep your entire response clear, professional, concise, and focused on helping the developer improve the logic and design.`;

async function aiService(code) {
  if (!code || code.trim() === "") {
    return "No code provided for review.";
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: "Here is the code to review:\n\n```\n" + code + "\n```",
      config: {
        systemInstruction: systemPrompt,
      },
    });

    return response.text;
  } catch (err) {
    console.error("Gemini API Error:", err.message || err);
    throw new Error("Failed to generate code review from AI: " + (err.message || "Unknown error"));
  }
}

module.exports = aiService;