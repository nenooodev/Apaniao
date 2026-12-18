# Apañao — Cliente (React)

Aplicación web del frontend de **Apañao**, una Single Page Application (SPA)
construida con **React + Vite** que consume la API REST del backend en Node.js.

## Tecnologías

- **React** (vía Vite)
- **React Router (v6+)** — navegación y enrutamiento
- **Zustand** (o Context API) — estado global
- **Axios** — cliente HTTP hacia la API
- **TanStack Query (React Query)** — peticiones y caché
- **Tailwind CSS + Lucide React** — estilos e iconos

## Estructura de archivos prevista

```
client/
├── index.html                  # Punto de entrada HTML de Vite
├── package.json                # Dependencias y scripts (dev, build, preview)
├── vite.config.js              # Configuración de Vite
├── tailwind.config.js          # Configuración de Tailwind CSS
├── postcss.config.js           # Integración de PostCSS/Tailwind
├── .env                        # Variables de entorno (URL de la API) — no se versiona
└── src/
    ├── main.jsx                # Punto de entrada: monta React y los providers
    ├── App.jsx                 # Componente raíz y definición de rutas
    │
    ├── api/                    # Capa de comunicación con el backend
    │   ├── axios.js            # Instancia de Axios + interceptores (token JWT, errores)
    │   ├── auth.js             # Peticiones de registro, login y sesión (/auth)
    │   ├── pantry.js           # CRUD de la despensa (/pantry)
    │   ├── menus.js            # Menús semanales (/menus)
    │   └── shoppingList.js     # Lista de la compra y sincronización (/shopping-lists)
    │
    ├── store/                  # Estado global (Zustand / Context)
    │   ├── authStore.js        # Usuario autenticado, token y cierre de sesión
    │   ├── pantryStore.js      # Despensa temporal y filtros
    │   └── shoppingStore.js    # Carrito / lista de la compra activa
    │
    ├── hooks/                  # Hooks reutilizables
    │   ├── useAuth.js          # Acceso y utilidades de autenticación
    │   └── useQueries.js       # Hooks de TanStack Query (caché de recetas, despensa...)
    │
    ├── context/                # Contextos de React (si se usa Context API)
    │   └── AuthContext.jsx     # Proveedor de sesión del usuario
    │
    ├── components/             # Componentes reutilizables
    │   ├── layout/             # Navbar, Sidebar, Footer, Layout general
    │   ├── ui/                 # Botones, inputs, modales, loaders, alertas
    │   ├── Loader.jsx          # Indicador de carga ("Despertando la cocina de Apañao...")
    │   └── ProtectedRoute.jsx  # Envuelve rutas privadas que requieren sesión
    │
    ├── features/               # Módulos por funcionalidad (Must Have del MVP)
    │   ├── auth/               # Registro, inicio y cierre de sesión
    │   ├── profile/            # Configuración de perfil, alergias e intolerancias
    │   ├── pantry/             # Alta y consulta de ingredientes de la despensa
    │   ├── menus/              # Planificación de menús semanales
    │   ├── recipes/            # Sugerencia y detalle de recetas (Should/Could)
    │   ├── shopping/           # Lista de la compra y sincronización
    │   └── tuppers/            # Registro y consulta de tuppers (Should Have)
    │
    ├── pages/                  # Páginas asociadas a cada ruta
    │   ├── Home.jsx            # Pantalla principal
    │   ├── Login.jsx           # Inicio de sesión
    │   ├── Register.jsx        # Registro de usuario
    │   ├── Profile.jsx         # Perfil y preferencias alimentarias
    │   ├── Pantry.jsx          # Despensa virtual
    │   ├── MenuPlanner.jsx     # Planificador de menús
    │   ├── ShoppingList.jsx    # Lista de la compra
    │   └── NotFound.jsx        # Página 404
    │
    ├── routes/                 # Definición centralizada de rutas
    │   └── AppRoutes.jsx
    │
    ├── utils/                  # Utilidades y helpers
    │   ├── validators.js       # Validación de formularios en el cliente
    │   └── constants.js        # Alérgenos, unidades de medida, categorías...
    │
    └── styles/
        └── index.css           # Estilos globales y directivas de Tailwind
```

## Scripts previstos

```bash
npm install     # Instala dependencias
npm run dev     # Entorno de desarrollo (Vite)
npm run build   # Compila para producción
npm run preview # Previsualiza la build de producción
```

> El despliegue del frontend se realizará en **Vercel** (plan gratuito).

## API y despliegue (Vercel + Render)

El cliente habla con la API a través de `src/api/apiUrl.js`, que antepone la
variable de entorno `VITE_APP_API` a cada ruta `/api/...`:

- **Desarrollo y tests:** sin `VITE_APP_API` las rutas quedan relativas y las
  sirve el proxy de Vite hacia `127.0.0.1:3000` (`vite.config.js`).
- **Producción:** define `VITE_APP_API=https://apaniao.onrender.com` en
  *Vercel → Settings → Environment Variables*. Vite la incrusta en el build, así
  que un cambio de valor exige volver a desplegar.
- `client/.env.example` documenta la variable; `.env` no se versiona.
- El valor es público: cualquiera puede leerlo en el bundle. Los secretos
  reales van solo en el backend.

El backend debe permitir ese origen con CORS y credenciales y emitir las
cookies de sesión con `SameSite=None; Secure`; sin eso el navegador no envía la
sesión entre `vercel.app` y `onrender.com`.

## PWA y lista de la compra sin conexión (#183)

La build de producción incluye `manifest.webmanifest`, iconos de fiambrera y un
Service Worker registrado en HTTPS o localhost. Este guarda únicamente la
carcasa HTML y recursos estáticos públicos (`/assets/`, iconos y manifest).
**Nunca guarda respuestas de `/api`, cookies ni tokens en Cache Storage.**
Tras una carga online correcta, el navegador conserva en `localStorage` la
última lista de la cuenta activa y una identidad mínima (id y nombre).

Si la API no responde por falta de red, la cuenta que no haya pulsado «Salir»
puede consultar su copia con un aviso de posible desactualización. La pantalla
es de **solo lectura**: no se añaden, marcan ni borran productos offline ni se
sincronizan operaciones pendientes. Una respuesta HTTP `401`, `403` o `500`
no se sustituye por la copia. Sin lista guardada aparece un aviso, no una
lista inventada. Al cerrar sesión o cambiar de cuenta se borra la copia de la
cuenta anterior. Si «Salir» se pulsa sin red, una marca local evita restaurar
la cookie antigua; el cliente vuelve a solicitar el logout en el próximo
arranque con conexión.

El almacenamiento local **no cifra** la lista ni sustituye la autenticación
del servidor o el bloqueo del dispositivo: alguien con acceso a un móvil
desbloqueado puede inspeccionar sus datos. El navegador puede borrar esa
copia por falta de espacio o configuración de privacidad. Una cookie
`httpOnly` no puede revocarse en el servidor mientras el dispositivo siga
sin conexión; la marca de logout impide restaurarla desde esta app mientras
permanezca el almacenamiento local. Verificar instalación real en el dominio
HTTPS desplegado forma parte de las tareas de despliegue.
