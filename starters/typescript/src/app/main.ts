import { config } from '../shared/config.ts'
import { createAppServer } from './server.ts'

// ponytail: listens on this computer only; add a HOST setting when the project is deployed.
createAppServer().listen(config.port, '127.0.0.1', () => {
  console.log(`Open http://localhost:${config.port} in your browser.`)
})
