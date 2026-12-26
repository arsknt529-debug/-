import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// どちらのビルドも、dist/index.html の1ファイルにまとまります。
// artifact モードは、あとから読める形（圧縮なし）で出力します。
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { minify: mode !== 'artifact' },
}))
