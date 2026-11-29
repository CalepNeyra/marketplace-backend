# Volt Andino · API

Backend del Laboratorio N.º 15 de Desarrollo de Aplicaciones Web Avanzado. Usa Node.js 22, Express, Sequelize y MySQL 8.

## Inicio local

1. Ejecuta `npm ci` y copia `.env.example` a `.env`.
2. Configura `DATABASE_URL` con la variable `MYSQL_PUBLIC_URL` del servicio MySQL propio en Railway. Configura un `JWT_SECRET` aleatorio de al menos 32 bytes, `PORT=3001` y `CORS_ORIGINS=http://localhost:3000`.
3. La conexión exige TLS. El modo predeterminado `verify-identity` valida la cadena y el nombre del servidor. Para la CA privada de un único servicio Railway cuyo certificado no incluya el dominio público del proxy, obtén la CA desde su contenedor con una sesión SSH autenticada, configura `DB_SSL_CA_FILE` y usa `DB_SSL_MODE=verify-ca`. En ese modo se exige una cadena válida contra esa CA exclusiva.
4. Ejecuta `npm run migrate`. Crea `roles`, `users`, `categories` y `products` en una base vacía. También actualiza el esquema original de productos preservando los registros.
5. En Windows, ejecuta `powershell -ExecutionPolicy Bypass -File scripts/demo.ps1`. El script genera dos contraseñas aleatorias y las guarda en `.env.demo.clixml`, cifradas por DPAPI para tu cuenta de Windows. El seed guarda los hashes bcrypt en MySQL y carga cuatro categorías y cuatro productos. Puedes repetir el seed con la misma configuración. En otro sistema, suministra `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_CUSTOMER_EMAIL` y `SEED_CUSTOMER_PASSWORD` en el entorno de `npm run seed`.
6. Ejecuta `npm start` y abre `http://localhost:3001/api/health`.

El comando `powershell -ExecutionPolicy Bypass -File scripts/demo.ps1 -Action CopyPassword -Role ADMIN` copia la contraseña al portapapeles. Usa `CUSTOMER` para la segunda cuenta. `-Action Emails` muestra los correos.

## API y pruebas

- `POST /api/auth/register` registra un CUSTOMER. `POST /api/auth/login` emite un JWT. `GET /api/auth/me` verifica el JWT y consulta el rol actual.
- `GET /api/products`, `GET /api/products/:id` y `GET /api/categories` consultan el catálogo. `categoryId` filtra los productos. Los cambios en productos y categorías requieren ADMIN.
- `npm test` ejecuta las pruebas unitarias y `npm run verify` verifica la sintaxis.

## Render

Importa `marketplace-backend` como Blueprint con `render.yaml`, o selecciona Node 22, build `npm ci && npm run verify`, start `npm start` y health check `/api/health`. Render asigna `PORT` y el Blueprint genera el JWT de producción. Configura `DATABASE_URL` en el entorno de Render. El Blueprint está configurado para el MySQL de Railway con CA privada. Proporciona el certificado público completo en `DB_SSL_CA_PEM`. Ejecuta migración y seed desde el entorno local autorizado antes del primer despliegue. Configura `CORS_ORIGINS` con el origen HTTPS exacto asignado al frontend en Vercel y vuelve a desplegar si cambia.

## Créditos

Código de partida de DigitalHub y contribuciones de Yefry Calderon, indicado en el paquete original. Se conserva el remoto `upstream`. Las contribuciones de este laboratorio incluyen migración desde una base vacía, TLS con CA verificada, catálogo y cuentas de demostración de Volt Andino, pruebas y preparación para Render. [Repositorio de referencia](https://github.com/Adam07-9-24/DigitalHub-Backend).
