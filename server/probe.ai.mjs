// 探针：对一个 B 站视频跑完整链路（抓信息 → AI 分析）
import { parseVideoId, fetchVideoInfo, formatDuration } from './bilibili.js';
import { analyzeVideo } from './analyze.js';
import { aiReady } from './ai.js';

const input = process.argv[2];
if (!input) {
  console.error('用法：node --env-file=.env probe.ai.mjs <B站链接或BV号>');
  process.exit(1);
}
if (!aiReady()) {
  console.error('缺少 AI_API_KEY：请复制 .env.example 为 .env 并填入你的 key');
  process.exit(1);
}

const id = parseVideoId(input);
if (!id) {
  console.error('解析不出 BV 号，请给完整链接或 BV 号');
  process.exit(1);
}

const t0 = Date.now();
try {
  const v = await fetchVideoInfo(id);
  console.log(`视频：${v.title}`);
  console.log(`UP主：${v.owner} ｜ 时长：${formatDuration(v.duration)} ｜ 播放：${v.view}`);
  console.log('分析中…');

  const a = await analyzeVideo(v);
  const label = { worth: '值得学', caution: '谨慎', avoid: '不建议' }[a.verdict];
  console.log('\n判定：' + label + (a.is_paid_course ? '  ⚠ 疑似卖课/引流' : ''));
  console.log('难度：' + a.difficulty + ' ｜ 估算耗时：' + a.time_cost_hours + ' 小时');
  console.log('知识点：' + (a.knowledge_points.join('、') || '—'));
  console.log('前置：' + (a.prerequisites.join('、') || '无'));
  console.log('现在学是否划算：' + (a.useful_now ? '是' : '否'));
  console.log('理由：' + a.reason);
  console.log(`\n耗时 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
} catch (e) {
  console.error('\n失败：', e.message);
  process.exitCode = 1;
}
