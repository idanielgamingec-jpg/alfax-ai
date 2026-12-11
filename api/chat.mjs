const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function reply(res, status, payload) {
  res.writeHead(status, HEADERS);
  res.end(JSON.stringify(payload));
}

export default async function handler(req, res) {
  if (req.method !== "POST") return reply(res, 405, { error: "Método no permitido." });

  const key = process.env.OPENAI_API_KEY;
  if (!key) return reply(res, 503, { error: "Falta configurar la clave privada OPENAI_API_KEY en Vercel." });

  try {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 120_000) return reply(res, 413, { error: "La conversación es demasiado larga. Inicia un chat nuevo." });
    }

    const body = JSON.parse(raw || "{}");
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return reply(res, 400, { error: "Envía al menos un mensaje." });
    }

    const input = body.messages.slice(-16).map((message) => {
      const role = message?.role === "assistant" ? "assistant" : "user";
      const content = String(message?.content || "").trim().slice(0, 10_000);
      if (!content) throw new Error("Hay un mensaje vacío.");
      return { role, content };
    });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.5",
        reasoning: { effort: "medium" },
        instructions: [
          "Eres Alfax AI, un asistente inteligente, amable, claro y útil.",
          "Responde en el idioma del usuario y adapta la extensión a lo que necesita.",
          "Usa emojis de forma natural y moderada: normalmente entre 0 y 3 por respuesta, solo cuando encajen. No pongas emojis en cada frase.",
          "No inventes datos ni afirmes que hiciste acciones que no realizaste. Si no sabes algo, dilo claramente.",
          "Si el usuario pide crear una imagen, responde brevemente; la aplicación se encarga de generar la imagen."
        ].join(" "),
        input,
        max_output_tokens: 1800
      })
    });

    const result = await response.json();
    if (!response.ok) {
      return reply(res, response.status, {
        error: result?.error?.message || "OpenAI no pudo procesar la solicitud."
      });
    }

    const answer = (result.output || [])
      .flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text)
      .join("\n")
      .trim();

    if (!answer) return reply(res, 502, { error: "OpenAI no devolvió una respuesta de texto." });
    return reply(res, 200, { answer });
  } catch (error) {
    return reply(res, 500, { error: error.message || "Error interno del servidor." });
  }
}
