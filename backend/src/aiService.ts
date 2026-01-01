import OpenAI from 'openai';

let openai: OpenAI;

function getOpenAI() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    });
  }
  return openai;
}

const DEFAULT_MODEL = 'gpt-5-nano';

export async function analyzeDataWithProfile(profile: any): Promise<string> {
  const client = getOpenAI();

  const response = await client.responses.create({
    model: DEFAULT_MODEL,
    text: {
      format: {
        type: "json_schema",
        name: "data_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            "Key statistics and insights": {
              type: "array",
              items: { type: "string" }
            },
            "Data quality observations": {
              type: "array",
              items: { type: "string" }
            },
            "Notable patterns or trends": {
              type: "array",
              items: { type: "string" }
            },
            "Practical recommendations": {
              type: "array",
              items: { type: "string" }
            },
            "Questions": {
              type: "array",
              items: { type: "string" }
            }
          },        
        required: ["Key statistics and insights", "Data quality observations", "Notable patterns or trends", "Practical recommendations", "Questions"],
        additionalProperties: false
        },
      }
    },
    input: [
      {
        role: "system",
        content: `You are a senior data analyst. 
Using the provided dataset profile, produce a structured report with:

1. Key statistics and insights (what matters most)
2. Data quality observations (missing data, anomalies, risks)
3. Notable patterns or trends (including correlations)
4. Practical recommendations (data, product, or business)
5. Genefrate a list of questions that you can answer based on the data to get more insights.

Rules:
- Be concise and factual
- Keep the response under 400 words.
- Call out uncertainty or limitations
- Do not restate raw numbers unless they support an insight
- Use bullet points and clear section headers
- You have to be able to answer the questions generated in the "Questions" section based on the data profile.
- Do not include answers to the questions in the "Questions" section in the response.`
      },
      {
        role: "user",
        content: JSON.stringify(profile)
      }
    ]
  });
  return JSON.parse(response.output_text);
}

export async function answerQuestion(
  profile: any, 
  question: string
): Promise<string> {
  try {
    const openai = getOpenAI();
    const response = await openai.responses.create({
      model: DEFAULT_MODEL,
      input: [
        {
          role: 'system',
          content: `You are a helpful data analyst assistant. Answer questions accurately based on the provided dataset. Be concise and specific.
          provide a clear, accurate answer based on the data. If the question cannot be answered with the provided data, say so.
          
          Rules:
          - Short response (under 300 words).
          - Casual and friendly tone.
          - No technical jargon unless specifically asked.

          `
        },
        {
          role: 'user',
          content: `Question: ${question}
          Dataset Information:
          - Data profile: ${JSON.stringify(profile)}
          `
        }
      ]
    });
    return response.output_text || 'Unable to generate answer.';
  } catch (error: any) {
    console.error('OpenAI API error:', error);
    throw new Error(`AI question answering failed: ${error.message}`);
  }
}

