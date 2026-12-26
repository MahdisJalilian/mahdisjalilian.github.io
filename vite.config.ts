import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const MAX_WEBP_BYTES = 5 * 1024 * 1024 // 5 MB strict ceiling

function isAllowedOrigin(origin: string | undefined, host: string | undefined): boolean {
  if (!origin) return true // Same-origin fetch in some clients omits Origin
  try {
    const parsed = new URL(origin)
    const hostname = parsed.hostname.toLowerCase()
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return true
    }
    return Boolean(host && parsed.host === host)
  } catch {
    return false
  }
}

/** Checks authentic WebP RIFF/WEBP binary magic bytes (bytes 0..3 = 'RIFF', 8..11 = 'WEBP'). */
function isValidWebpBuffer(buf: Buffer): boolean {
  if (buf.length < 12) return false
  return (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  )
}

/**
 * Dev-only middleware that lets the local /admin dashboard save
 * verified .webp renders directly into public/my-projects/<folder>/
 * with origin check, path-traversal prevention, size cap, and magic-byte validation.
 */
function localWebpSavePlugin(): Plugin {
  return {
    name: 'local-webp-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__admin/save-webp', (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('X-Content-Type-Options', 'nosniff')

        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
          return
        }

        if (!isAllowedOrigin(req.headers.origin, req.headers.host)) {
          res.statusCode = 403
          res.end(JSON.stringify({ ok: false, error: 'Forbidden cross-origin request' }))
          return
        }

        const chunks: Buffer[] = []
        let totalBytes = 0
        let aborted = false

        req.on('data', (chunk: Buffer) => {
          totalBytes += chunk.length
          if (totalBytes > MAX_WEBP_BYTES * 2) {
            aborted = true
            res.statusCode = 413
            res.end(JSON.stringify({ ok: false, error: 'Payload too large (max 5 MB)' }))
            req.destroy()
            return
          }
          chunks.push(chunk)
        })

        req.on('end', () => {
          if (aborted) return
          try {
            const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
              folder?: string
              filename?: string
              dataUrl?: string
            }

            const rawFolder = path.basename(parsed.folder || 'uploads')
            const safeFolder = rawFolder.replace(/[^a-zA-Z0-9_-]/g, '') || 'uploads'

            const rawFile = path.basename(parsed.filename || 'render.webp')
            const cleanBase = rawFile
              .replace(/\.[^.]+$/, '')
              .replace(/[^a-zA-Z0-9_-]/g, '') || 'render'
            const safeFile = `${cleanBase}.webp`

            const match = (parsed.dataUrl || '').match(/^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/)
            if (!match) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Invalid WebP payload' }))
              return
            }

            const buffer = Buffer.from(match[1], 'base64')
            if (buffer.length > MAX_WEBP_BYTES) {
              res.statusCode = 413
              res.end(JSON.stringify({ ok: false, error: 'File exceeds 5 MB limit' }))
              return
            }
            if (!isValidWebpBuffer(buffer)) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'File signature is not valid WebP' }))
              return
            }

            const baseRoot = path.resolve(process.cwd(), 'public', 'my-projects')
            const targetDir = path.resolve(baseRoot, safeFolder)
            const targetPath = path.resolve(targetDir, safeFile)

            // Strict directory containment check
            if (!targetPath.startsWith(baseRoot + path.sep)) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Invalid target path' }))
              return
            }

            fs.mkdirSync(targetDir, { recursive: true })
            fs.writeFileSync(targetPath, buffer)

            res.statusCode = 200
            res.end(
              JSON.stringify({
                ok: true,
                url: `./my-projects/${safeFolder}/${safeFile}`,
                bytes: buffer.length,
              })
            )
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: 'Malformed request payload' }))
          }
        })
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), localWebpSavePlugin()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
})
