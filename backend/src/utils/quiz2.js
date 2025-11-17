import axios from 'axios';

function cleanText(t) {
  return String(t || '')
    .replace(/[\*#`_=]+/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^\s+|\s+$/g, '')
    .replace(/^[:\"'\-]+|[:\"'\-]+$/g, '')
    .replace(/\={2,}/g, ' ')
    .trim();
}

function heuristicQuiz(summary, count = 5) {
  if (!summary || typeof summary !== 'string') return [];
  const sentences = summary.split(/(?<=[\.\!\?])\s+/).map(s => cleanText(s)).filter(Boolean);
  const target = sentences.find(s => s.length > 40) || sentences[0] || cleanText(summary);

  const questions = [];
  const numMcq = Math.max(1, count);

  for (let i = 0; i < numMcq; i++) {
    const sentence = sentences[i] || target;
    const words = sentence.split(/\s+/).slice(0, 8).join(' ');
    const correct = cleanText(words);

    const distractors = [];
    for (const s of sentences) {
      const frag = cleanText(s.split(/\s+/).slice(0, 6).join(' '));
      if (frag && frag !== correct && distractors.length < 3) distractors.push(frag);
    }
    while (distractors.length < 3) distractors.push('None of the above');

    const opts = [correct, ...distractors].slice(0, 4);
    for (let k = opts.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [opts[k], opts[r]] = [opts[r], opts[k]];
    }

    questions.push({ type: 'mcq', question: `Which phrase best represents the main topic of: "${cleanText(sentence).slice(0,120)}"?`, options: opts, answer: correct });
  }

  questions.push({ type: 'short', question: `Give a short summary of: "${cleanText(target).slice(0,120)}"`, answer: '' });
  return questions;
}

export async function generateQuiz(summary, count = 5) {
  if (!summary || typeof summary !== 'string') return [];
  const GROQ_URL = process.env.GROK_API_URL;
  const GROQ_KEY = process.env.GROK_API_KEY;
  const GROQ_MODEL = process.env.GROK_MODEL || 'gpt-4o-mini';

  if (GROQ_URL && GROQ_KEY) {
    try {
      const prompt = `You are an assistant that generates high-quality exam-style multiple-choice questions and short answer questions from study material.\n\nReturn output as strict JSON: an array of objects. Each object must be one of:\n{ \"type\": \"mcq\", \"question\": \"...\", \"options\": [\"opt1\",\"opt2\",\"opt3\",\"opt4\"], \"answer\": \"the exact option string that is correct\" }\nor\n{ \"type\": \"short\", \"question\": \"...\", \"answer\": \"\" }\n\nGenerate ${count} MCQs and 1 short question. Use clear, concise phrasing and ensure options are plausible distractors. Do NOT include any additional text outside the JSON.\n\nHere is the source text:\n\"\"\"\n${summary}\n\"\"\"\n`;

      const response = await axios.post(
        GROQ_URL,
        {
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: prompt }
          ]
        },
        { headers: { Authorization: `Bearer ${GROQ_KEY}` }, timeout: 120000 }
      );

      const text = response.data?.choices?.[0]?.message?.content || response.data?.output || '';
      const jsonMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/m);
      let parsed = null;
      try {
        const toParse = jsonMatch ? jsonMatch[0] : text;
        parsed = JSON.parse(toParse);
      } catch (err) {
        console.error('Failed to parse Groq quiz JSON, falling back to heuristic', err, 'raw:', text.slice(0, 1000));
        return heuristicQuiz(summary, count);
      }

      if (!Array.isArray(parsed) || parsed.length === 0) return heuristicQuiz(summary, count);

      parsed = parsed.map(item => {
        if (item.type === 'mcq' && Array.isArray(item.options)) {
          if (typeof item.answer === 'number') item.answer = item.options[item.answer] ?? '';
          item.options = item.options.map(o => String(o || '').trim());
          item.answer = String(item.answer || '').trim();
        }
        return item;
      });

      return parsed;
    } catch (err) {
      console.error('Groq quiz generation failed:', err?.response?.data || err.message);
      return heuristicQuiz(summary, count);
    }
  }

  return heuristicQuiz(summary, count);
}
