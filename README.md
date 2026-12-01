# Apañao Team

Apañao es una app fullstack diseñada para hacer la vida más sencilla a los estudiantes y jóvenes acabados de independizar.

# El problema por el cual hemos creado Apañao:
Apañao resuelve la fricción logística y económica a la que se enfrentan los estudiantes y las personas que viven solas al gestionar su alimentación diaria, atacando cuatro problemas clave: la fatiga de decisiones al no saber qué cocinar, el desperdicio de alimentos y dinero por un mal control de la despensa, las compras en el supermercado desestructuradas y repetitivas, y la complejidad de gestionar alergias y restricciones dietéticas de forma segura.

## El equipo
- Antonio López Gautier, @nenooodev, Backend Lead
- Aarón Gallardo Cantó, @aaron050223, DataBase Manager
- África del Carmen Galindo Sánchez, @afriiiprogramacion, Frontend Lead
- Antonio Manuel Pérez Gómez, @apergom, QA y despliegue
  

## STACK
MongoDB, Express, React, Node.js

## Cómo arrancarlo desde un clon limpio

Requisitos: [Node.js](https://nodejs.org) (incluye npm) y MongoDB (local en el puerto 27017 o una instancia en Atlas).

```bash
git clone <url-del-repositorio>
cd Apaniao
```

**Terminal 1 — servidor (API):**

```bash
cd server
npm ci
cp .env.example .env   # en Windows: copy .env.example .env
npm run dev
```

Edita `.env` si tu MongoDB no está en `mongodb://127.0.0.1:27017/cata`. Comprueba la API en <http://localhost:3000/api/health>: con todo en marcha responde `{"status":"ok","db":"up"}`.

**Terminal 2 — cliente (SPA):**

```bash
cd client
npm ci
npm run dev
```

Abre <http://localhost:5173>. El cliente no necesita `.env`: Vite hace de proxy y reenvía `/api` a `localhost:3000`.

**Verificación — ejecuta exactamente estos tres comandos en `server/` y en `client/`:**

```bash
npm ci
npm run lint
npm test
```

**Caso de error / estado degradado:** si parares MongoDB con el servidor arrancado, `GET /api/health` responde `503 {"status":"degraded","db":"down"}` y la portada muestra «La API responde, pero MongoDB no está disponible»; si paras Express, la portada muestra «No se ha podido consultar la API».

## Enlaces
- Tablero: https://github.com/users/nenooodev/projects/4
- Contrato de equipo: [docs/contrato.md](docs/contrato.md)
- Propuesta: [docs/PROPUESTA.md](docs/PROPUESTA.md)
