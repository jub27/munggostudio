import paths from '../.studio-build/routes.json'

const appFolders = new Set(paths.apps)
const studioDirectories = new Set(paths.directories)

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const folder = url.pathname.split('/')[1]
    const oldChineseGuide = /^\/zh-hans\/apps\/carscreen(?:\/(?:index\.html)?)?$/.test(url.pathname)
    if (appFolders.has(folder) || oldChineseGuide) {
      if (oldChineseGuide) url.pathname = '/carscreen/zh-hans/'
      url.protocol = 'https:'
      url.hostname = 'apps.munggostudio.com'
      if (url.pathname === `/${folder}`) url.pathname += '/'
      return Response.redirect(url.toString(), 301)
    }
    if (url.hostname === 'www.munggostudio.com') {
      url.protocol = 'https:'
      url.hostname = 'munggostudio.com'
      return Response.redirect(url.toString(), 301)
    }
    if (studioDirectories.has(url.pathname + '/')) {
      url.pathname += '/'
      return Response.redirect(url.toString(), 301)
    }
    if (studioDirectories.has(url.pathname)) url.pathname += 'index.html'
    return env.ASSETS.fetch(new Request(url, request))
  }
}
