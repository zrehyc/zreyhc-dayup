// B 站视频信息抓取：只用公开接口，不需要登录态
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
const HEADERS = {
  'User-Agent': UA,
  Referer: 'https://www.bilibili.com/',
  Accept: 'application/json, text/plain, */*',
};

/** 从任意输入中解析出视频标识：{ kind: 'bvid'|'aid', value } */
export function parseVideoId(input) {
  const s = String(input || '').trim();
  if (!s) return null;
  const bv = s.match(/BV[0-9A-Za-z]{10}/);
  if (bv) return { kind: 'bvid', value: bv[0] };
  const av = s.match(/av(\d+)/i);
  if (av) return { kind: 'aid', value: Number(av[1]) };
  if (/^\d+$/.test(s)) return { kind: 'aid', value: Number(s) };
  return null;
}

export async function fetchJson(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: ctrl.signal });
    if (!res.ok) throw new Error(`B站接口返回 ${res.status}`);
    const json = await res.json();
    if (json.code !== 0) {
      const hint = json.code === -404 ? '视频不存在或已下架' : `B站返回错误码 ${json.code}：${json.message || ''}`;
      throw new Error(hint);
    }
    return json.data;
  } finally {
    clearTimeout(timer);
  }
}

/** 抓取视频基础信息（标题、简介、UP主、时长、分P） */
export async function fetchVideoInfo(id) {
  const q = id.kind === 'bvid' ? `bvid=${id.value}` : `aid=${id.value}`;
  const d = await fetchJson(`https://api.bilibili.com/x/web-interface/view?${q}`);

  return {
    bvid: d.bvid,
    aid: d.aid,
    title: d.title,
    desc: d.desc || '',
    owner: d.owner?.name || '',
    tname: d.tname || '',
    duration: d.duration || 0,
    view: d.stat?.view || 0,
    like: d.stat?.like || 0,
    danmaku: d.stat?.danmaku || 0,
    pubdate: d.pubdate || 0,
    pages: (d.pages || []).map((p) => ({ page: p.page, part: p.part, duration: p.duration })),
  };
}

/** 时长秒数 → "12分34秒" */
export function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}小时${m}分`;
  if (m > 0) return `${m}分${r > 0 ? r + '秒' : ''}`;
  return `${r}秒`;
}
