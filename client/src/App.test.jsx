import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import App from './App.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function mockHealth(status, body) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      status,
      json: async () => body,
    }),
  )
}

it('muestra el mensaje de éxito cuando la API y MongoDB responden', async () => {
  mockHealth(200, { status: 'ok', db: 'up' })

  render(<App />)

  expect(await screen.findByText('La API responde y MongoDB también.')).toBeTruthy()
})

it('muestra el mensaje de MongoDB caído cuando la API responde con 503', async () => {
  mockHealth(503, { status: 'error', db: 'down' })

  render(<App />)

  expect(
    await screen.findByText('La API responde, pero MongoDB no está disponible.'),
  ).toBeTruthy()
})

it('muestra el mensaje de error si el cuerpo no es el esperado', async () => {
  mockHealth(200, { status: 'ok', db: 'down' })

  render(<App />)

  expect(await screen.findByText('No se ha podido consultar la API.')).toBeTruthy()
})

it('muestra el mensaje de error si la API no responde', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

  render(<App />)

  expect(await screen.findByText('No se ha podido consultar la API.')).toBeTruthy()
})
