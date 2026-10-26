import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { localPreviewServer } from './localPreviewServer.js'

export default defineConfig(({ command, mode, isPreview }) => {
  const internal = command === 'serve' && !isPreview && mode === 'internal-preview'
  return {
    define: { __V3_LOCAL_PREVIEW__: JSON.stringify(internal) },
    plugins: [react(), localPreviewServer(internal)],
    ...(internal ? { server: { host: '127.0.0.1', strictPort: true, cors: false, allowedHosts: ['localhost'] } } : {})
  }
})
