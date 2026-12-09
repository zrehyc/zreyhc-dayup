// AI 调用封装：OpenAI 兼容协议，通义千问 / 豆包 通用（换 BASE_URL 和 MODEL 即可）
const BASE_URL = process.env.AI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const API_KEY = process.env.AI_API_KEY || '';
const MODEL = process.env.AI_MODEL || 'qwen-plus';

export function aiReady() {
  return Boolean(API_KEY);
}

/**
 * 发起一次对话补全请求
 * @param {Array<{role:string, content:string}>} messages
 * @param {{json?:boolean, maxTokens?:number, timeoutMs?:number}} opts
 */
export async function chat(messages, opts = {}) {
  if (!API_KEY) throw new Error('后端没有配置 AI_API_KEY，请在 server/.env 中填写');

  const { json = false, maxTokens = 1200, timeoutMs = 60000 } = opts;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.2,
        max_tokens: maxTokens,
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
      signal: ctrl.signal,
    });

    const text = await res.text();
    if (!res.ok) {
      let msg = `AI 接口返回 ${res.status}`;
      try {
        const e = JSON.parse(text);
        msg += `：${e.error?.message || e.message || text.slice(0, 120)}`;
      } catch {
        msg += `：${text.slice(0, 120)}`;
      }
      throw new Error(msg);
    }

    const data = JSON.parse(text);
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI 返回内容为空');
    return content;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('AI 响应超时，请稍后重试');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** 从可能带 ```json 包裹的文本里抽出 JSON 对象 */
export function extractJson(text) {
  if (!text) throw new Error('AI 返回内容为空');
  let s = text.trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start >= 0 && end > start) s = s.slice(start, end + 1);
  return JSON.parse(s);
}
