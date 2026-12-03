export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (!path.startsWith('/plicostep-support/') || !path.endsWith('.mp4') ||
        !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request)

    // The rehearsal player switches videos at the same timecode. Some browsers
    // only allow seeking when the server actually serves byte ranges.
    const assetRequest = new Request(request)
    assetRequest.headers.delete('Range')
    assetRequest.headers.delete('If-Range')
    const asset = await env.ASSETS.fetch(assetRequest)
    if (asset.status !== 200) return asset

    const headers = new Headers(asset.headers)
    headers.set('Accept-Ranges', 'bytes')
    const requested = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range')?.trim() ?? '')
    const validator = request.headers.get('If-Range')
    const unchanged = !validator || validator === headers.get('ETag') || validator === headers.get('Last-Modified')
    if (request.method === 'HEAD' || !requested || (!requested[1] && !requested[2]) || !unchanged) {
      return new Response(asset.body, {status: 200, headers})
    }

    // These short demo files are each under 2 MB.
    const bytes = await asset.arrayBuffer()
    const size = bytes.byteLength
    const start = requested[1] ? Number(requested[1]) : Math.max(0, size - Number(requested[2]))
    const end = requested[1] && requested[2] ? Math.min(size - 1, Number(requested[2])) : size - 1
    if (start > end) {
      headers.set('Content-Range', 'bytes */' + size)
      headers.set('Content-Length', '0')
      return new Response(null, {status: 416, headers})
    }
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
    headers.set('Content-Length', String(end - start + 1))
    return new Response(bytes.slice(start, end + 1), {status: 206, headers})
  }
}
