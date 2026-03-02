// naive token estimator; in a real system integrate with tiktoken or similar
export function estimateTokens(messages: any[]): number {
  // count words as proxy
  const text = messages.map((m) => m.content).join(' ');
  const words = text.trim().split(/\s+/).length;
  return Math.max(words, 1);
}
