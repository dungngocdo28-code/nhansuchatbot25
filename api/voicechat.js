// api/voicechat.js
const FPT_TTS_ENDPOINT = "https://api.fpt.ai/hmi/tts/v5";
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method Not Allowed");

  const { message, contextIndex } = req.body || {};
  if (!message) return res.status(400).json({ error: "No message" });

  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  const FPT_API_KEY = process.env.FPT_API_KEY;
  if (!OPENAI_KEY || !FPT_API_KEY)
    return res.status(500).json({ error: "Missing API keys" });

  const QUESTIONS = [
    "Chào bạn, hôm nay bạn thế nào?",
    "Tôi thấy bạn thường đến họp hơi trễ vài phút. Bạn nghĩ sao về điều này?",
    "Tôi đã giúp bạn hoàn thành phần bài của bạn rồi đó.",
    "Cảm ơn bạn vì cuộc trao đổi hôm nay."
  ];
  const currentContext = QUESTIONS[Math.min(contextIndex || 0, QUESTIONS.length - 1)];

  const systemPrompt = `
  Bạn là Mỹ Tiên — chuyên viên nhân sự thân thiện, giọng nữ nhẹ nhàng.
  Trả lời bằng tiếng Việt, ngắn gọn (1–2 câu), tự nhiên, không chung chung.
  `;
  const userPrompt = `Câu hỏi: "${currentContext}"\nỨng viên: "${message}"\nHãy phản hồi tự nhiên.`;

  try {
    // 1) gọi OpenAI
    const gptResp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt.trim() },
          { role: "user", content: userPrompt.trim() }
        ],
        max_tokens: 120,
        temperature: 0.7
      })
    });

    const gptJson = await gptResp.json();
    const reply = gptJson?.choices?.[0]?.message?.content?.trim
