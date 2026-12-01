import { useEffect, useState } from 'react'
import './App.css'

const LOADING = 'Consultando la API...'
const OK = 'La API responde y MongoDB también.'
const DB_DOWN = 'La API responde, pero MongoDB no está disponible.'
const UNAVAILABLE = 'No se ha podido consultar la API.'

function App() {
  const [message, setMessage] = useState(LOADING)

  useEffect(() => {
    async function loadHealth() {
      try {
        const response = await fetch('/api/health')
        const data = await response.json()

        if (response.status === 200 && data.status === 'ok' && data.db === 'up') {
          setMessage(OK)
        } else if (response.status === 503 && data.status === 'error' && data.db === 'down') {
          setMessage(DB_DOWN)
        } else {
          setMessage(UNAVAILABLE)
        }
      } catch {
        setMessage(UNAVAILABLE)
      }
    }

    loadHealth()
  }, [])

  return (
    <main>
      <h1>Apañao</h1>
      <p>{message}</p>
    </main>
  )
}

export default App
