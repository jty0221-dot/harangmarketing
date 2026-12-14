/** Server-only. Only the existing API Hub origin is queried. Candidate links
 * are metadata, never fetched here. Rank is a 1-based local API position. */
type Row = { title?: string; address?: string; roadAddress?: string; link?: string; placeId?: string | number };
type Result = { place: string; homepage: string; keyword: string; rank: number | null };

function text(value: unknown): string {
  return typeof value === "string" ? value.normalize("NFKC").replace(/<[^>]*>/g, "")
    .replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&nbsp;/gi," ").trim() : "";
}
function field(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max || /[<>@\x00-\x1f]|https?:|www\.|\d[\d .-]{7,}\d/i.test(value)) return "";
  return text(value).replace(/\s+/g," ");
}
const key = (s: unknown) => text(s).toLowerCase().replace(/\s+/g, "");
function area(s: string) {
  return s.replace(/서울특별시/g,"서울").replace(/특별자치도|특별자치시|광역시/g,"")
    .replace(/^경기도/,"경기").replace(/^강원도/,"강원").split(/\s+/).filter(Boolean);
}
function localMatch(row: Row, name: string, region: string) {
  if (key(row.title) !== key(name)) return false;
  const words = area(region);
  return words.length > 0 && [row.address,row.roadAddress].some(address => {
    const parts = area(text(address));
    return words.every(w => parts.some(a => a === w || (w.length >= 2 && a === w+"시")));
  });
}
function link(raw: unknown) {
  try {
    const u = new URL(text(raw));
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port ||
        !/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname) || /\.(?:local|internal|localhost)$/.test(u.hostname)) return null;
    return u;
  } catch { return null; }
}
function idFromLink(raw: unknown) {
  const u = link(raw);
  if (!u || !/^(?:m\.place|place|map)\.naver\.com$/.test(u.hostname)) return "";
  return u.pathname.match(/\/(?:restaurant|place|hospital|hairshop|accommodation|cafe|beauty)\/(\d{3,20})(?:\/|$)/)?.[1] || "";
}
function placeId(row: Row) {
  const id = String(row.placeId ?? "");
  return /^\d{3,20}$/.test(id) ? id : idFromLink(row.link);
}
function sameBranch(a: Row, b: Row) {
  if (placeId(a) && placeId(b)) return placeId(a) === placeId(b);
  const fields = ["roadAddress","address"] as const;
  const shared = fields.filter(f => key(a[f]) && key(b[f]));
  return shared.length > 0 && shared.every(f => key(a[f]) === key(b[f]));
}

export async function discover(business: string, region: string, keyword: string, place: string): Promise<Result> {
  const name = field(business, 60), where = field(region, 35), term = field(keyword, 60);
  const empty: Result = { place: "", homepage: "", keyword: term, rank: null };
  const id = process.env.NAVER_API_HUB_CLIENT_ID, secret = process.env.NAVER_API_HUB_CLIENT_SECRET;
  const requested = idFromLink(place);
  if (!name || !where || !id || !secret || (place && !requested)) return empty;
  const controller = AbortSignal.timeout(5500);
  async function search(query: string): Promise<Row[]> {
    try {
      const qs = new URLSearchParams({ query, display: "5", start: "1", sort: "random" });
      const response = await fetch("https://naverapihub.apigw.ntruss.com/search/v1/local?"+qs, {
        headers: { "X-NCP-APIGW-API-KEY-ID": id!, "X-NCP-APIGW-API-KEY": secret! },
        cache: "no-store", redirect: "error", signal: controller,
      });
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data?.items) ? data.items.slice(0,5) : [];
    } catch { return []; }
  }
  const query = where+" "+name;
  const [stores, results] = await Promise.all([search(query), term && term !== query ? search(term) : []]);
  const hits = stores.filter(item => item && localMatch(item,name,where) && (!requested || placeId(item) === requested));
  if (hits.length !== 1) return empty;
  const hit = hits[0], target = placeId(hit);
  const website = link(hit.link);
  const homepage = website && !/(^|\.)(naver\.com|naver\.me|kakao\.com|instagram\.com|facebook\.com)$/.test(website.hostname)
    ? website.origin : "";
  const candidates = term === query ? stores : results;
  const matches = candidates.map((item,index) => item && localMatch(item,name,where) && sameBranch(hit,item) ? index+1 : 0).filter(Boolean);
  return { place: target ? "https://m.place.naver.com/place/"+target : "", homepage, keyword: term,
    rank: matches.length === 1 ? matches[0] : null };
}
