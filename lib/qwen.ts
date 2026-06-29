import { createOpenAICompatible } from "@ai-sdk/openai-compatible"

export const qwen = createOpenAICompatible({
  name: "qwen",
  baseURL: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
  apiKey: process.env.DASHSCOPE_API_KEY!,
})

export const QWEN_MODEL = "qwen-plus"
export const QWEN_MODEL_STRONG = "qwen-max"
