# Login Angular + PHP

Aplicación de registro e inicio de sesión con Angular standalone y API PHP/MySQL.
El nombre mostrado se guarda en `localStorage` como `username`; no se almacenan
contraseñas ni tokens allí. La autorización siempre depende de la sesión PHP
HttpOnly validada por el servidor.

## Requisitos

- PHP 8.1 o superior con extensiones `mysqli` y `session`.
- MySQL 8 o compatible.
- Node.js 20.19+ y npm.

## Preparar la base de datos

Ejecuta `backend/database/schema.sql` en MySQL. Crea o actualiza la base
`gestion_usuarios` y la tabla `registro`; el script amplía `contrasenia` a 255
caracteres para almacenar hashes completos. Añade unicidad al correo cuando no
hay duplicados; si ya existen, muestra un aviso, mantiene la verificación de
duplicados en PHP y permite corregirlos antes de crear el índice. Las
contraseñas que ya se truncaron en una columna antigua de 30 caracteres no se
pueden recuperar; esas cuentas necesitan restablecer su contraseña.

Configura estas variables de entorno para PHP; en XAMPP pueden definirse en la
configuración de Apache o en el entorno desde el que se inicia PHP:

| Variable | Predeterminado de desarrollo | Descripción |
| --- | --- | --- |
| `DB_HOST` | `127.0.0.1` | Servidor MySQL |
| `DB_PORT` | `3306` | Puerto MySQL |
| `DB_NAME` | `gestion_usuarios` | Base de datos |
| `DB_USER` | `root` | Usuario MySQL |
| `DB_PASSWORD` | vacío | Contraseña MySQL |
| `COOKIE_SECURE` | automático por HTTPS | Usa `1` si TLS termina en un proxy inverso |

En producción configura credenciales dedicadas y no uses la cuenta `root`.
Si un proxy inverso termina TLS antes de PHP, configura `COOKIE_SECURE=1` en el
entorno de PHP para mantener el flag `Secure` de la cookie.

## Iniciar en desarrollo

Desde la raíz del proyecto, abre dos terminales:

```powershell
php -S localhost:8000 -t backend
```

```powershell
cd frontend
npm install
npm start
```

Abre `http://localhost:4200`. El proxy de Angular en `frontend/proxy.conf.json`
envía `/api` al servidor PHP. Para cambiar el destino de PHP, edita allí el
`target`. En producción publica el frontend y enruta `/api` al mismo origen para
evitar habilitar CORS.

El flag `Secure` de la cookie se activa automáticamente con HTTPS y queda
desactivado solo para desarrollo HTTP local. En producción sirve todo el sitio
por HTTPS.

## Endpoints

- `GET /api/csrf.php`: obtiene un token CSRF de la sesión.
- `POST /api/register.php`: registra una cuenta (`201`, validación `400`).
- `POST /api/login.php`: valida credenciales y regenera el ID de sesión
  (`200`, credenciales inválidas `401`, CSRF `403`).
- `GET /api/session.php`: valida la sesión vigente (`200` o `401`).
- `POST /api/logout.php`: destruye la sesión y vence la cookie (`200`).

La cookie `tarea_session` es HttpOnly, SameSite=Lax y Secure bajo HTTPS. Angular
envía cookies mediante `withCredentials`, obtiene el token CSRF por separado y
lo envía en `X-CSRF-Token` para las operaciones que modifican estado. Las
solicitudes GET de sesión/CSRF se reintentan una vez ante errores transitorios;
los formularios muestran los errores para que la persona pueda reintentar sin
repetir mutaciones automáticamente.

## Compilar Angular

```powershell
cd frontend
npm install
npm run build
```
