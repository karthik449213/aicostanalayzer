// Simple pricing configuration used by routing and cost calculation services.
export interface ModelPricing {
  inputCostPer1k: number; // dollars per 1k tokens
  outputCostPer1k: number;
}

export const MODEL_PRICING: Record<string, ModelPricing> = {
  'gpt-4o': { inputCostPer1k: 0.03, outputCostPer1k: 0.06 },
  'gpt-4o-mini': { inputCostPer1k: 0.002, outputCostPer1k: 0.002 },
  'claude': { inputCostPer1k: 0.03, outputCostPer1k: 0.06 },
  'gemini': { inputCostPer1k: 0.03, outputCostPer1k: 0.06 },
  // add other models as needed
};
