import { createReadStream, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const host = '127.0.0.1'
const port = Number(process.env.UNCP_DEMO_PORT || 4177)
const root = fileURLToPath(new URL('./dist/', import.meta.url))
const index = resolve(root, 'index.html')
if (!existsSync(index)) {
  console.error('Falta la compilación dist/. Ejecuta npm ci y npm run build, o extrae el ZIP completo.')
  process.exit(1)
}

const content = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' }
const server = createServer((request, response) => {
  const url = new URL(request.url, `http://${host}:${port}`)
  const filename = resolve(root, '.' + url.pathname)
  if (!['GET', 'HEAD'].includes(request.method) || (filename !== resolve(root) && !filename.startsWith(resolve(root) + sep))) {
    response.writeHead(404).end()
    return
  }
  const asset = url.pathname.startsWith('/assets/')
  const file = asset ? filename : index
  const contentType = content[extname(file)]
  if (!contentType || !existsSync(file)) { response.writeHead(404).end(); return }
  response.writeHead(200, { 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff' })
  if (request.method === 'HEAD') response.end()
  else createReadStream(file).pipe(response)
})

server.on('error', error => { console.error(error.message); process.exitCode = 1 })
server.listen(port, host, () => {
  const url = `http://${host}:${port}/configuracion`
  console.log(`UNCP Accesible: ${url}\nPulsa Ctrl + C para cerrar la demo.`)
  if (process.argv.includes('--open')) {
    const [command, args] = process.platform === 'win32' ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]]
      : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]
    const browser = spawn(command, args, { stdio: 'ignore' })
    browser.on('error', () => console.log(`Abre esta dirección en tu navegador: ${url}`))
  }
})
