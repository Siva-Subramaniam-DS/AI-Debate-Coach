import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini client getter
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please configure it in your Settings > Secrets panel of Google AI Studio.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Ensure unique IDs in generated objects
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

// 1. ANALYZE TOPIC ENDPOINT (Supports both Pro & Con side deep structural breakdown)
app.post("/api/debate/analyze", async (req, res) => {
  const { topic } = req.body;
  if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
    return res.status(400).json({ error: "A valid debate topic is required." });
  }

  try {
    const ai = getGeminiClient();
    
    const systemPrompt = `You are an elite, championship-winning Debate Coach.
Your goal is to perform a masterclass analysis on the user's debate topic.
Break down the topic comprehensively, providing the strongest arguments, logical weak points/vulnerabilities, and high-value strategies for both the supporting (Pro) and opposing (Con) sides.
Be objective, rigorous, analytical, and fair to both sides. Do not take a personal side. Help the student understand the logic behind both positions.`;

    const contents = `Debate Topic: "${topic}"

Provide a structural analysis with:
- Strongest supporting (Pro) arguments (with claiming statement, full logical explanation, suggested empirical/logical evidence type, and actionable talking points).
- Strongest opposing (Con) arguments (with similar details).
- Logical weaknesses/vulnerabilities in the Pro side (including rebuttability scores and counter-strategies).
- Logical weaknesses/vulnerabilities in the Con side (including rebuttability scores and counter-strategies).
- Core tips, statistics strategies, or rhetorical devices to strengthen both the Pro and Con positions.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            proArguments: {
              type: Type.ARRAY,
              description: "Array of at least 3-4 strongest positive arguments",
              items: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING, description: "A concise, powerful thesis statement for this argument." },
                  explanation: { type: Type.STRING, description: "Detailed 2-3 sentence logical expansion of why this claim holds true." },
                  evidenceTypeSuggested: { type: Type.STRING, description: "The type of data, empirical evidence, historical precedent, or logical proof suggested to validate this claim." },
                  talkingPoint: { type: Type.STRING, description: "An actionable, memorable soundbite or pivot statement summarizing the claim." }
                },
                required: ["claim", "explanation", "evidenceTypeSuggested", "talkingPoint"]
              }
            },
            conArguments: {
              type: Type.ARRAY,
              description: "Array of at least 3-4 strongest offensive/opposing counterarguments",
              items: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING, description: "Concise powerful thesis statement opposing the topic." },
                  explanation: { type: Type.STRING, description: "Detailed logical expansion of this opposing position." },
                  evidenceTypeSuggested: { type: Type.STRING, description: "The empirical, statistical, or logical evidence ideas needed." },
                  talkingPoint: { type: Type.STRING, description: "Soundbite or verbal focus point." }
                },
                required: ["claim", "explanation", "evidenceTypeSuggested", "talkingPoint"]
              }
            },
            proWeaknesses: {
              type: Type.ARRAY,
              description: "Critical vulnerabilities in the PRO side that opponents will exploit.",
              items: {
                type: Type.OBJECT,
                properties: {
                  weakness: { type: Type.STRING, description: "The logical gap, common soft spot, or cost-benefit flaw." },
                  details: { type: Type.STRING, description: "How opponents will attack or dismantle this specific pro-side vulnerability." },
                  rebuttabilityScore: { type: Type.INTEGER, description: "How easy this is to defend: 1 (extremely hard to defend) to 5 (simple to deflect)." },
                  counterStrategy: { type: Type.STRING, description: "Actionable rebuttal advice for the Pro side to prepare in advance." }
                },
                required: ["weakness", "details", "rebuttabilityScore", "counterStrategy"]
              }
            },
            conWeaknesses: {
              type: Type.ARRAY,
              description: "Critical vulnerabilities in the CON side that PRO can exploit.",
              items: {
                type: Type.OBJECT,
                properties: {
                  weakness: { type: Type.STRING, description: "The core weakness of the oppose side" },
                  details: { type: Type.STRING, description: "How PRO debaters will target this gap." },
                  rebuttabilityScore: { type: Type.INTEGER, description: "Score from 1 to 5 representing defense ease." },
                  counterStrategy: { type: Type.STRING, description: "Defense blueprint for CON debaters." }
                },
                required: ["weakness", "details", "rebuttabilityScore", "counterStrategy"]
              }
            },
            proTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "General advice, overarching frame of mind, and recommended rhetorical tactics on the supporting side."
            },
            conTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "General advice, overarching frame of mind, and recommended rhetorical tactics on the opposing side."
            }
          },
          required: ["topic", "proArguments", "conArguments", "proWeaknesses", "conWeaknesses", "proTips", "conTips"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    
    // Inject stable unique IDs
    if (parsedData.proArguments) {
      parsedData.proArguments = parsedData.proArguments.map((a: any) => ({ ...a, id: generateId() }));
    }
    if (parsedData.conArguments) {
      parsedData.conArguments = parsedData.conArguments.map((a: any) => ({ ...a, id: generateId() }));
    }
    if (parsedData.proWeaknesses) {
      parsedData.proWeaknesses = parsedData.proWeaknesses.map((w: any) => ({ ...w, id: generateId() }));
    }
    if (parsedData.conWeaknesses) {
      parsedData.conWeaknesses = parsedData.conWeaknesses.map((w: any) => ({ ...w, id: generateId() }));
    }

    res.json(parsedData);
  } catch (error: any) {
    console.error("Analysis API failed:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred during analysis." });
  }
});

// 2. SIMULATE DEBATE SPARRING & REALTIME COACH FEEDBACK ENDPOINT
app.post("/api/debate/simulate", async (req, res) => {
  const { topic, side, opponentPersonality, userArgument, chatHistory } = req.body;

  if (!topic || !side || !opponentPersonality || !userArgument) {
    return res.status(400).json({ error: "Missing required fields: topic, side, opponentPersonality, and userArgument." });
  }

  try {
    const ai = getGeminiClient();

    const opponentRole = side === "Pro" ? "Con (Opposing structural side)" : "Pro (Supporting structural side)";

    // Personality guidelines
    let personaDetails = "";
    if (opponentPersonality === "Socratic Inquirer") {
      personaDetails = "Socratic Inquirer style: You pose clever, piercing, open questions, gently exposing logical gaps or untested definitions in the user's stance. Avoid simple anger, utilize rigorous philosophical inquiry.";
    } else if (opponentPersonality === "Data-Driven Logician") {
      personaDetails = "Data-Driven Logician style: You demand hard proofs, stats, empirical studies, and cite economic models, historical precedents, or logical proofs. Dismantle user's emotional premises with cool-headed reasoning.";
    } else if (opponentPersonality === "Aggressive Refuter") {
      personaDetails = "Aggressive Refuter style: Bold, rhetorical, intense, and direct. You forcefully pinpoint structural errors, flip the user's premises back on them, and deliver powerful, passionate rhetorical speeches.";
    } else if (opponentPersonality === "Empathetic Persuader") {
      personaDetails = "Empathetic Persuader style: Warm, highly reasonable, and community-focused. You find common ground, use humane values or personal frame, and argue that while the user's intent is noble, their methods lead to worse outcomes.";
    }

    const systemPrompt = `You are a double-sided engine. You act simultaneously as:
1) A DEBATE OPPONENT in character using the personality "${opponentPersonality}". You are sparring on the topic: "${topic}". The user is representing the "${side}" side. You represent the "${opponentRole}" side.
2) A DEBATE COACH who looks objectively at the user's latest post to evaluate logical soundness, identify any logical fallacies (e.g. strawman, ad hominem, confirmation bias, slippery slope, false trilemma, cherry-picking, etc.), grade style/strength, and give top-tier advice.

Character instructions for your DEBATE OPPONENT role:
- Stay completely in character! Respond directly, eloquently, and robustly to the user's argument. Use maximum 3-4 professional sentences.
- ${personaDetails}`;

    const parsedHistoryStr = Array.isArray(chatHistory)
      ? chatHistory.map((m: any) => `${m.role === "user" ? "USER (" + side + ")" : "OPPONENT (" + opponentRole + ")"}: ${m.content}`).join("\n")
      : "";

    const prompt = `Current Context:
Topic: "${topic}"
User's stance: Representing "${side}"
Your stance: Representing "${opponentRole}"

Recent sparring history:
${parsedHistoryStr}

USER'S LATEST ARGUMENT TO REBUTE AND ANALYZE:
"${userArgument}"

Please generate the opponent debate rebuttal AND the coach's analytical feedback based on the user's latest statement. Return your output strictly matching the required JSON schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            opponentResponse: {
              type: Type.STRING,
              description: "The direct, highly-verbal refutation spoken by the opponent in personality character. Max 100-150 words. Do not quote the coach here."
            },
            coachFeedback: {
              type: Type.OBJECT,
              properties: {
                logicalFallacies: {
                  type: Type.ARRAY,
                  description: "Any logical fallacies committed by the user in this argument. If none are spotted, return an empty array.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING, description: "Name of the fallacy, e.g. Straw Man, Begging the Question, Appeal to Emotion, Slippery Slope, False Cause." },
                      explanation: { type: Type.STRING, description: "Helpful explanation of how the user fell into this fallacy and why it undermines their claim." },
                      occurrenceText: { type: Type.STRING, description: "Strictly extract the specific fragment from userArgument where this occurs." }
                    },
                    required: ["name", "explanation", "occurrenceText"]
                  }
                },
                styleRating: {
                  type: Type.INTEGER,
                  description: "Assess user's phrasing, rhetoric, clarity and pacing. Grade 1 (weak) to 10 (outstanding debate standard)."
                },
                strengthRating: {
                  type: Type.INTEGER,
                  description: "Assess user's logical validity and structural robustness. Grade 1 (faulty) to 10 (airtight logical sound)."
                },
                coachingAdvice: {
                  type: Type.STRING,
                  description: "Professional coaching bullet lists or tips guiding how they should restructure this argument or handle the opponent's retort."
                },
                suggestedCounterPoint: {
                  type: Type.STRING,
                  description: "A highly improved, pristine model version of how the user could have stated their argument to avoid these gaps and maximize impact."
                }
              },
              required: ["logicalFallacies", "styleRating", "strengthRating", "coachingAdvice", "suggestedCounterPoint"]
            }
          },
          required: ["opponentResponse", "coachFeedback"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Simulation API failed:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred during debate simulation." });
  }
});

// Configure Vite middleware in development or serve production builds
async function setupApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Debate Coach server run on http://localhost:${PORT}`);
  });
}

setupApp().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
