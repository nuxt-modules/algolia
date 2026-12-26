import type { SearchClient } from 'algoliasearch/lite'
import type { RecommendClient } from '@algolia/recommend'
import type { Plugin } from '#app'
import { defineNuxtPlugin, useRuntimeConfig } from '#imports'
import { createInMemoryCache } from '@algolia/cache-in-memory';
import { createFetchRequester } from '@algolia/requester-fetch';

// The explicit type keeps the generated `plugin.d.ts` from falling back to `any`,
// which would turn the injections of all other plugins into `unknown`
const plugin: Plugin<{ algolia: SearchClient, algoliaRecommend?: RecommendClient }> = defineNuxtPlugin(async (nuxtApp) => {
  const { applicationId, apiKey, lite, recommend, cache } = useRuntimeConfig().public.algolia

  // Have to import algoliasearch directly from esm.browser because algoliasearch by default provides umd.js file which causes Nuxt to throw error
  // Also, cannot use simple string interpolation due to error 'Cannot read property 'stubModule' of undefined'
  const algoliasearch = lite
    ? await import('algoliasearch/dist/algoliasearch-lite.esm.browser').then(lib => lib.default || lib)
    : await import('algoliasearch/dist/algoliasearch.esm.browser').then(lib => lib.default || lib)

  const algoliaSearchClient: SearchClient = cache ? algoliasearch(applicationId, apiKey, { responsesCache: createInMemoryCache(), requestsCache: createInMemoryCache({ serializable: false }), requester: createFetchRequester() }) : algoliasearch(applicationId, apiKey, { requester: createFetchRequester() })

  nuxtApp.provide('algolia', algoliaSearchClient)

  if (recommend) {
    const algoliaRecommend = await import('@algolia/recommend/dist/recommend.esm.browser').then(lib => lib.default || lib)
    nuxtApp.provide('algoliaRecommend', algoliaRecommend(applicationId, apiKey))
  }
})

export default plugin
