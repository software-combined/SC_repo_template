import { createServer, type Server } from 'node:http'
import { greet } from '../domains/example/index.ts'

/** The web server. It only reads the request, calls a domain and writes the answer. */
export function createAppServer(): Server {
  return createServer((request, response) => {
    // URL.parse returns null for a path it cannot read, such as "//", instead of throwing.
    const url = URL.parse(request.url ?? '/', 'http://localhost')
    if (request.method !== 'GET' || url?.pathname !== '/') {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found')
      return
    }
    const name = url.searchParams.get('name') ?? ''
    response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end(greet(name))
  })
}
