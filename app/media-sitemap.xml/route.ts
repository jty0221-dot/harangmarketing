import entries from "../lib/sitemap-entries";

export const dynamic = "force-static";
function xml(value: unknown) {
  return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}

export function GET() {
  const rows = entries().filter(p => p.images?.length || p.videos?.length).map(p => {
    const images = (p.images ?? []).map(src =>
      `<image:image><image:loc>${xml(src)}</image:loc></image:image>`);
    const videos = (p.videos ?? []).map(v => {
      const fields = ["thumbnail_loc","title","description","content_loc","duration","publication_date"] as const;
      return "<video:video>" + fields.filter(k=>v[k]!=null).map(k=>
        `<video:${k}>${xml(v[k])}</video:${k}>`).join("") + "</video:video>";
    });
    return ["<url>", "<loc>"+xml(p.url)+"</loc>", ...images, ...videos, "</url>"].join("\n");
  });
  return new Response(['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...rows, "</urlset>"].join("\n"), {headers:{"Content-Type":"application/xml; charset=utf-8"}});
}
