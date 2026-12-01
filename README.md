# API de Servicios y Reservas

API REST con Node.js (ESM), Express y MongoDB (Mongoose) para un consultorio odontológico. Ofrece un CRUD completo sobre dos recursos: `services` (los servicios que ofrece el consultorio) y `bookings` (las reservas de turnos). Los datos se guardan en MongoDB, en la base `clinica_odontologica`, en las colecciones `services` y `bookings`.

Además de la API, incluye dos páginas HTML hechas con Handlebars (`/services` y `/bookings`). La de servicios muestra la lista dos veces: una armada por el servidor con Handlebars (HTTP) y otra que se actualiza en vivo con Socket.IO.

## Instalación

```bash
npm install
```

Crear un archivo `.env` en la raíz del proyecto con las variables de la sección siguiente.

## Ejecución

```bash
npm start
```

Ejecuta `node src/server.js`. Para desarrollo, `npm run dev` ejecuta `node --watch src/server.js`, que reinicia el servidor al guardar cambios. Al arrancar se conecta a MongoDB (imprime `Conexion a MongoDB exitosa` o el error de conexión) y luego imprime el puerto en el que escucha (por defecto `http://localhost:8080`). Cada petición que llega se registra en consola con su método y su URL.

Una vez levantado:

- API: `http://localhost:8080/api/services` y `http://localhost:8080/api/bookings`.
- Páginas: `http://localhost:8080/services` y `http://localhost:8080/bookings`.

## Variables de entorno

| Variable            | Descripción                                                              | Ejemplo                                  |
|---------------------|--------------------------------------------------------------------------|------------------------------------------|
| `PORT`              | Puerto de la aplicación. Si no está definida, usa 8080                   | `8080`                                   |
| `Mongodb_conection` | URI de conexión a MongoDB (se escribe así, con ese nombre exacto)        | `mongodb+srv://usuario:clave@cluster`    |
| `NODE_ENV`          | Entorno de ejecución (definida en `.env`, aún no usada)                  | `development`                            |

La URI no necesita incluir el nombre de la base: la aplicación se conecta siempre a la base `clinica_odontologica`, que se define con la opción `dbName` en `src/config/database.config.js` y tiene prioridad sobre cualquier nombre que traiga la URI. Si se cambia ese nombre, la aplicación pasa a trabajar con una base nueva y vacía (MongoDB la crea al guardar el primer documento); los datos de la base anterior no se mueven. El archivo `.env` está en `.gitignore` y no se sube al repositorio. Como contiene la contraseña de la base, no hay que subirlo ni compartirlo.

## Estructura

El proyecto está organizado en capas. Cada capa solo conoce a la que tiene debajo:

```
router → validación (zod) → controller → service → repository → dao → modelo (Mongoose) → MongoDB
```

```
src/
  server.js                       # Punto de entrada: conecta a MongoDB, levanta el servidor HTTP y Socket.IO
  app.js                          # Crea la app de Express, monta archivos estáticos, Handlebars y rutas
  config/
    config.js                     # Carga .env y expone el puerto y la URI de MongoDB
    database.config.js            # Conexión a MongoDB y nombre de la base (connectDB)
    handlebars.js                 # Configura el motor de plantillas Handlebars
  routes/
    services.router.js            # Rutas de /api/services
    bookings.router.js            # Rutas de /api/bookings
    view.router.js                # Rutas de las páginas (/services y /bookings)
  controllers/
    services.controller.js        # Recibe la petición y arma la respuesta HTTP
    bookings.controller.js
    view.controller.js            # Obtiene los datos y renderiza las páginas
  views/
    layouts/main.handlebars       # Layout común: barra superior con navegación
    services.handlebars           # Página de servicios: lista por HTTP (Handlebars) y lista en vivo (Socket.IO)
    bookings.handlebars           # Página de reservas
  public/
    css/styles.css                # Estilos de las páginas (se sirven desde la raíz: /css/styles.css)
  services/
    services.service.js           # Lógica de negocio: validaciones y errores
    bookings.service.js
  repositories/
    services.repository.js        # Intermediario entre el service y el dao
    bookings.repository.js
  daos/
    service.daos.js               # Consultas a la colección services
    booking.daos.js               # Consultas a la colección bookings
    models/
      service.models.js           # Esquema de Mongoose de los servicios
      booking.model.js            # Esquema de Mongoose de las reservas
  middlewares/
    routingDetector.js            # Registra método y URL de cada petición
    validate.middleware.js        # validateBody(schema): valida req.body con zod y responde 400 si falla
  validation/
    service.validation.js         # Schemas de zod de los servicios (alta y modificación)
    booking.validation.js         # Schemas de zod de las reservas (alta y modificación)
  utils/
    HttpError.js                  # Error con código de estado HTTP
    handleError.js                # Convierte un error en la respuesta JSON
  data/                           # Archivos JSON de la versión anterior (ya no se usan)
.env
.gitignore
package.json
```

- **Routers:** asocian cada método y ruta con un controller. En `POST` y `PUT` pasan antes por `validateBody`, que valida el body con el schema de zod.
- **Validación (zod):** comprueba que los campos obligatorios estén, que tengan el tipo y el formato correcto, y deja el body limpio (sin espacios sobrantes y sin campos desconocidos). Si algo falla, responde `400` sin llegar al controller. En `PUT` se usa el mismo schema con todos los campos opcionales (`.partial()`).
- **Controllers:** extraen los datos de la petición (`params` y `body`), llaman al service y devuelven la respuesta.
- **Services:** aplican las reglas de negocio y lanzan un `HttpError` con el código correspondiente (400 o 404) cuando algo falla. El service de reservas comprueba que los servicios reservados existan; el de servicios valida `page` y `limit` de la paginación. El formato de los datos de entrada ya lo validó zod.
- **Repositories:** hoy solo delegan en el DAO. Son el punto donde se cambiaría el origen de los datos.
- **DAOs:** ejecutan las consultas con los modelos de Mongoose (`find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete`). El DAO de reservas aplica `populate` en todas sus consultas para traer los datos de cada servicio.
- **Modelos:** definen los campos, sus tipos y las validaciones, con mensajes de error en español.
- **Vistas:** `view.router.js` y `view.controller.js` usan los mismos services que la API, pero responden HTML en vez de JSON.

## Páginas (Handlebars)

| Ruta        | Descripción                                                                                      |
|-------------|--------------------------------------------------------------------------------------------------|
| `/services` | Servicios en tarjetas (nombre, descripción, precio y duración), en dos listas: HTTP y en vivo.    |
| `/bookings` | Lista de reservas en tarjetas (cliente, email, fecha y hora, estado y servicios reservados).     |

- `/services` tiene dos secciones con el mismo contenido: **HTTP (Handlebars)**, que el servidor arma al pedir la página y solo cambia al recargar, y **En vivo(Socket.IO)**, que empieza vacía y se llena y actualiza por socket sin recargar.
- Si no hay datos, las páginas muestran "No hay servicios disponibles." o "No hay reservas disponibles." en lugar de un error. El `404` de los services solo se usa en la API.
- En `/bookings` los servicios se muestran por nombre y cantidad (por ejemplo `Limpieza dental ×1`), usando los datos que trae `populate`. Si el servicio ya fue eliminado, aparece como "Servicio eliminado".
- Los estilos están en `src/public/css/styles.css`, con los colores definidos como variables en `:root`.

## Tiempo real (Socket.IO)

La sección **En vivo(Socket.IO)** de la página `/services` usa Socket.IO para mostrar los cambios sin recargar. La sección de HTTP (Handlebars) no se actualiza sola. Funcionamiento:

1. Al conectarse, cada cliente recibe la lista actual de servicios.
2. `server.js` escucha los cambios de la colección `services` (`serviceModel.watch()`). Ante cualquier alta, modificación o baja envía la lista completa a todos los clientes.
3. El script de la página reemplaza las tarjetas de la sección en vivo con la lista recibida.

| Evento             | Dirección          | Datos                                    |
|--------------------|--------------------|------------------------------------------|
| `connection`       | cliente → servidor | Se dispara al abrir la página            |
| `services_updated` | servidor → cliente | Lista completa de servicios (objetos)    |

Los cambios se detectan en la base, por lo que también se ven los hechos desde la API (por ejemplo, un `POST /api/services`) o desde Atlas. `watch()` solo funciona sobre un replica set (MongoDB Atlas lo es); con un MongoDB local suelto, el servidor muestra el error del change stream en consola. La página `/bookings` no usa sockets.

## Respuestas

Todas las respuestas son JSON con la forma `{ "status": "success" | "error", ... }`.

- **Éxito:** `status: "success"` y, según el caso, `payload` (los datos) y `message`.
- **Body incompleto o inválido** (`POST` y `PUT`): `400` con `message: "Error de validación"` y una lista `errors` con un elemento por cada campo que falló. `field` usa punto para los campos anidados (por ejemplo `services.0.quantity`):

  ```json
  {
    "status": "error",
    "message": "Error de validación",
    "errors": [
      { "field": "precio", "message": "El precio tiene que ser mayor a 0" },
      { "field": "categoria", "message": "La categoría es obligatoria" }
    ]
  }
  ```

- **Otros datos inválidos:** `400` con `status: "error"` y un `message` (por ejemplo, un servicio inexistente en una reserva, o `page` inválido). Si falla el modelo de Mongoose, los mensajes se devuelven juntos separados por coma.
- **Id mal formado** (por ejemplo `/api/services/abc`): `400` con `"Valor invalido en el campo \"_id\""`.
- **Recurso inexistente** (id con formato válido que no existe, o lista vacía en un `GET` general): `404` con `status: "error"` y un `message`.
- **Error interno** (por ejemplo, una falla de conexión con la base): `500` con el mensaje genérico `"Error interno del servidor"`. El detalle del error queda solo en la consola del servidor.

Un `POST` sin body o con un body vacío responde `400` con un error por cada campo obligatorio. En un `PUT` un body vacío no es error: no cambia nada y devuelve el documento.

Los documentos se devuelven tal como los guarda MongoDB: el identificador es `_id` (un ObjectId en formato texto) y se agregan `createdAt`, `updatedAt` y `__v`.

## Recurso `services`

```json
{
  "_id": "6b09fc9febd47c39fe2a4ff3",
  "name": "Consulta general",
  "precio": 3000,
  "tiempo": 30,
  "descripcion": "Consulta con un profesional odontologo",
  "categoria": "consultas",
  "createdAt": "2026-11-27T21:56:47.174Z",
  "updatedAt": "2026-11-27T21:56:47.174Z",
  "__v": 0
}
```

| Campo         | Tipo   | Reglas                                      |
|---------------|--------|---------------------------------------------|
| `_id`         | ObjectId | Lo genera MongoDB                         |
| `name`        | String | Obligatorio. Se le quitan espacios sobrantes |
| `precio`      | Number | Obligatorio. No puede ser negativo          |
| `tiempo`      | Number | Obligatorio. Mínimo 1                       |
| `descripcion` | String | Obligatorio. Se le quitan espacios sobrantes |
| `categoria`    | String | Obligatorio. Se guarda sin espacios sobrantes y en minúsculas (`"  Ortodoncia "` queda `"ortodoncia"`) |

### Endpoints de servicios

| Método   | Ruta                 | Descripción                  |
|----------|----------------------|------------------------------|
| `GET`    | `/api/services`      | Lista todos los servicios    |
| `GET`    | `/api/services/:sid` | Devuelve un servicio por id  |
| `POST`   | `/api/services`      | Crea un servicio             |
| `PUT`    | `/api/services/:sid` | Actualiza un servicio        |
| `DELETE` | `/api/services/:sid` | Elimina un servicio          |

**`GET /api/services`**

Devuelve los servicios paginados. Parámetros opcionales en la query:

| Parámetro  | Descripción                                                              | Por defecto |
|------------|--------------------------------------------------------------------------|-------------|
| `page`     | Número de página (entero, mínimo 1)                                      | `1`         |
| `limit`    | Servicios por página (entero entre 1 y 100)                              | `10`        |
| `sort`     | `asc` o `desc`: ordena por `precio`. Cualquier otro valor no ordena      | sin orden   |
| `categoria` | Devuelve solo los servicios de esa categoría (no distingue mayúsculas)   | todos       |

Ejemplo: `GET /api/services?categoria=prevencion&sort=desc&limit=5&page=1`

```json
{
  "status": "success",
  "payload": [ { "_id": "...", "name": "Limpieza dental", "categoria": "prevencion" } ],
  "totalDocs": 1,
  "totalPages": 1,
  "page": 1,
  "prevPage": null,
  "nextPage": null,
  "hasPrevPage": false,
  "hasNextPage": false
}
```

- `page` o `limit` inválidos (por ejemplo `page=0` o `limit=500`) responden `400`.
- Si no hay resultados (colección vacía, categoría sin servicios o página fuera de rango), responde `404` (`"Servicios no encontrados"`).

**`GET /api/services/:sid`**

Respuesta `200` con el servicio en `payload`, o `404` (`"No se encuentra el servicio."`) si no existe.

**`POST /api/services`**

```json
{
  "name": "Placa Dental",
  "precio": 15000,
  "tiempo": 200,
  "descripcion": "placa de relajacion para bruxismos",
  "categoria": "tratamientos"
}
```

- `name`, `descripcion` y `categoria` son texto y no pueden estar vacíos ni tener solo espacios. `precio` y `tiempo` son números mayores a 0 (un número entre comillas, como `"5"`, no es válido). Si algo falla, responde `400` con la lista `errors` (por ejemplo `"El precio tiene que ser mayor a 0"`).
- Los campos que no son del servicio se descartan.
- Respuesta `201` con el servicio creado en `payload`.

**`PUT /api/services/:sid`**

Actualiza solo los campos que se envían en el body y valida los valores nuevos con las mismas reglas del `POST`. El `_id` no se puede modificar aunque venga en el body. Respuesta `200` con el servicio actualizado, `400` si algún valor es inválido (lista `errors`), o `404` si no existe.

**`DELETE /api/services/:sid`**

Respuesta `200` con el servicio eliminado en `payload`, o `404` si no existe.

## Recurso `bookings`

```json
{
  "_id": "6b09fcaeebd47c39fe2a4ff8",
  "clientName": "Ana",
  "clientEmail": "ana@test.com",
  "date": "2026-12-01T00:00:00.000Z",
  "time": "10:30",
  "status": "pending",
  "services": [
    {
      "service": {
        "_id": "6b09fc9febd47c39fe2a4ff3",
        "name": "Consulta general",
        "precio": 3000,
        "tiempo": 30,
        "descripcion": "Consulta con un profesional odontologo",
        "categoria": "consultas"
      },
      "quantity": 2
    }
  ],
  "createdAt": "2026-11-27T21:57:02.352Z",
  "updatedAt": "2026-11-27T21:57:02.352Z",
  "__v": 0
}
```

En la base, cada elemento de `services` guarda solo el `_id` del servicio. En todas las respuestas de la API (`GET`, `POST`, `PUT` y `DELETE`) ese id se reemplaza con los datos del servicio mediante `populate` de Mongoose, como se ve arriba. En el body de `POST` y `PUT` se sigue enviando solo el id.

| Campo         | Tipo     | Reglas                                                                             |
|---------------|----------|------------------------------------------------------------------------------------|
| `_id`         | ObjectId | Lo genera MongoDB                                                                  |
| `clientName`  | String   | Obligatorio. Se le quitan espacios sobrantes                                       |
| `clientEmail` | String   | Obligatorio. Tiene que tener formato de email. Se guarda en minúsculas             |
| `date`        | Date     | Obligatorio. Se acepta `"2026-12-01"` o una fecha ISO                              |
| `time`        | String   | Obligatorio. Por ejemplo `"10:30"`                                                 |
| `status`      | String   | Opcional. Solo acepta `"pending"`, `"confirmed"` o `"canceled"`. Si no se envía, vale `"pending"` |
| `services`    | Lista    | Obligatoria, con al menos un elemento. Cada elemento: `service` y `quantity`       |

Cada elemento de `services` tiene:

- `service`: el `_id` de un servicio que exista en la colección `services`. En las respuestas aparece como un objeto con `_id`, `name`, `precio`, `tiempo`, `descripcion` y `categoria`.
- `quantity`: número, mínimo 1.

### Endpoints de reservas

| Método   | Ruta                 | Descripción                  |
|----------|----------------------|------------------------------|
| `GET`    | `/api/bookings`      | Lista todas las reservas     |
| `GET`    | `/api/bookings/:bid` | Devuelve una reserva por id  |
| `POST`   | `/api/bookings`      | Crea una reserva             |
| `PUT`    | `/api/bookings/:bid` | Actualiza una reserva        |
| `DELETE` | `/api/bookings/:bid` | Elimina una reserva          |

**`GET /api/bookings`**

Respuesta `200` con la lista en `payload`. Si no hay ninguna reserva guardada, responde `404` (`"Reservas no encontradas"`).

**`GET /api/bookings/:bid`**

Respuesta `200` con la reserva en `payload`, o `404` (`"Reserva no encontrada"`) si no existe.

**`POST /api/bookings`**

```json
{
  "clientName": "Ana",
  "clientEmail": "ana@test.com",
  "date": "2026-12-01",
  "time": "10:30",
  "services": [
    { "service": "6b09fc9febd47c39fe2a4ff3", "quantity": 2 }
  ]
}
```

- Todos los campos salvo `status` son obligatorios. Si falla alguna regla, responde `400` con la lista `errors`:
  - `clientName`: texto no vacío.
  - `clientEmail`: con formato de email (`"El email no es válido"`).
  - `date`: fecha válida (`"2026-12-01"` o ISO).
  - `time`: formato `HH:MM` entre `00:00` y `23:59` (por ejemplo `"10:30"`).
  - `status`: si se envía, tiene que ser `pending`, `confirmed` o `canceled` (`"El estado debe ser pending, confirmed o canceled"`).
  - `services`: lista con al menos un elemento. Cada elemento necesita `service` (id de 24 caracteres hexadecimales) y `quantity` (número entero, mínimo 1).
- Si el id de un `service` tiene formato válido pero no existe en la colección, responde `400` (`El servicio "..." no existe`). Esta comprobación la hace el service, no zod.
- `status` es opcional y por defecto vale `"pending"`.
- Respuesta `201` con la reserva creada en `payload`.

**`PUT /api/bookings/:bid`**

Actualiza solo los campos que se envían en el body y valida los valores nuevos. Los campos que se envían se validan con las mismas reglas del `POST`; si el body incluye `services`, también se comprueba que los servicios existan. El `_id` no se puede modificar aunque venga en el body. Respuesta `200` con la reserva actualizada, `400` si algún valor es inválido, o `404` si no existe.

**`DELETE /api/bookings/:bid`**

Respuesta `200` con la reserva eliminada en `payload`, o `404` si no existe.

## Limitaciones conocidas

- Las reservas guardan solo el id de cada servicio. Si después se borra un servicio, las reservas que lo referencian quedan apuntando a un servicio inexistente: el `DELETE` de servicios no lo comprueba. En ese caso, `populate` devuelve `"service": null` en las respuestas de la API, y `/bookings` muestra "Servicio eliminado".
- Los estados de una reserva (`pending`, `confirmed`, `canceled`) están definidos en el schema de zod y en el modelo: si se agrega uno nuevo hay que cambiarlo en los dos lugares.
- `GET /api/bookings` devuelve todas las reservas, sin paginación ni filtros. Solo `GET /api/services` pagina y filtra.
- `categoria` es texto libre: no hay una lista cerrada de categorías.
- Un cuerpo con JSON malformado lo rechaza `express.json()` con un `400` en formato HTML, no en el JSON de error de la API.
- Si falla la conexión a MongoDB al arrancar, `connectDB` solo imprime el error y el servidor igual queda escuchando: las peticiones que necesiten la base fallarán.
- Las páginas son solo de lectura: para crear, modificar o borrar hay que usar la API. La ruta `/` no tiene página.
- El socket reenvía la lista completa de servicios en cada cambio, sin paginación. Las páginas `/services` y `/bookings` piden hasta 100 servicios.
- La carpeta `src/data/` conserva los JSON de la versión anterior, que ya no se usan.
