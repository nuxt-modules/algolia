import { copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig({
  externals: [
    'defu',
    '@algolia/autocomplete-core',
    '@docsearch/js',
    '@docsearch/css',
    '@docsearch/react'
  ],
  hooks: {
    // Nuxt references the plugin as `plugin.mjs`, for which TypeScript only looks up `plugin.d.mts`
    'mkdist:done': async ({ options }) => {
      const runtimeDir = resolve(options.rootDir, options.outDir, 'runtime')
      await copyFile(resolve(runtimeDir, 'plugin.d.ts'), resolve(runtimeDir, 'plugin.d.mts'))
    }
  }
})
