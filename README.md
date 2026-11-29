# AnCap Inmobiliaria · Front-end en React

Componente front-end del proyecto formativo **AnCap Inmobiliaria** (evidencia GA7-220501096-AA4-EV03).
Aplicación web para comprar y vender inmuebles en el suroccidente colombiano: los compradores
buscan, guardan favoritos y escriben a los vendedores; los vendedores publican y administran sus
inmuebles; el administrador revisa reportes y cuentas.

## Tecnologías

| Herramienta | Uso |
|---|---|
| React 19 | Componentes de la interfaz |
| Vite 8 | Servidor de desarrollo y compilación |
| React Router 7 | Navegación entre pantallas (rutas protegidas por tipo de usuario) |
| Tailwind CSS 3 | Estilos con la paleta de la guía de estilos |
| Oxlint | Revisión del estándar de codificación |
| Git | Control de versiones |

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
npm install        # instala las dependencias
npm run dev        # abre la app en http://localhost:5173
npm run lint       # revisa el estándar de codificación
npm run build      # genera la versión de producción en dist/
npm run preview    # sirve la carpeta dist/ en http://localhost:4173
```

La primera vez se cargan 10 inmuebles de ejemplo. Para probar:

1. Crea una cuenta de **Vendedor** en "Crea una aquí" y publica un inmueble.
2. Cierra sesión y crea una cuenta de **Comprador**: explora, filtra, guarda favoritos,
   abre un inmueble y usa "Enviar mensaje".
3. Panel de administración: enlace "Acceso de administrador", clave de demostración `Admin2026*`.

## Pantallas y rutas (según los prototipos)

| # | Pantalla | Ruta | Acceso |
|---|---|---|---|
| 1 | Iniciar sesión | `/` | Público |
| 2 | Registro | `/registro` | Público |
| 3 | Recuperar contraseña | `/recuperar` | Público |
| 4 | Explorar inmuebles y detalle | `/inicio`, `/inicio?ver=ID` | Con sesión |
| 5 | Favoritos | `/favoritos` | Comprador |
| 6 | Mis publicaciones | `/mis-publicaciones` | Vendedor |
| 7 | Publicar inmueble | `/publicar` | Vendedor |
| 8 | Editar publicación | `/publicar/:id` | Vendedor dueño |
| 9 | Mensajes | `/mensajes` | Con sesión |
| 10 | Notificaciones | `/notificaciones` | Con sesión |
| 11 | Mi perfil | `/perfil` | Con sesión |
| 12 | Panel de administración | `/admin` | Clave de administrador |

## Estructura del proyecto

```
src/
├── main.jsx              Punto de entrada: proveedores y enrutador
├── App.jsx               Mapa de rutas
├── index.css             Tailwind + componentes de la guía de estilos
├── components/           Piezas reutilizables (barra, tarjeta, ventanas, campos)
├── context/              Sesión, avisos y confirmaciones globales
├── hooks/                useAuth, useToast, useConfirm, useForm, useStoreVersion
├── pages/                Una página por pantalla del prototipo
├── services/             Acceso a datos (usuarios, inmuebles, chats, reportes…)
├── data/                 Inmuebles de ejemplo
└── utils/                Formato de dinero y fechas, validaciones, imágenes
public/img/               Logo, portadas y fotos de los inmuebles
```

## Estándar de codificación

- Componentes en `PascalCase` (un componente por archivo); funciones y variables en `camelCase`;
  constantes en `MAYÚSCULAS`.
- Comentarios en español al inicio de cada archivo y en cada bloque importante.
- Formato definido en `.editorconfig` (2 espacios, UTF-8, LF) y revisión con `npm run lint` (0 avisos).
- Las páginas no leen `localStorage` directamente: todo pasa por `src/services`. Así, al conectar la
  API REST del back-end solo se reemplazan los servicios.

## Datos

Esta versión guarda la información en el `localStorage` del navegador (claves `ancap_users`,
`ancap_properties`, `ancap_session`, `ancap_chats`, `ancap_reports`, `ancap_favs_<correo>`).
