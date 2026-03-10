import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['omniflow1.png', 'omniflow.png'],
      manifest: {
        name: 'OmniFlow Dashboard',
        short_name: 'OmniFlow',
        description: 'Sistem Manajemen Tugas & Form Dinamis',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone', // Bikin full screen kayak aplikasi native
        icons: [
          {
            src: 'omniflow1.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'omniflow.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})