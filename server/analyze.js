// 视频价值分析：把视频信息交给 AI，产出结构化判断
import { chat, extractJson } from './ai.js';

const SYSTEM = `你是一个给中国大学生做视频内容研判的助手。用户是电子信息专业大一学生，有一定 C/C++ 基础。
你会收到一个 B 站视频的标题、简介、UP主、时长、分P信息。请判断：
1. 这个视频到底讲了什么知识/技能；
2. 它是否是卖课/引流/水文视频（标题党、课程导流、附带付费课、AI批量生产内容等）；
3. 这些知识对"电子信息大一学生"来说是否值得现在学。

判定规则：
- is_paid_course：标题或简介出现"系统课""训练营""扫码""加V""领取资料""报名""试看""付费"等导流信号，或内容明显是课程的前几集广告，判 true。
- verdict：真的讲清了一个知识点、对能力有实际提升 → worth；内容泛泛但有几处有用、或质量一般 → caution；纯娱乐、纯广告、灌水、错误知识 → avoid。
- difficulty：按内容对大一学生的门槛判断；prerequisites 列出必要前置。
- useful_now：结合"大一、有C/C++基础、正在学数据结构与算法"判断，这个知识现在学是否划算（含时间成本）。
- knowledge_points 用简短名词短语，3 到 6 条。
- time_cost_hours 按视频时长估算看完并理解所需小时数。

只输出一个 JSON 对象，不要输出任何解释、不要用 markdown 代码块。字段必须严格为：
{"verdict":"worth|caution|avoid","is_paid_course":true,"knowledge_points":[""],"difficulty":"beginner|intermediate|advanced","prerequisites":[""],"time_cost_hours":0,"useful_now":true,"reason":"用中文写两到三句，说明判断依据和是否建议现在看"}`;

/** @param {object} video fetchVideoInfo 的返回 */
export async function analyzeVideo(video) {
  const pages = video.pages.length > 1
    ? video.pages.map((p) => `P${p.page} ${p.part}`).join('；')
    : '';

  const user = [
    `标题：${video.title}`,
    `UP主：${video.owner}`,
    `时长：${Math.round(video.duration / 60)} 分钟`,
    `播放量：${video.view}`,
    video.tname ? `分区：${video.tname}` : '',
    pages ? `分P：${pages}` : '',
    `简介：${video.desc.slice(0, 800) || '（无）'}`,
  ].filter(Boolean).join('\n');

  const raw = await chat(
    [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: user },
    ],
    { json: true, maxTokens: 900 },
  );

  const out = extractJson(raw);
  return normalize(out);
}

const VERDICTS = new Set(['worth', 'caution', 'avoid']);
const LEVELS = new Set(['beginner', 'intermediate', 'advanced']);

function normalize(o) {
  return {
    verdict: VERDICTS.has(o.verdict) ? o.verdict : 'caution',
    is_paid_course: Boolean(o.is_paid_course),
    knowledge_points: Array.isArray(o.knowledge_points) ? o.knowledge_points.slice(0, 8).map(String) : [],
    difficulty: LEVELS.has(o.difficulty) ? o.difficulty : 'intermediate',
    prerequisites: Array.isArray(o.prerequisites) ? o.prerequisites.slice(0, 6).map(String) : [],
    time_cost_hours: Number(o.time_cost_hours) > 0 ? Number(o.time_cost_hours) : 0,
    useful_now: Boolean(o.useful_now),
    reason: String(o.reason || '').slice(0, 500),
  };
}
