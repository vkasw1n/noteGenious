export function generateQuiz(summary) {
  // Simple placeholder logic; replace with NLP/LLM for production
  return [
    {
      type: 'mcq',
      question: `What is the main topic of: "${summary.slice(0, 50)}..."?`,
      options: ['Option A', 'Option B', 'Option C'],
      answer: 'Option A'
    },
    {
      type: 'short',
      question: `Summarize the following: "${summary.slice(0, 50)}..."`,
      answer: ''
    }
  ];
}