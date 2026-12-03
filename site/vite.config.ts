import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const LAYOUT_FILE = fileURLToPath(new URL('./src/data/layout.json', import.meta.url))

/**
 * Dev-only endpoint the layout editor POSTs to. Writes src/data/layout.json
 * so edits land in the repo and ship with the next build. Never part of the
 * production bundle (apply: 'serve').
 */
function layoutSaver(): Plugin {
  return {
    name: 'layout-saver',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__layout', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        let body = ''
        req.setEncoding('utf8')
        req.on('data', (c: string) => (body += c))
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body)
            fs.writeFileSync(LAYOUT_FILE, JSON.stringify(parsed, null, 2) + '\n')
            res.setHeader('content-type', 'application/json')
            res.end(JSON.stringify({ ok: true, savedAt: new Date().toISOString() }))
          } catch (err) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: String(err) }))
          }
        })
      })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), layoutSaver()],
  build: {
    chunkSizeWarningLimit: 4500, // Rapier ships its WASM inline (~2 MB)
  },
})

