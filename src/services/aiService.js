import { answer } from './chatBrain';

const BACKEND_URL = import.meta.env.VITE_AI_BACKEND_URL || '';

// The Gemini key lives on the backend, never in this file. Without a backend, chatBrain answers.
export async function sendChatMessage(message, history, content) {
  const local = answer(message, content, history.findLast((h) => h.sender === 'heagan')?.topic);
  if (!BACKEND_URL || local.go || local.theme) return local;

  try {
    const response = await fetch(`${BACKEND_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history.map((h) => ({ role: h.sender === 'user' ? 'user' : 'assistant', content: h.text }))
      }),
      signal: AbortSignal.timeout(8000)
    });
    const data = response.ok ? await response.json() : null;
    // "persona_engine" is the backend's own canned text, which knows less than chatBrain
    if (data?.reply && data.source !== 'persona_engine') return { ...local, reply: data.reply };
  } catch {
    // Backend offline: the local answer is still correct
  }
  return local;
}
