import { request } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createAppServer } from './server.ts'

const server = createAppServer()
let baseUrl = ''

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve))
})

describe('web server', () => {
  it('shows the greeting on the home page', async () => {
    const response = await fetch(`${baseUrl}/?name=Sam`)
    expect(response.status).toBe(200)
    expect(await response.text()).toBe('Hello, Sam!')
  })

  it('greets "there" when no name is given', async () => {
    expect(await (await fetch(baseUrl)).text()).toBe('Hello, there!')
  })

  it('answers 404 for an unknown page', async () => {
    expect((await fetch(`${baseUrl}/missing`)).status).toBe(404)
  })

  it('answers 404 for a path it cannot read, and keeps running', async () => {
    const response = await new Promise<number>((resolve, reject) => {
      request(`${baseUrl}//`, (answer) => resolve(answer.statusCode ?? 0))
        .on('error', reject)
        .end()
    })
    expect(response).toBe(404)
    expect((await fetch(`${baseUrl}/?name=Sam`)).status).toBe(200)
  })
})
