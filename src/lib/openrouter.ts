// OpenRouter API Integration
// Browser adapter for the authenticated server generation endpoint.
// Legacy key arguments are ignored and are never serialized.

export interface OpenRouterOptions {
  temperature?: number
  max_tokens?: number
  top_p?: number
  frequency_penalty?: number
  presence_penalty?: number
  stream?: boolean
}

/**
 * Compatibility adapter. The deployment selects its model on the server.
 * Legacy model and key arguments are ignored. Options support temperature
 * and max_tokens only. Provider output is returned as one complete response.
 */
export async function generateWithOpenRouter(
  prompt: string,
  model: string,
  apiKey: string,
  options: OpenRouterOptions = {}
): Promise<string> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, options }),
  })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Generation is unavailable. Please try again later.')
  }
  return data.content
}

// Legacy model suggestions for old UI. They do not control server generation.
export function selectModelForTask(task: 'structure' | 'design' | 'code' | 'content' | 'optimization'): string {
  const modelMap = {
    structure: 'anthropic/claude-opus-4.1',      // Best for complex planning
    design: 'google/gemini-2.5-pro',            // Best for creative design
    code: 'anthropic/claude-sonnet-4',          // Best for code generation
    content: 'openai/gpt-4.1',                  // Best for content creation
    optimization: 'google/gemini-2.5-flash'     // Best for quick optimizations
  }
  
  return modelMap[task]
}

/** @deprecated Model comparison is unavailable with the configured server model. */
export async function generateWithMultipleModels(
  prompt: string,
  models: string[],
  apiKey: string,
  options?: OpenRouterOptions
): Promise<Map<string, string>> {
  // Retain the legacy call signature without submitting any of its arguments.
  void [prompt, models, apiKey, options]
  throw new Error('Model comparison is unavailable. Generation uses the workspace’s configured model.')
}

/** @deprecated Compatibility callback receives the completed response once. */
export async function streamFromOpenRouter(
  prompt: string,
  model: string,
  apiKey: string,
  onChunk: (chunk: string) => void,
  options: OpenRouterOptions = {}
): Promise<void> {
  // The protected endpoint returns a complete response. No provider credentials
  // or streaming connections are opened from the browser.
  const content = await generateWithOpenRouter(prompt, model, apiKey, options)
  onChunk(content)
}

// Model-specific prompt optimizations
export function optimizePromptForModel(prompt: string, model: string): string {
  // Claude models prefer structured, detailed prompts
  if (model.includes('claude')) {
    return `Please provide a detailed, well-structured response.
    
${prompt}

Please ensure your response is comprehensive and follows best practices.`
  }
  
  // Gemini models work well with creative, open-ended prompts
  if (model.includes('gemini')) {
    return `Be creative and innovative in your approach.
    
${prompt}

Feel free to explore unique and modern solutions.`
  }
  
  // GPT models benefit from clear instructions
  if (model.includes('gpt')) {
    return `Instructions: ${prompt}
    
Please provide a clear, actionable response.`
  }
  
  return prompt
}

// Export model configurations - Real OpenRouter models
export const AI_MODELS = {
  // Latest OpenAI models
  GPT_5: 'openai/gpt-5',
  GPT_4_1: 'openai/gpt-4.1',
  GPT_4O: 'openai/gpt-4o',
  GPT_4O_MINI: 'openai/gpt-4o-mini',
  
  // Latest Anthropic models
  CLAUDE_OPUS_4_1: 'anthropic/claude-opus-4.1',
  CLAUDE_OPUS_4: 'anthropic/claude-opus-4',
  CLAUDE_SONNET_4: 'anthropic/claude-sonnet-4',
  CLAUDE_3_5_SONNET: 'anthropic/claude-3.5-sonnet',
  CLAUDE_3_5_HAIKU: 'anthropic/claude-3.5-haiku',
  CLAUDE_3_OPUS: 'anthropic/claude-3-opus',
  
  // Google models
  GEMINI_2_5_PRO: 'google/gemini-2.5-pro',
  GEMINI_2_5_FLASH: 'google/gemini-2.5-flash',
  GEMINI_PRO_1_5: 'google/gemini-pro-1.5',
  GEMINI_FLASH_1_5: 'google/gemini-flash-1.5',
  
  // Other leading models
  LLAMA_3_1_405B: 'meta-llama/llama-3.1-405b-instruct',
  MIXTRAL_8X7B: 'mistralai/mixtral-8x7b-instruct',
  DEEPSEEK_CODER: 'deepseek/deepseek-coder-33b-instruct'
}

// Model capabilities and pricing (for reference)
export const MODEL_INFO = {
  [AI_MODELS.CLAUDE_3_OPUS]: {
    name: 'Claude 3 Opus',
    strengths: ['Complex reasoning', 'Long context', 'Structured output'],
    context: 200000,
    bestFor: 'architecture'
  },
  [AI_MODELS.CLAUDE_3_5_SONNET]: {
    name: 'Claude 3.5 Sonnet',
    strengths: ['Code generation', 'Fast response', 'Modern patterns'],
    context: 200000,
    bestFor: 'coding'
  },
  [AI_MODELS.GEMINI_PRO_1_5]: {
    name: 'Gemini Pro 1.5',
    strengths: ['Creative design', 'Visual understanding', 'Innovation'],
    context: 1000000,
    bestFor: 'design'
  },
  [AI_MODELS.GEMINI_FLASH_1_5]: {
    name: 'Gemini Flash 1.5',
    strengths: ['Speed', 'Optimization', 'Quick iterations'],
    context: 1000000,
    bestFor: 'optimization'
  },
  [AI_MODELS.GPT_4O]: {
    name: 'GPT-4o',
    strengths: ['General purpose', 'Understanding context', 'Versatility'],
    context: 128000,
    bestFor: 'general'
  }
}
