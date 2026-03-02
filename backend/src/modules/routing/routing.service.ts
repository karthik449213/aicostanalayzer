import { Injectable } from '@nestjs/common';
import { MODEL_PRICING } from '../../common/utils/pricing.config';

interface RoutingResult {
  name: string;
  provider: string;
}

@Injectable()
export class RoutingService {
  chooseModel(modelPreference: string, messages: any[]): RoutingResult {
    // simple heuristics for V1
    if (modelPreference && modelPreference !== 'auto') {
      return { name: modelPreference, provider: this.providerFor(modelPreference) };
    }

    const text = messages.map((m) => m.content.toLowerCase()).join(' ');
    if (/(code|function|javascript|python)/.test(text)) {
      return { name: 'gpt-4o', provider: 'openai' };
    }
    if (text.length < 800) {
      // cheapest
      return { name: 'gpt-4o-mini', provider: 'openai' };
    }
    // default higher capability
    return { name: 'gpt-4o', provider: 'openai' };
  }

  providerFor(model: string): string {
    if (model.startsWith('gpt')) return 'openai';
    if (model.startsWith('claude')) return 'anthropic';
    if (model.startsWith('gemini')) return 'gemini';
    return 'openai';
  }

  calculateCost(model: string, inputTokens: number, outputTokens: number): number {
    const pricing = MODEL_PRICING[model];
    if (!pricing) return 0;
    const inCost = (inputTokens / 1000) * pricing.inputCostPer1k;
    const outCost = (outputTokens / 1000) * pricing.outputCostPer1k;
    return inCost + outCost;
  }

  async callProvider(
    selected: RoutingResult,
    messages: any[],
    temperature: number,
    apiKey: string,
  ): Promise<any> {
    // stub: in V1 call OpenAI or others with fetch
    // simple example for OpenAI gpt-4o-mini
    if (selected.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: selected.name,
          messages,
          temperature,
        }),
      });
      return await res.json();
    }
    // other providers would have analogous wrappers
    throw new Error('provider not implemented');
  }
}
