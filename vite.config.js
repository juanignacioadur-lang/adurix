import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { es } from './src/content/es.js'

// Public address of the site: search engines and link previews (WhatsApp, Instagram) need it.
// When the studio gets its own domain, set SITE_URL in the hosting build settings
// (e.g. SITE_URL=https://tudominio.com) and update public/robots.txt and public/sitemap.xml.
const siteUrl = (process.env.SITE_URL || 'https://adurix.pages.dev').replace(/\/$/, '')

const PRELOAD_FONTS = /(archivo-latin-wdth-normal)[^/]*\.woff2$/

// Structured data: who we are and the questions answered on the page.
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': `${siteUrl}/#studio`,
      name: 'ADURIX',
      alternateName: 'ADURIX · Creative Dev Studio',
      description: es.meta.description,
      url: `${siteUrl}/`,
      image: `${siteUrl}/og.jpg`,
      logo: `${siteUrl}/icon-512.png`,
      telephone: '+5493517705849',
      address: { '@type': 'PostalAddress', addressLocality: 'Córdoba', addressCountry: 'AR' },
      areaServed: ['Córdoba', 'Villa Carlos Paz', 'Argentina'],
      availableLanguage: ['es', 'en'],
      sameAs: ['https://www.instagram.com/adurixdev/'],
      makesOffer: es.services.items.map((item) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: item.title, description: item.desc },
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: es.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
}

function seo() {
  return {
    name: 'adurix-seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const tags = [
          { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:url', content: `${siteUrl}/` }, injectTo: 'head' },
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(schema).replaceAll('<', '\\u003c'),
            injectTo: 'head',
          },
        ]

        // Preload the main font file so headlines never flash in a fallback face.
        for (const file of Object.keys(ctx.bundle ?? {})) {
          if (PRELOAD_FONTS.test(file)) {
            tags.push({
              tag: 'link',
              attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: true },
              injectTo: 'head',
            })
          }
        }

        return { html: html.replaceAll('content="/og.jpg"', `content="${siteUrl}/og.jpg"`), tags }
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
})
