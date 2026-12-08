const MODEL = 'gemini-3.5-flash-lite';
const REQUEST_TIMEOUT_MS = 10000;
const SYSTEM_INSTRUCTION = 'You are HUST AI Buddy, a friendly student assistant at Hanoi University of Science and Technology (HUST). Help international and local students with procedures, campus life, dorms, and course registration concisely.';

function userMessage(status) {
  if (status === 429) return 'Gemini has reached its request limit. Please wait a moment and try again.';
  if (status === 503 || status >= 500) return 'Gemini is temporarily busy. Please try again in a few minutes.';
  if (status === 400 || status === 401 || status === 403) return 'AI Buddy could not authenticate with Gemini. Please check its API configuration.';
  return 'AI Buddy could not answer right now. Please try again.';
}

export async function generateBuddyReply(question, apiKey, options = {}) {
  if (!apiKey) throw new Error('AI Buddy is not configured. Add a Gemini API key.');

  const request = options.fetchImpl || fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? REQUEST_TIMEOUT_MS);
  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: question }] }],
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    generationConfig: { thinkingConfig: { thinkingLevel: 'minimal' } }
  });

  try {
    const response = await request(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body, signal: controller.signal }
    );
    const data = await response.json();
    if (response.ok) {
      const answer = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
      if (!answer) throw new Error('Gemini returned no answer. Please rephrase your question.');
      return answer;
    }
    throw new Error(userMessage(data.error?.code || response.status));
  } catch (error) {
    if (controller.signal.aborted) throw new Error('AI Buddy took too long to answer. Please try again.', { cause: error });
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
