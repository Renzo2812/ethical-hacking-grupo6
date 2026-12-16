# Entorno histórico (Next.js 15.2.2)

Aplicación base del laboratorio académico. Usa Next.js `15.2.2`, última publicación de la rama 15.x anterior a la corrección `15.2.3` de [CVE-2025-29927](https://github.com/vercel/next.js/security/advisories/GHSA-f82v-jwr5-mffw). El diseño, el login, el panel y los comprobantes ficticios coinciden con la referencia corregida en la raíz del repositorio.

Este directorio no incluye procedimientos de explotación. La prueba de concepto corresponde a otro integrante. La referencia parcheada permanece en la raíz con Next.js `15.5.31`.

## Alcance

- Entorno local en `127.0.0.1`.
- Login con cuentas ficticias y panel protegido por middleware y por la página del servidor.
- Pruebas de funcionamiento normal (sesión, roles y cierre), no de la CVE.

## Requisitos

- Node.js 22 o superior.
- npm y un navegador.
- Ejecutar solo en este equipo, sin túneles ni despliegue público.

No ejecutes este entorno y la referencia corregida a la vez en el puerto 3000. Detén uno antes de iniciar el otro.

## Instalación

```sh
cd laboratorio-historico
npm ci
node -e "const fs = require('node:fs'); if (!fs.existsSync('.env.local')) fs.writeFileSync('.env.local', 'SESSION_SECRET=' + require('node:crypto').randomBytes(32).toString('hex') + '\n', { flag: 'wx' })"
npm run dev
```

Abre `http://127.0.0.1:3000`. En PowerShell, usa `npm.cmd` si la política de ejecución bloquea `npm.ps1`.

## Credenciales ficticias

| Rol | Correo | Contraseña | Acceso |
| --- | --- | --- | --- |
| Administrador | `admin@demo.test` | `AdminDemo2026!` | Panel y comprobantes |
| Lector | `lector@demo.test` | `LectorDemo2026!` | Estado de sesión y acceso restringido |

## Verificación del funcionamiento normal

1. En una ventana privada, abre `http://127.0.0.1:3000/dashboard`. Debes llegar a `/login` y ver **Sin sesión**.
2. Un correo de prueba con contraseña incorrecta debe mostrar error y seguir sin sesión.
3. La cuenta administradora debe llegar al panel, ver **Sesión activa** y los seis comprobantes ficticios.
4. **Cerrar sesión** debe volver al inicio. `/dashboard` debe exigir de nuevo el inicio de sesión.
5. La cuenta lectora debe ver **Sesión activa** y **Acceso restringido**. `/dashboard` debe devolver a esa pantalla.

```sh
npm ls next --depth=0
npm test
```

El primer comando debe mostrar `next@15.2.2`. `npm test` comprueba autenticación y autorización de la aplicación, no el aviso de la CVE. npm puede advertir que esta versión de Next.js está deprecada; en este entorno la versión está fijada a propósito.
