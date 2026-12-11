// Runs on Cloudflare Pages, only for the home page (see public/_routes.json): whoever arrives
// through the old address goes to the site's own domain.
export function onRequest({ request, next }) {
  const url = new URL(request.url)
  if (url.hostname !== 'adurix.pages.dev') return next()
  url.hostname = 'adurix.dev'
  return Response.redirect(url.href, 301)
}
