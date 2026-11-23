// Tells IndexNow (Bing, Yandex and others) every address of the live sitemap. Run after a production deploy of the site.
// The key is public by design: it is the file website/public/7361bb14bad43eb7d574acfb9903d64f.txt.
const KEY = '7361bb14bad43eb7d574acfb9903d64f';

const site = process.argv[2];
const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} addresses, answer ${response.status}`);
// 200 and 202 mean accepted; anything else must not pass for a success.
if (![200, 202].includes(response.status)) process.exitCode = 1;
