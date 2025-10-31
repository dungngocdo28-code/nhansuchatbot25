// /api/voicechat-stream.js
export const config = { runtime: "edge" };

export default async function handler(req) {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const { message, contextIndex } = await req.json();
  if (!message)
    return new Response(JSON.stringify({ error: "No message" }), {
      status: 400,
    });

  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_KEY)
    return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY" }), {
      status: 500,
    });

  const QUESTIONS = [
    "Chào bạn, hôm nay bạn thế nào?",
    "Tôi thấy bạn thường đến họp hơi trễ vài phút. Bạn nghĩ sao về điều này?",
    "Tôi đã giúp bạn hoàn thành phần bài của bạn rồi đó.",
    "Cảm ơn bạn vì cuộc trao đổi hôm nay.",
  ];

  const currentContext =
    QUESTIONS[Math.min(contextIndex || 0, QUESTIONS.length - 1)];

  const systemPrompt = `
  Bạn là M
