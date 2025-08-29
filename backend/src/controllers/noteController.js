import axios from 'axios';

export async function summarizeWithGroq(text, role, level) {
 const prompt = `
You are an AI note generator. Your task is to create clear, structured notes from the following text. 
Make the notes suitable for a ${role} at the ${level} level.

Instructions:
1. Break down the text into smaller, easy-to-understand chunks.  
2. Use **bullet points** or **numbered lists** for clarity.  
3. Highlight key terms and definitions in **bold**.  
4. Add short examples (if available) under each point.  
5. Keep the notes concise but informative, as if preparing study material.  
6. Organize the notes with sections and sub-sections if the text has multiple concepts.  
7. Avoid copying sentences directly — rewrite them in simple language.

Now summarize and convert the following text into notes:

${text}
`;

  const response = await axios.post(
    process.env.GROK_API_URL,
    {
      model: process.env.GROK_MODEL, // Use the new model from .env
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: prompt }
      ]
    },
    { headers: { 'Authorization': `Bearer ${process.env.GROK_API_KEY}` } }
  );
  return response.data.choices[0].message.content;
}