import test from 'node:test';
import assert from 'node:assert/strict';
import { getNaverBlogPosts } from '../app/lib/naver-blog.ts';
const originalFetch = globalThis.fetch;
const originalTimeout = AbortSignal.timeout;
const xml = '<rss><channel><item><title><![CDATA[새 블로그 글]]></title><link>https://blog.naver.com/harangmarketing/123456789</link><pubDate>2026-12-13</pubDate><category>블로그</category><description><![CDATA[새 글 내용]]></description></item></channel></rss>';

test('converter failure still returns the direct feed without duplicates', async () => {
 const calls=[];
 globalThis.fetch=async (url,opts)=>{calls.push({url:String(url),signal:opts.signal});if(String(url).includes('rss2json'))throw new Error('upstream unavailable');if(String(url).includes('rss.blog'))return new Response(xml);return Response.json({totalCount:1,postList:[{logNo:'123456789',title:'old copy',addDate:'2026.12.13',categoryNo:12}]});};
 try{const posts=await getNaverBlogPosts();assert.equal(posts.length,1);assert.equal(posts[0].title,'새 블로그 글');assert.equal(posts[0].group,'블로그');assert.ok(calls.every(c=>c.signal instanceof AbortSignal));}
 finally{globalThis.fetch=originalFetch;}
});

test('hung feeds and list endpoint abort and return instead of blocking the page', async () => {
 const budgets=[]; const keepAlive=setInterval(()=>{},100);
 AbortSignal.timeout=ms=>{budgets.push(ms);return originalTimeout(10);};
 globalThis.fetch=(_url,opts)=>new Promise((_resolve,reject)=>{opts.signal.addEventListener('abort',()=>reject(opts.signal.reason),{once:true});});
 try{const posts=await getNaverBlogPosts();assert.deepEqual(posts,[]);assert.equal(budgets.length,3);assert.ok(budgets.every(ms=>ms>0&&ms<=5000));}
 finally{clearInterval(keepAlive);globalThis.fetch=originalFetch;AbortSignal.timeout=originalTimeout;}
});

test('later list failure preserves successful RSS and earlier list pages', async () => {
 let listCalls=0;
 globalThis.fetch=async (url)=>{if(String(url).includes('rss2json'))return Response.json({status:'error'});if(String(url).includes('rss.blog'))return new Response(xml);listCalls++;if(listCalls>1)throw new Error('second page failure');return Response.json({totalCount:60,postList:Array.from({length:30},(_,i)=>({logNo:String(223456780+i),title:'과거 글 '+i,addDate:'2026.12.01',categoryNo:12}))});};
 try{const posts=await getNaverBlogPosts();assert.equal(posts.length,31);assert.equal(posts[0].title,'새 블로그 글');assert.equal(listCalls,2);}
 finally{globalThis.fetch=originalFetch;}
});
