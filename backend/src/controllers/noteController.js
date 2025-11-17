import axios from 'axios';

export async function summarize(text, role, level, modelType = 'groq') {
  if (modelType === 'bart') {
    const MAX_BART_CHARS = 1000;
    let summaries = [];
    for (let i = 0; i < text.length; i += MAX_BART_CHARS) {
      const chunk = text.slice(i, i + MAX_BART_CHARS);
      try {
        const response = await axios.post(
          'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
          { inputs: chunk },
          { headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` } }
        );
        summaries.push(response.data[0].summary_text);
      } catch (err) {
        console.error('Hugging Face BART error:', err?.response?.data || err.message);
        throw new Error('Failed to summarize with BART: ' + (err?.response?.data?.error || err.message));
      }
    }
    return summaries.join('\n\n');
  } else {
    // Groq (default)
    const prompt = `
You are an AI-powered academic note generator. Your task is to transform the following document into structured, learner-friendly study notes. 
Adapt the notes for a **${role}** at the **${level}** level.

### Guidelines:
1. **Structure & Clarity**
   - Break down the text into well-organized sections and subsections with headings.
   - Use **bullet points** and **numbered lists** for easy readability.
   - Add concise **summaries** at the end of each major section.

2. **Depth Control (based on role & level)**
   - For **students**: 
     - Beginner → Simplify explanations, focus on definitions & basic examples.  
     - Average → Provide definitions + short comparisons + practical use cases.  
     - Topper → Include definitions, comparisons, pros/cons, real-world applications, and advanced insights.  
   - For **teachers**:  
     - Beginner → Teaching tips with simple analogies and examples.  
     - Average → Add question prompts, examples for classroom discussion, and case studies.  
     - Topper → Provide in-depth analysis, advanced examples, exam-style questions, and possible misconceptions.

3. **Highlighting & Formatting**
   - Highlight **key terms, file formats, standards, or models** in **bold**.
   - Where useful, include small **tables** (e.g., pros/cons, differences).
   - Add **short examples or analogies** under technical points.
   - Use **flowcharts or hierarchy-style bulleting** when explaining categories (e.g., text → .txt/.pdf/.html).

4. **Engagement & Context**
   - If it’s technical, give **real-world examples** (e.g., “JPEG is used in digital cameras, while PNG is common in websites with logos”).  
   - If it’s conceptual, include **mnemonics, analogies, or tips** to aid memory.  
   - Add at least 3–4 **exam-style or quiz questions** at the end (MCQs, short answers, application-based).  

5. **Output Style**
   - Keep the language **simple, direct, and tailored** to the ${role} and ${level}.  
   - Avoid copying; always rephrase in your own words.  
   - Ensure the notes are **concise but detailed enough** to serve as reliable study material. 
   
### Strict Formatting Rules:
1. Use ALL CAPS or plain text for section titles and subheadings, and important terms (e.g., TEXT FILE FORMATS, MP3, RGB MODEL).
2. Do NOT use markdown symbols (#, *, backticks) or decorative characters.
3. Use only these styles for organization:
   - Numbered lists (1. 2. 3.)
   - Hyphen (-) or bullet (•) for points
4. Do not insert any extra symbols, emojis, or special formatting characters.
5. Every section must end with a short Summary.  


---

Now, convert the following document into structured study notes:

${text}
`;

    const response = await axios.post(
      process.env.GROK_API_URL,
      {
        model: process.env.GROK_MODEL,
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: prompt }
        ]
      },
      { headers: { 'Authorization': `Bearer ${process.env.GROK_API_KEY}` } }
    );
    return response.data.choices[0].message.content;
  }
}