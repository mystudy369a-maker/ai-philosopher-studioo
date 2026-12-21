export async function onRequestPost({ request, env }) {
  if (!env.AI) return new Response("Cloudflare Workers AI binding is missing.", { status: 503 });
  try {
    const body = await request.json();
    const topic = String(body.topic || "").trim().slice(0, 1800);
    if (!topic) return new Response("A topic is required.", { status: 400 });
    const language = ["Hindi", "English", "Hinglish"].includes(body.language) ? body.language : "Hindi";
    const duration = ["1 minute", "3 minutes", "5 minutes", "10 minutes", "20 minutes"].includes(body.duration) ? body.duration : "3 minutes";
    const outputs = Array.isArray(body.outputs) ? body.outputs.filter(x => ["16:9 YouTube long-form", "9:16 YouTube Shorts"].includes(x)) : [];
    const prompt = `Create a production plan for a thoughtful YouTube philosophy video. TOPIC: ${topic}
LANGUAGE: ${language}. TARGET DURATION: ${duration}. OUTPUT VERSIONS: ${outputs.join(", ") || "16:9"}.
VISUAL STYLE: One consistent wise human Philosopher is the central on-camera guide. Intercut with cinematic, topic-relevant nature and symbolic visuals: landscapes, forests, mountains, oceans, sky, stars, ancient architecture or human-scale details as appropriate. Avoid unrelated generic stock footage. The Philosopher must remain one identity; do not create multiple hosts.
Return ONLY valid JSON with this exact shape:
{"title":"...","script":"Complete narration with opening hook, central question, clear arguments, one counter-perspective, relatable example, reflective conclusion. Preserve uncertainty. Do not invent quotations or attribute invented words to real thinkers. Distinguish established facts from interpretations. Use natural spoken language and subtitle-friendly paragraphs.","scenes":[{"title":"Short scene title","visual":"Specific cinematic shot, environment, movement, lighting and mood matched to this exact topic.","avatar_action":"What the single Philosopher does on screen; use speaking/listening/reflective beats."}]}
Create 5 to 9 scenes. Include the Philosopher in at least half of scenes; other scenes are supporting cinematic cutaways. For Shorts, suggest a tighter opening and vertical-safe framing while preserving the same core message. No markdown fences.`;
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: "You are a documentary director, philosophical scriptwriter and storyboard artist. Return valid JSON only." },
        { role: "user", content: prompt }
      ]
    });
    let raw = result.response || result.output_text || "";
    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    let parsed;
    try { parsed = JSON.parse(raw); }
    catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("The AI did not return valid project JSON. Please retry.");
      parsed = JSON.parse(match[0]);
    }
    if (typeof parsed.script !== "string" || !Array.isArray(parsed.scenes)) throw new Error("The AI response is missing the script or storyboard.");
    return Response.json({ title: String(parsed.title || topic).slice(0,160), script: parsed.script, scenes: parsed.scenes.slice(0,12) });
  } catch (e) {
    return new Response("Video plan generation failed: " + e.message, { status: 500 });
  }
}
