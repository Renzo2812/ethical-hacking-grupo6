# Portal de facturación electrónica

Laboratorio local del curso Ethical Hacking de la UPC, Grupo 6. Este portal sirve como **control corregido de CVE-2025-29927** con Next.js `15.5.31`. Permite consultar comprobantes de pago ficticios y observar qué sucede al visitar el panel con una cuenta administradora, con una cuenta lectora o sin sesión.

## Requisitos previos

- Node.js 22 o superior. La verificación se hizo con Node.js 22.22.2 y npm 10.9.7.
- npm para instalar las dependencias y un navegador para abrir el portal.
- Acceso al registro de npm durante la instalación. El portal se ejecuta en `127.0.0.1` y usa datos y estilos locales.

## Instalación y ejecución

Desde la carpeta del proyecto, instala las dependencias y genera una clave local de sesión. El comando de Node crea `.env.local` la primera vez y conserva el archivo si ya existe.

```sh
npm ci
node -e "const fs = require('node:fs'); if (!fs.existsSync('.env.local')) fs.writeFileSync('.env.local', 'SESSION_SECRET=' + require('node:crypto').randomBytes(32).toString('hex') + '\n', { flag: 'wx' })"
npm run dev
```

Abre `http://127.0.0.1:3000` en el navegador. En PowerShell, usa `npm.cmd` en lugar de `npm` si la política de ejecución bloquea `npm.ps1`.

Para probar la compilación optimizada en el mismo equipo, detén el servidor de desarrollo y ejecuta `npm run build` seguido de `npm start`. Ambos modos escuchan en la interfaz de loopback. Mantén la demostración en ese equipo, sin túneles ni despliegues públicos.

## Credenciales ficticias

| Rol | Correo | Contraseña | Acceso |
| --- | --- | --- | --- |
| Administrador | `admin@demo.test` | `AdminDemo2026!` | Panel y comprobantes |
| Lector | `lector@demo.test` | `LectorDemo2026!` | Estado de sesión y mensaje de acceso restringido |

## Verificación manual

1. En una ventana privada, abre `http://127.0.0.1:3000/dashboard`. Debes llegar a `/login` y ver **Sin sesión**.
2. Intenta entrar con un correo de prueba y una contraseña incorrecta. Debes ver un mensaje de error y seguir sin sesión.
3. Ingresa con la cuenta administradora. Debes llegar al panel y ver **Sesión activa**, el rol Administrador y los seis comprobantes ficticios.
4. Haz clic en **Cerrar sesión**. Debes volver a la pantalla de inicio con una confirmación. Vuelve a abrir `/dashboard` y comprueba que te redirige al inicio de sesión.
5. Ingresa con la cuenta lectora. Debes ver **Sesión activa** y **Acceso restringido**. Si visitas `/dashboard`, debes volver a esa pantalla.

## Pruebas automatizadas

```sh
npm ls next --depth=0
npm test
```

El primer comando debe mostrar `next@15.5.31`. `npm test` compila el proyecto y levanta un servidor temporal en `127.0.0.1`, con un puerto libre y una clave de prueba propia. Las pruebas verifican permisos por rol, cierre de sesión, rechazo de sesiones inválidas o vencidas y validación de origen. Ejecuta la suite con el servidor de desarrollo detenido para evitar escrituras simultáneas en `.next`.

## Compartir con el equipo

Sube el código, `package-lock.json` y `.env.example` a un repositorio **privado** de GitHub e invita a los tres compañeros como colaboradores. Cada persona clona el repositorio, ejecuta `npm ci` y genera su propia clave local. `.gitignore` excluye las claves locales, las dependencias instaladas y los archivos generados.

Consulta [LABORATORIO.md](LABORATORIO.md) para comparar con el aviso oficial y repetir el protocolo de verificación del control corregido.
