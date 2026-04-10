import { Router } from "express";
import { textToSpeech } from "@workspace/integrations-openai-ai-server/audio";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/ai/tts", async (req, res) => {
  try {
    const { text, voice = "nova" } = req.body as { text: string; voice?: string };
    if (!text) {
      res.status(400).json({ error: "text is required" });
      return;
    }
    const audioBuffer = await textToSpeech(
      text,
      voice as "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer",
      "mp3"
    );
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audioBuffer.length.toString());
    res.send(audioBuffer);
  } catch (err) {
    req.log.error({ err }, "TTS error");
    res.status(500).json({ error: "TTS failed" });
  }
});

router.post("/ai/chat", async (req, res) => {
  try {
    const { messages, systemPrompt } = req.body as {
      messages: { role: string; content: string }[];
      systemPrompt?: string;
    };
    if (!messages) {
      res.status(400).json({ error: "messages is required" });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const systemMessages = systemPrompt
      ? [{ role: "system" as const, content: systemPrompt }]
      : [];

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2048,
      messages: [
        ...systemMessages,
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Chat error");
    res.write(`data: ${JSON.stringify({ error: "Chat failed" })}\n\n`);
    res.end();
  }
});

export default router;
