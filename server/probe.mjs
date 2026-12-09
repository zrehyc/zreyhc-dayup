// 临时探针：验证从本机能否抓到 B 站视频信息
import { parseVideoId, fetchVideoInfo, formatDuration } from './bilibili.js';

const RANKING = 'https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all';

async function pickRealBvid() {
  const res = await fetch(RANKING, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      Referer: 'https://www.bilibili.com/',
    },
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`排行榜接口返回非 JSON（HTTP ${res.status}）：${text.slice(0, 120)}`);
  }
  if (json.code !== 0) throw new Error(`排行榜接口错误码 ${json.code}：${json.message}`);
  const item = json.data?.list?.[0];
  if (!item) throw new Error('排行榜为空');
  return item.bvid;
}

async function main() {
  console.log('步骤 1：从排行榜取一个真实 BV 号');
  const bvid = await pickRealBvid();
  console.log('  拿到：', bvid);

  console.log('步骤 2：按 BV 号抓视频详情');
  const id = parseVideoId(`https://www.bilibili.com/video/${bvid}`);
  console.log('  解析结果：', JSON.stringify(id));
  const v = await fetchVideoInfo(id);
  console.log('  标题：', v.title);
  console.log('  UP主：', v.owner, '｜分区：', v.tname);
  console.log('  时长：', formatDuration(v.duration), '｜播放：', v.view);
  console.log('  分P数：', v.pages.length, v.pages.length > 1 ? '（前 3 个：' + v.pages.slice(0, 3).map((p) => p.part).join(' / ') + '）' : '');
  console.log('  简介前 100 字：', v.desc.slice(0, 100).replace(/\n/g, ' '));
  console.log('\n结论：B 站抓取链路可用。');
}

main().catch((e) => {
  console.error('\n失败：', e.message);
  console.error('原始错误：', e.cause?.message || e);
  process.exitCode = 1;
});
