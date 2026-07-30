# EduSupport: desarrollo local y despliegue en Render

## 1. Tecnologías detectadas

- **Estructura:** monorepo con la aplicación principal en `edusupport.client/` y
  `EduSupport.Server/`. `BCryptPasswordTest/` y `TestBCrypt/` son prototipos y no
  se despliegan.
- **Frontend:** React 19, React Router 7 y Vite 7. Es una SPA sin SSR.
- **Backend:** C# con ASP.NET Core 8 Web API.
- **ORM:** Entity Framework Core 9.0.7.
- **Base de datos de producción:** PostgreSQL mediante
  `Npgsql.EntityFrameworkCore.PostgreSQL` 9.0.4.
- **Autenticación:** JWT Bearer y BCrypt.
- **Gestores:** npm con `package-lock.json` y NuGet con el archivo `.csproj`.
- **Datos actuales:** `EduSupportNewDb` es un respaldo nativo de SQL Server. No se
  puede restaurar directamente en PostgreSQL; la migración incluida crea el
  esquema nuevo, pero transferir registros existentes requiere una conversión
  puntual (por ejemplo, exportar a CSV desde SQL Server e importar a PostgreSQL).

Comandos reales:

```text
Frontend install: npm ci
Frontend build:   npm run build
Frontend test:    npm test
Backend restore:  dotnet restore EduSupport.Server/EduSupport.Server.csproj
Backend build:    dotnet build EduSupport.Server/EduSupport.Server.csproj -c Release
Backend start:    dotnet EduSupport.Server.dll
Migraciones:      dotnet EduSupport.Server.dll --migrate-only
```

## 2. Arquitectura propuesta en Render

| Componente | Recurso | Configuración |
|---|---|---|
| Frontend | Static Site | `edusupport.client`, build Vite, publicación `dist`, CDN y rewrite SPA |
| Backend | Web Service Docker | Imagen .NET 8, puerto `10000`, health check `/health` |
| Base de datos | Render Postgres | PostgreSQL 18, conexión interna mediante `fromDatabase` |
| Secretos | Environment Variables | JWT generado por Render; ninguna credencial versionada |

La API y PostgreSQL se ubican en `oregon`. Los Static Sites se distribuyen por la
CDN global de Render y no aceptan un campo de región.

## 3. Problemas encontrados y corregidos

1. La API estaba acoplada a SQL Server y la migración contenía tipos
   `nvarchar(max)` y anotaciones de SQL Server incompatibles con PostgreSQL.
2. El modelo tenía `Nombre` y `Apellido`, pero la migración antigua no creaba esas
   columnas.
3. Había una conexión local y una clave JWT escritas en archivos versionados.
4. CORS permitía cualquier origen.
5. El backend no consumía `PORT` ni fijaba `0.0.0.0`.
6. No existía `/health`.
7. El cliente usaba `/api` relativo; eso funciona con el proxy local, pero no
   entre un Static Site y una API pública separados.
8. `vite build` intentaba crear certificados con `dotnet dev-certs`, operación
   innecesaria e incompatible con el build estático de Render.
9. El Dockerfile del backend exponía un puerto fijo y su contexto no correspondía
   al monorepo.
10. No había `.gitignore`, `.env.example`, Blueprint ni documentación raíz.
11. El compose local incluía credenciales y SQL Server; ahora usa PostgreSQL y
    exige secretos desde `.env`.

No se cambió ninguna ruta, pantalla ni regla funcional. Los cambios se limitan a
configuración de producción, transporte y persistencia.

## 4. Archivos modificados

| Ruta | Motivo |
|---|---|
| `render.yaml` | Blueprint completo |
| `.env.example` | Catálogo seguro de variables |
| `.gitignore` | Excluye secretos, builds, IDE y dependencias |
| `.dockerignore` | Reduce y protege el contexto Docker |
| `docker-compose.yml` | Desarrollo local con PostgreSQL sin secretos embebidos |
| `EduSupport.Server/EduSupport.Server.csproj` | Sustituye SQL Server por Npgsql y desacopla la SPA |
| `EduSupport.Server/Program.cs` | PORT, PostgreSQL, migraciones, CORS, proxy, errores y health |
| `EduSupport.Server/appsettings.json` | Solo valores públicos y orígenes locales |
| `EduSupport.Server/Dockerfile` | Build reproducible .NET 8 para Render |
| `EduSupport.Server/Migrations/*` | Migración inicial PostgreSQL completa |
| `edusupport.client/src/services/apiBase.js` | Base pública configurable |
| `edusupport.client/src/services/api.js` | Usa la base configurable |
| `edusupport.client/src/services/auth.js` | Usa la base configurable |
| `edusupport.client/vite.config.js` | Certificado solo durante `vite serve` |
| `edusupport.client/Dockerfile` | Contenedor local simplificado |
| `edusupport.client/nginx.conf` | Fallback SPA y proxy local correcto |

## 5. Archivo `render.yaml`

El Blueprint listo para sincronizar está en `render.yaml`. La configuración
recomendada para producción usa:

- API: `plan: starter`.
- PostgreSQL: `plan: basic-256mb`.
- Frontend: `plan: free`.
- Región de API y DB: `oregon`.
- Despliegue: `autoDeployTrigger: commit`.
- Migración: `dotnet EduSupport.Server.dll --migrate-only`.

### Variante gratuita para evaluación

Render Postgres gratuito expira a los 30 días y no ofrece backups. Además, el
`preDeployCommand` solo funciona en Web Services de pago. Para una prueba gratuita:

1. Cambia el plan de la API de `starter` a `free`.
2. Cambia el plan de la base de `basic-256mb` a `free`.
3. Elimina `preDeployCommand` del servicio API.
4. Cambia `Database__RunMigrationsOnStartup` a `"true"`.

El modo gratuito aplica las migraciones al arrancar una única instancia. Para un
entorno productivo se recomienda conservar los planes del archivo.

## 6. Variables de entorno

| Variable | Servicio | Tipo | Valor / origen | Uso |
|---|---|---|---|---|
| `DATABASE_URL` | API | Secreta | `fromDatabase.connectionString` | Conexión interna PostgreSQL |
| `JwtSettings__Key` | API | Secreta | `generateValue: true` | Firma de JWT |
| `JwtSettings__Issuer` | API | Pública | `EduSupportServer` | Emisor JWT |
| `JwtSettings__Audience` | API | Pública | `edusupport.client` | Audiencia JWT |
| `JwtSettings__DurationInMinutes` | API | Pública | `60` | Duración JWT |
| `Cors__AllowedOrigins__4` | API | Pública | URL HTTPS exacta del frontend | CORS de producción |
| `PORT` | API | Pública | `10000` | Puerto escuchado en `0.0.0.0` |
| `ASPNETCORE_ENVIRONMENT` | API | Pública | `Production` | Pipeline de producción |
| `Database__RunMigrationsOnStartup` | API | Pública | `false` (pago) / `true` (free) | Fallback de migración |
| `VITE_API_URL` | Frontend | Pública | URL HTTPS exacta de la API | API usada por el navegador |
| `NODE_VERSION` | Frontend | Pública | `24.14.1` | Build reproducible de Vite |

`VITE_API_URL` y `Cors__AllowedOrigins__4` tienen `sync: false` porque Render no
permite interpolar en un Blueprint la URL pública de otro servicio. No son
secretos, pero deben configurarse cuando Render asigne las URLs definitivas.

## 7. Pasos para desplegar

### 7.1 Subir a GitHub

Ejecuta desde la carpeta que contiene `render.yaml`:

```powershell
git status
git add .
git commit -m "Prepare EduSupport for Render"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

Si `origin` ya existe, no vuelvas a añadirlo; verifica con `git remote -v`.
Antes del commit, confirma que `.env`, `.vs`, `node_modules`, `bin` y `obj` no se
añaden. Si fueron versionados anteriormente, quítalos solo del índice con
`git rm -r --cached` y vuelve a añadir los archivos válidos. La antigua clave JWT
quedará en el historial Git previo, por lo que no debe reutilizarse en producción.

### 7.2 Crear el Blueprint

1. En Render abre **New > Blueprint**.
2. Conecta GitHub y selecciona el repositorio.
3. Indica `render.yaml` si Render no lo detecta en la raíz.
4. Revisa el plan/coste y aplica el Blueprint.
5. Cuando solicite valores `sync: false`, usa las URLs públicas previstas si ya
   aparecen en la vista previa. Si todavía no existen, usa temporalmente
   `https://example.invalid` en ambas variables, completa el primer despliegue y
   sigue el paso 7.3. Ese dominio está reservado para documentación y evita
   inventar una URL real.

### 7.3 Enlazar las URLs públicas

1. Abre `edusupport-api` y copia su URL, por ejemplo
   `https://<host-asignado-api>.onrender.com`.
2. En `edusupport-web > Environment`, configura `VITE_API_URL` con esa URL, sin
   `/api` y sin slash final.
3. Abre `edusupport-web`, copia su URL pública.
4. En `edusupport-api > Environment`, configura
   `Cors__AllowedOrigins__4` con la URL exacta del frontend.
5. Despliega de nuevo ambos servicios. Vite incorpora su variable durante el
   build, por eso cambiarla exige reconstruir el Static Site.

### 7.4 Verificar PostgreSQL y migraciones

1. Abre `edusupport-db > Info` y confirma estado **Available**, región `oregon` y
   que la conexión externa está bloqueada.
2. En la API, confirma que `DATABASE_URL` aparece como valor enlazado a la base,
   no como texto copiado.
3. En los eventos del deploy de pago debe aparecer el pre-deploy command y la
   migración `InitialPostgres`.
4. No ejecutes `database drop`, `migrations remove` ni un seed repetitivo.
5. Para inspeccionar el esquema, usa el shell de un servicio de pago o habilita
   temporalmente una IP externa concreta y conecta `psql`. Vuelve a bloquearla
   después.

### 7.5 URLs, estado y logs

- Frontend: URL mostrada en `edusupport-web`.
- Backend: URL mostrada en `edusupport-api`.
- Health: `<URL_API>/health`.
- Logs: abre cada servicio y selecciona **Logs**; para fallos de build consulta
  también **Events**. Los logs nunca deben imprimir `DATABASE_URL` ni la clave JWT.

## 8. Pruebas posteriores al despliegue

- [ ] Abrir el frontend por HTTPS y comprobar que no hay errores en consola.
- [ ] Abrir `GET <URL_API>/health`; debe devolver HTTP 200 y `status: "ok"`.
- [ ] Ejecutar `GET <URL_API>/api/subjects` y comprobar HTTP 200.
- [ ] Registrar un usuario con un correo de prueba y contraseña válida.
- [ ] Iniciar sesión con ese usuario y recibir un JWT.
- [ ] Confirmar en PostgreSQL que `Users` contiene el registro.
- [ ] Recargar `/login`, `/register` y una ruta interna; no debe aparecer 404.
- [ ] Desde el dominio del frontend, las peticiones API deben incluir
  `Access-Control-Allow-Origin` con ese dominio exacto.
- [ ] Desde un origen distinto, la petición CORS debe ser rechazada.
- [ ] La base de API incluida en el bundle debe ser la URL de Render, no
  `localhost`. React Router puede incluir internamente la cadena
  `http://localhost` como base de análisis de URLs; no es un endpoint de la app.
- [ ] En la API, `DATABASE_URL`, `PORT` y `JwtSettings__Key` deben figurar como
  configuradas; sus valores secretos no deben mostrarse en logs.

Ejemplos:

```powershell
Invoke-RestMethod https://HOST_API/health
Invoke-RestMethod https://HOST_API/api/subjects
```

```powershell
$body = @{
  nombre = "Prueba"
  apellido = "Render"
  email = "prueba-render@example.com"
  password = "Prueba123"
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Post `
  -Uri https://HOST_API/api/auth/register `
  -ContentType application/json `
  -Body $body
```

## 9. Solución de errores

| Error | Causa probable | Solución |
|---|---|---|
| Build failed (frontend) | Node incompatible, lock desactualizado o variable mal escrita | Render usa `npm ci`; ejecuta lo mismo localmente y conserva `package-lock.json` |
| Build failed (backend) | Restore NuGet o contexto Docker incorrecto | Comprueba `dockerfilePath`, `dockerContext` y `dotnet restore` |
| Cannot find module | Dependencia no está en `package.json`/lock | Ejecuta `npm install <paquete>`, confirma el lock y vuelve a subir |
| Application failed to respond / 502 | Puerto o binding incorrectos | Confirma `PORT=10000`, `/health` y el log `0.0.0.0:10000` |
| PostgreSQL connection error | `DATABASE_URL` no está enlazada o DB no está disponible | Re-sincroniza el Blueprint y verifica `fromDatabase` y región |
| `password authentication failed` | Credencial rotada sin sincronizar | Ejecuta **Sync Blueprint** y redespliega la API |
| SSL/TLS error de PostgreSQL | Se usó URL externa o falta `sslmode=require` fuera de Render | En Render usa la URL interna; fuera de Render usa la URL externa completa |
| CORS blocked | Origen incorrecto, slash final o falta redeploy | Define la URL exacta en `Cors__AllowedOrigins__4`, sin slash final |
| Migraciones pendientes | Falló el pre-deploy o se eligió plan free | Revisa el evento; en free elimina pre-deploy y activa migración al inicio |
| `relation "Users" does not exist` | No se aplicó `InitialPostgres` | Ejecuta el comando `--migrate-only` en un entorno autorizado |
| Variable faltante | API falla rápido con mensaje explícito | Configura `DATABASE_URL` y `JwtSettings__Key` en Environment |
| Ruta del frontend devuelve 404 | Falta rewrite SPA | Sincroniza `routes: /* -> /index.html` desde `render.yaml` |
| Frontend apunta a localhost | `VITE_API_URL` ausente durante el build | Configúrala y ejecuta **Clear build cache & deploy** |
| Backend apunta a DB local | Se configuró manualmente una ConnectionString | Elimina esa variable y conserva `DATABASE_URL` enlazada a Render Postgres |
| Login falla tras deploy | JWT cambió o usuario no migró | Cierra sesión, crea un usuario en PostgreSQL y no cambies la clave JWT |

## Persistencia de archivos

La aplicación actual solo sirve audios estáticos incluidos en el frontend y no
guarda subidas en disco. Si en el futuro se añaden uploads, el filesystem de un
Web Service es efímero. Usa almacenamiento de objetos (S3, Cloudinary, R2 o
equivalente) y guarda solo las URLs en PostgreSQL; no se implementa ahora porque
no es necesario para las funciones existentes.
