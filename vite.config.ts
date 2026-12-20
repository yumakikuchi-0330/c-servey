// ============================================================
// vite.config.ts : 開発サーバー・ビルドツール「Vite」の設定
// ============================================================

import { fileURLToPath, URL } from 'node:url'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // React（JSX など）を Vite で扱えるようにするプラグイン
    react(),
    // React Compiler を Babel 経由で有効にする。
    // useMemo / useCallback を手で書かなくても、自動で再レンダリングの最適化をしてくれる
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      // import の "@/..." を "src/..." に置き換える設定。
      // TypeScript 側にも tsconfig.app.json の "paths" で同じ設定がある（両方必要）
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
