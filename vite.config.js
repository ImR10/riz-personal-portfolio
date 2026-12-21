import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function socialPreview(siteUrl) {
  return {
    name: 'portfolio-social-preview',
    transformIndexHtml() {
      if (!siteUrl) return []
      const url = new URL(siteUrl)
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error('VITE_SITE_URL must be an HTTP or HTTPS URL.')
      url.hash = ''
      url.search = ''
      if (!url.pathname.endsWith('/')) url.pathname += '/'
      const image = new URL('rizwan-logo-pixel.png', url).href
      return [
        { tag:'link', attrs:{rel:'canonical', href:url.href} },
        { tag:'meta', attrs:{property:'og:url', content:url.href} },
        { tag:'meta', attrs:{property:'og:image', content:image} },
        { tag:'meta', attrs:{property:'og:image:alt', content:'Rizwan’s pixelated portfolio logo'} },
        { tag:'meta', attrs:{name:'twitter:image', content:image} },
        { tag:'meta', attrs:{name:'twitter:image:alt', content:'Rizwan’s pixelated portfolio logo'} },
      ]
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), socialPreview(loadEnv(mode, process.cwd(), 'VITE_SITE_URL').VITE_SITE_URL)],
  base: './',
}))
