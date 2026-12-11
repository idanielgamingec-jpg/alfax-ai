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
      if (raw.length > 20_000) return reply(res, 413, { error: "La descripción de la imagen es demasiado larga." });
    }

    const body = JSON.parse(raw || "{}");
    const prompt = String(body.prompt || "").trim().slice(0, 8_000);
    if (!prompt) return reply(res, 400, { error: "Escribe cómo quieres que sea la imagen." });

    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-flare",
        prompt,
        size: "1024x1024",
        quality: "medium",
        output_format: "png",
        n: 1
      })
    });

    const result = await response.json();
    if (!response.ok) {
      return reply(res, response.status, {
        error: result?.error?.message || "OpenAI no pudo generar la imagen."
      });
    }

    const image = result?.data?.[0]?.b64_json;
    if (!image) return reply(res, 502, { error: "OpenAI no devolvió la imagen." });
    return reply(res, 200, { image: `data:image/png;base64,${image}` });
  } catch (error) {
    return reply(res, 500, { error: error.message || "Error interno al generar la imagen." });
  }
}
