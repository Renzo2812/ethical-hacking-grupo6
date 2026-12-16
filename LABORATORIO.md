# Laboratorio local de CVE-2025-29927

El repositorio contiene dos entornos locales, aislados en `127.0.0.1`, con el mismo portal de facturación (login, panel y comprobantes ficticios de solo lectura):

| Entorno | Ubicación | Next.js | Propósito |
| --- | --- | --- | --- |
| Histórico | `laboratorio-historico/` | `15.2.2` | Aplicación base sobre la última 15.x publicada antes de `15.2.3`. |
| Corregido | raíz del repositorio | `15.5.31` | Referencia posterior a la corrección de la rama 15.x. |

Este documento no describe procedimientos de explotación. La prueba de concepto corresponde a otro integrante y debe contrastarse con el [aviso oficial GHSA-f82v-jwr5-mffw](https://github.com/vercel/next.js/security/advisories/GHSA-f82v-jwr5-mffw).

## Escenario del aviso y control del laboratorio

CVE-2025-29927 afecta al procesamiento de peticiones de determinadas versiones de Next.js. Una petición externa podía llevar al framework a omitir la ejecución del middleware. El posible acceso indebido dependía de que ese middleware aplicara una comprobación de autorización y de que el recurso quedara accesible al omitirse dicha comprobación. Una verificación en el propio recurso limita ese impacto porque vuelve a tomar la decisión de acceso. [Aviso oficial GHSA-f82v-jwr5-mffw](https://github.com/vercel/next.js/security/advisories/GHSA-f82v-jwr5-mffw) · [Guía de autenticación de Next.js 15](https://nextjs.org/docs/15/app/guides/authentication)

| Aspecto | Escenario descrito en el aviso | Entorno histórico (`15.2.2`) | Entorno corregido (`15.5.31`) |
| --- | --- | --- | --- |
| Framework | Una versión afectada podía omitir el middleware. | Rama 15.x anterior a `15.2.3`. | Incorpora la corrección de la rama 15.x. |
| Autorización del recurso | Si el middleware era la única barrera, omitirlo podía dejar accesible el recurso protegido. | El middleware y la página del servidor validan la sesión y exigen el rol `admin`. | Igual: middleware y página del servidor. |
| Resultado observable en funcionamiento normal | El impacto depende de las comprobaciones que aplique la aplicación al entregar el recurso. | El administrador recibe el panel. El visitante y el lector llegan a `/login` sin recibir comprobantes. | El mismo comportamiento de aplicación. |

### Versiones que identifica el aviso

| Rama de Next.js | Intervalo afectado | Primera versión corregida en la rama |
| --- | --- | --- |
| 11.x | Desde `11.1.4` dentro de la rama 11.x | El aviso remite a una mitigación temporal para esta rama. |
| 12.x | Desde `12.0.0` hasta antes de `12.3.5` | `12.3.5` |
| 13.x | Desde `13.0.0` hasta antes de `13.5.9` | `13.5.9` |
| 14.x | Desde `14.0.0` hasta antes de `14.2.25` | `14.2.25` |
| 15.x | Desde `15.0.0` hasta antes de `15.2.3` | `15.2.3` |

El aviso de Vercel agrupa el tramo de `11.1.4` hasta antes de `12.3.5`. La tabla lo desglosa por rama para distinguir el parche de 12.x de la mitigación indicada para 11.x. [Aviso oficial de Vercel](https://github.com/vercel/next.js/security/advisories/GHSA-f82v-jwr5-mffw) · [Registro de GitHub Advisory Database](https://github.com/advisories/GHSA-f82v-jwr5-mffw)

## Compatibilidad con versiones históricas

El portal usa App Router, `middleware.ts` en la raíz, `cookies()` y `searchParams` asíncronos, `next.config.ts` y React 19. Eso encaja con la rama **15.x** del periodo de la CVE. No se usa 14.x ni 13.x como entorno de experimentación porque exigiría React 18, APIs síncronas de cookies y una reescritura amplia del código actual.

| Decisión | Motivo |
| --- | --- |
| Histórico en `15.2.2` | Última 15.x publicada antes de la corrección `15.2.3` del aviso. Conserva App Router y las APIs asíncronas ya usadas en el portal. |
| Corregido en `15.5.31` | Línea 15.x posterior al parche, ya verificada en este repositorio. |
| Mismo código de aplicación | Login, dashboard, datos ficticios, middleware y comprobación en la página se copian entre entornos. |
| React `19.0.0` en el histórico | Coincide con el peer `^19.0.0` de Next `15.2.2` y con el periodo del aviso. La referencia corregida usa `19.2.9`. |

### Qué se mantiene igual

- Rutas (`/login`, `/dashboard`, `/api/sesion`, `/api/sesion/salir`).
- Cuentas ficticias, cookie `facturacion_sesion` y comprobantes.
- `middleware.ts` con `matcher` en `/dashboard/:path*`.
- Revalidación de sesión y rol en `app/dashboard/page.tsx` antes de incluir comprobantes.
- Pruebas de `tests/acceso.test.mjs` (funcionamiento normal, no la CVE).
- Escucha exclusiva en `127.0.0.1`.

### Qué cambia entre entornos

| Elemento | `laboratorio-historico/` | Raíz (referencia) |
| --- | --- | --- |
| `next` | `15.2.2` | `15.5.31` |
| `react` / `react-dom` | `19.0.0` | `19.2.9` |
| `typescript` | `5.7.3` | `5.9.3` |
| Tipos de React | `19.0.10` / `19.0.4` | `19.2.14` / `19.2.3` |
| Tailwind / PostCSS | `3.4.17` / `8.5.3` | `3.4.19` / `8.5.35` |
| `next.config.ts` | `poweredByHeader` y `skipMiddlewareUrlNormalize` | Lo anterior y `devIndicators: false` (opción de líneas 15.x posteriores) |
| Origen en `/api/sesion` | `lib/origen.ts` compara `Origin` con `Host` y arma las redirecciones con esa URL. En `15.2.2`, `request.url` puede usar `localhost` aunque el cliente llame a `127.0.0.1`. | Compara `Origin` con `request.url.origin` y redirige con `request.url`. En `15.5.31` ambos coinciden con `127.0.0.1`. |
| `overrides` de PostCSS | No aplica | La raíz fuerza la PostCSS del proyecto para Next |

`cookies()` y `searchParams` como `Promise` ya existen en Next 15.0; el código actual no requiere adaptación de esas APIs para `15.2.2`.

Ir a 14.x (`< 14.2.25`) o 13.x (`< 13.5.9`) colocaría el framework en otro intervalo afectado del aviso, pero rompería el portal: `cookies()` síncrono, `searchParams` síncrono, React 18 y, en la práctica, un `next.config` distinto. Ese salto queda fuera del entorno de experimentación.

## Arquitectura

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `app/login/page.tsx` | Formulario de acceso y estados de sesión. Muestra el acceso restringido para la cuenta lectora. |
| `app/api/sesion/route.ts` | Recibe el formulario, compara las credenciales ficticias y devuelve la cookie de sesión. |
| `app/api/sesion/salir/route.ts` | Expira la cookie y redirige al inicio de sesión. |
| `middleware.ts` | Intercepta `/dashboard` y sus subrutas. Verifica la sesión y exige el rol `admin`. |
| `app/dashboard/page.tsx` | Repite la comprobación en el servidor antes de incluir los comprobantes en la respuesta. |
| `lib/session.ts` | Firma y verifica el token, define la cookie y centraliza la regla de acceso al panel. |
| `laboratorio-historico/lib/origen.ts` | Solo en el entorno histórico: alinea origen y redirecciones con `127.0.0.1` cuando Next `15.2.2` expone `localhost` en `request.url`. |
| `lib/comprobantes.ts` | Contiene el conjunto ficticio de comprobantes, con importes en céntimos de sol. |
| `components/portal.tsx` y `app/globals.css` | Componentes comunes y estilos de la interfaz. |
| `tests/acceso.test.mjs` | Pruebas HTTP de autenticación y autorización con `node:test`. |

## Flujo de sesión y autorización

1. La raíz redirige a `/login`. El formulario envía correo y contraseña por `POST` a `/api/sesion`. El servidor exige el mismo origen para los `POST` de inicio y cierre de sesión.
2. Si las credenciales coinciden, el servidor firma un JWT con HS256. El token identifica el correo y el rol de la cuenta, y expira en una hora. La cookie `facturacion_sesion` tiene `HttpOnly`, `SameSite=Lax` y `Path=/`. La demostración usa HTTP en loopback.
3. Cuando llega una petición a `/dashboard`, el middleware verifica la firma, el emisor y el vencimiento. Con el rol `admin` permite continuar. Si falta una sesión válida o el rol es `lector`, redirige a `/login`. La pantalla distingue estos casos y muestra si hay una sesión activa.
4. Antes de renderizar el panel, la página del servidor vuelve a comprobar la sesión y el rol. Los datos se incluyen únicamente después de superar ese control. La página es dinámica y la respuesta del panel impide el almacenamiento en caché compartida.
5. **Cerrar sesión** envía un `POST` a `/api/sesion/salir`, que expira la cookie del navegador y redirige a `/login`. El token firmado conserva su vencimiento original. Como la sesión es autocontenida, el cierre de sesión actúa sobre la cookie local.

La autenticación identifica la cuenta. La autorización decide si esa cuenta puede ver los comprobantes. La cuenta lectora permite observar ambos resultados en la misma demostración. [Guía de autenticación de Next.js 15](https://nextjs.org/docs/15/app/guides/authentication)

## Dependencias del entorno histórico

| Dependencia | Versión | Uso |
| --- | --- | --- |
| `next` | `15.2.2` | App Router, manejadores HTTP y `middleware.ts`. Versión de 15.x anterior a `15.2.3`. |
| `react`, `react-dom` | `19.0.0` | Componentes y renderizado compatibles con Next `15.2.2`. |
| `jose` | `6.3.1` | Firma y validación del JWT. |
| `typescript` | `5.7.3` | Comprobación de tipos durante la compilación. |
| `tailwindcss` | `3.4.17` | Utilidades de estilo. |
| `postcss`, `autoprefixer` | `8.5.3`, `10.4.21` | Procesamiento del CSS durante la compilación. |

`laboratorio-historico/package.json` fija estas versiones y `laboratorio-historico/package-lock.json` registra las resueltas para `npm ci`.

## Dependencias del control corregido

| Dependencia | Versión | Uso |
| --- | --- | --- |
| `next` | `15.5.31` | App Router, manejadores HTTP y `middleware.ts`. Incluye la corrección de la CVE estudiada. |
| `react`, `react-dom` | `19.2.9` | Componentes y renderizado. |
| `jose` | `6.3.1` | Firma y validación del JWT. |
| `typescript` | `5.9.3` | Comprobación de tipos durante la compilación. |
| `tailwindcss` | `3.4.19` | Utilidades de estilo. |
| `postcss`, `autoprefixer` | `8.5.35`, `10.7.1` | Procesamiento del CSS durante la compilación. |
| `@types/node`, `@types/react`, `@types/react-dom` | `22.19.15`, `19.2.14`, `19.2.3` | Tipos de Node.js y React. |

`package.json` fija las dependencias directas y `package-lock.json` registra las versiones resueltas que instala `npm ci`. La sección `overrides` hace que Next.js use la misma versión corregida de PostCSS que usa el proyecto para procesar estilos.

## Protocolo de verificación local

Funcionamiento normal de la aplicación (ambos entornos, de uno en uno):

1. En el entorno histórico, `cd laboratorio-historico`, `npm ci` y `npm ls next --depth=0` deben indicar `next@15.2.2`. En la raíz, `npm ci` y el mismo comando deben indicar `next@15.5.31`.
2. Con el servidor de desarrollo detenido en esa carpeta, ejecuta `npm test`. La suite compila la aplicación y arranca un servidor temporal en `127.0.0.1` con una clave de sesión efímera. Los casos de firma y vencimiento usan sesiones creadas para la prueba.
3. Repite el [flujo manual del README](README.md#verificación-manual-funcionamiento-normal) con `npm run dev`. Comprueba que la URL anunciada es `http://127.0.0.1:3000` y observa los estados sin sesión, lector autenticado y administrador autenticado.
4. Revisa `middleware.ts` y `app/dashboard/page.tsx` en ambos entornos. En ambos archivos, verifica la llamada a `readSession` y la comprobación del rol. En la página, confirma que la redirección ocurre antes de renderizar la tabla.

La prueba de concepto de la CVE no forma parte de esta suite. El integrante responsable debe partir del aviso oficial, no de este repositorio.

| Caso automatizado | Medida verificada | Resultado esperado |
| --- | --- | --- |
| Visita al panel sin cookie | Sesión obligatoria | `307` a `/login`, sin comprobantes en la respuesta. |
| Credenciales incorrectas | Autenticación | `303` al formulario con un mensaje de error y sin emitir cookie. |
| Sesión administradora y cierre | Permiso por rol, atributos de cookie y control de caché | Panel `200` con comprobantes y `Cache-Control` con `no-store`. La cookie incluye `HttpOnly`, `SameSite=Lax`, `Path=/` y `Max-Age=3600`. El cierre envía `Max-Age=0` y el acceso posterior sin cookie se rechaza. |
| Sesión lectora | Autorización independiente del inicio de sesión | Sesión activa y acceso restringido. El panel devuelve `307` y omite los comprobantes. |
| Cookie con formato inválido | Validación de sesión | El portal trata la cookie como sesión ausente. |
| Sesión correctamente firmada y vencida | Vencimiento del token en el servidor | `307` a `/login`, sin comprobantes. |
| Sesión vigente firmada con otra clave | Integridad del token | `307` a `/login`, sin comprobantes. |
| Inicio y cierre de sesión desde otro origen | Validación de origen para operaciones de sesión | Ambos `POST` devuelven `403` sin modificar cookies. La sesión válida existente mantiene el acceso. |

La versión instalada y el aviso sustentan el estado de cada entorno (15.x anterior o posterior a `15.2.3`). Las pruebas HTTP comprueban el comportamiento del portal con ambas capas de aplicación activas. La revisión del código permite identificar el control del servidor por separado.

### Resultados registrados

En Windows, con Node.js 22.22.2 y npm 10.9.7, `npm ls next --depth=0` en la raíz confirmó `next@15.5.31` y `npm test` compiló el proyecto y aprobó los ocho casos. La revisión de `middleware.ts` y `app/dashboard/page.tsx` confirmó que ambos verifican la sesión y que la página realiza esa comprobación antes de procesar los comprobantes para la respuesta. En la verificación inicial, Chrome confirmó que una visita sin sesión lleva al formulario y que el administrador ve los seis comprobantes.
