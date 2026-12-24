import { Router } from 'express';
import { get } from 'node:https';
import { lookup } from 'node:dns';
import ip from 'ipaddr.js';
import Parser from 'rss-parser';
import { rssSources } from '../config/rssSources.js';
import { fail } from '../middlewares/error.middleware.js';
const router = Router(),
  parser = new Parser(),
  cache = new Map();
function download(url) {
  if (new URL(url).protocol !== 'https:') fail(503);
  return new Promise((resolve, reject) => {
    get(
      url,
      {
        signal: AbortSignal.timeout(5000),
        family: 4,
        autoSelectFamily: false,
        lookup(host, _, done) {
          lookup(host, 4, (err, address) =>
            err || ip.parse(address).range() !== 'unicast' ? done(Error()) : done(null, address, 4)
          );
        },
      },
      (res) => {
        res.on('error', reject);
        if (res.statusCode !== 200) {
          res.destroy();
          return reject(Error());
        }
        let size = 0;
        const chunks = [];
        res.on('data', (chunk) => {
          size += chunk.length;
          if (size > 1048576) res.destroy(Error());
          else chunks.push(chunk);
        });
        res.on('end', () => resolve(Buffer.concat(chunks).toString()));
      }
    ).on('error', reject);
  });
}
async function load(sources, fetchFeed) {
  const feeds = await Promise.allSettled(
    sources.map(async (source) => {
      const xml = await fetchFeed(source.url);
      if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error();
      const feed = await parser.parseString(xml);
      return feed.items.slice(0, 10).flatMap(({ title, link, pubDate }) => {
        if (
          typeof title !== 'string' ||
          !/^https?:\/\//.test(link) ||
          !URL.canParse(link) ||
          !Number.isFinite(Date.parse(pubDate))
        )
          return [];
        return [
          {
            title: title.slice(0, 240),
            link,
            pubDate: new Date(pubDate).toISOString(),
            source: source.name,
          },
        ];
      });
    })
  );
  if (feeds.every((f) => f.status === 'rejected')) fail(503);
  return [...new Map(feeds.flatMap((f) => f.value ?? []).map((i) => [i.link, i])).values()]
    .sort((a, b) => b.pubDate.localeCompare(a.pubDate) || a.link.localeCompare(b.link))
    .slice(0, 10);
}
router.get('/:tag', async (req, res) => {
  const { tag } = req.params;
  if (!Object.hasOwn(rssSources, tag)) fail(404);
  if (!(cache.get(tag)?.until > Date.now()))
    cache.set(tag, {
      until: Date.now() + 300000,
      promise: load(rssSources[tag], req.app.locals.fetchFeed ?? download).catch((err) => {
        cache.delete(tag);
        throw err;
      }),
    });
  res.json({ success: true, tag, items: await cache.get(tag).promise });
});
export default router;
