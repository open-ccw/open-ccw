import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { communityWeb, setRequestUtils } from '@ccw-api/api';
import { md5 } from 'js-md5';
import { requestUtils } from '@ccw-api/request';
import { fetchArticle } from '#lib/article/fetchArticle';

setRequestUtils(requestUtils);

function articleCacheKey(slug: string) {
  return `https://article-cache/json/${slug}`;
}

export const GET: RequestHandler = async (ctx) => {
  try {
    return respond(ctx);
  } catch (e) {
    console.error(e);
    return error(500, '内部解析错误');
  }
};

const respond: RequestHandler = async ({ params, request, platform }) => {
  let updatedAt = 0;

  const ST_ts_start = Date.now();
  try {
    updatedAt = await communityWeb.getPostDetail(params.slug).then((res) => res.updatedAt);
    if (!updatedAt) {
      return error(404, '未获取到文章数据');
    }
  } catch {
    return error(404, '未获取到文章数据');
  }

  const ST_ts_meta_api = Date.now();
  const latestEtag = `W/"${md5(`ts-${updatedAt}`)}"`;
  if (!globalThis.caches) {
    const article = await resolveArticleAndRefreshCache(
      null,
      params.slug,
      latestEtag,
      platform?.ctx,
    );
    const ST_ts_resolve_article = Date.now();
    return Response.json(article, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Article-Cache': 'MISSED',
        'Cache-Control': 'no-cache, max-age=0', // 强制edge缓存重新获取最新的x-article-cache状态
        Etag: latestEtag,
        'Server-Timing': `metaAPI;dur=${ST_ts_meta_api - ST_ts_start}`,
      },
    });
  }
  const cache = await caches.open('Internal:Article');

  if (request.headers.get('If-None-Match') == latestEtag) {
    return new Response(null, {
      status: 304,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Article-Cache': 'HIT',
        'Server-Timing': `metaAPI;dur=${ST_ts_meta_api - ST_ts_start}`,
        Etag: latestEtag,
      },
    });
  }
  const cachedTest = await cache.match(
    new Request(articleCacheKey(params.slug), {
      headers: {
        'If-None-Match': latestEtag,
      },
    }),
  );

  const ST_ts_cache_match = Date.now();

  if (cachedTest) {
    const cached = await cache.match(articleCacheKey(params.slug)).then((r) => r!.json());
    return Response.json(cached, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Article-Cache': 'HIT',
        'Cache-Control': 'public, max-age=300',
        Etag: latestEtag,
        'Server-Timing': `metaAPI;dur=${ST_ts_meta_api - ST_ts_start}, cacheMatch;dur=${ST_ts_cache_match - ST_ts_meta_api}`,
      },
    });
  }

  const article = await resolveArticleAndRefreshCache(
    cache,
    params.slug,
    latestEtag,
    platform?.ctx,
  );
  const ST_ts_resolve_article = Date.now();
  return Response.json(article, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Article-Cache': 'MISSED',
      'Cache-Control': 'no-cache, max-age=0', // 强制edge缓存重新获取最新的x-article-cache状态
      Etag: latestEtag,
      'Server-Timing': `metaAPI;dur=${ST_ts_meta_api - ST_ts_start}, cacheMatch;dur=${ST_ts_cache_match - ST_ts_meta_api}, articleResolve;dur=${ST_ts_resolve_article - ST_ts_cache_match}`,
    },
  });
};

async function resolveArticleAndRefreshCache(
  cache: Cache | null,
  slug: string,
  latestEtag: string,
  ctx?: ExecutionContext,
) {
  const article = await fetchArticle(slug);
  const response = Response.json(article, {
    headers: {
      Etag: latestEtag,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=36000',
      'X-Article-Cache': 'HIT',
    },
  });
  if (cache) {
    await cache.put(articleCacheKey(slug), response);
  }

  return article;
}
