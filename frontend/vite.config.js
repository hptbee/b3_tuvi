/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { localV3Transport } from './localV3Transport.js'
import { localPreviewServer } from './localPreviewServer.js'

export default defineConfig(({ command, mode, isPreview }) => {
  const internal = command === 'serve' && !isPreview && mode === 'internal-preview'
  return {
    define: { __V3_LOCAL_PREVIEW__: JSON.stringify(internal), __V3_REAL_TRANSPORT__: JSON.stringify(internal && process.env.B3_V3_EVALUATOR === '1') },
    plugins: [react(), localPreviewServer(internal), localV3Transport(internal && process.env.B3_V3_EVALUATOR === '1')],
    ...(internal ? { server: { host: '127.0.0.1', strictPort: true, cors: false, allowedHosts: ['localhost'] } } : {})
  }
})
