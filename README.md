# Library Management REST API

An Express.js API for managing a library catalog, readers, rental records, and staff accounts. It uses TypeScript in strict mode, PostgreSQL, Knex.js, and Zod. Staff sign in with an Argon2id-verified password and receive a short-lived JWT in an HttpOnly cookie.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/index.ts`, `src/app.ts` | Start the server and register Express routes |
| `src/routes/`, `src/controllers/` | Attach middleware and handle HTTP requests and responses |
| `src/services/`, `src/types/` | Query PostgreSQL and describe stored records |
| `src/validators/`, `src/middleware/` | Validate inputs, enforce access rules, and handle errors |
| `src/config/` | Configure PostgreSQL, JWTs, and cookies |
| `src/database/` | Migrations, optional demo seeds, and initial admin command |
| `knexfile.ts`, `docker-compose.yml` | Configure the Knex CLI and local PostgreSQL |
| `test/`, `postman/` | Integration tests and API requests |

## Run locally

1. Install Node.js 24 or newer, npm, and Docker with Compose. Start Docker.
2. Run `npm ci` in the project directory.
3. Copy `.env.example` to `.env`. Use `cp .env.example .env` on macOS or Linux, or `Copy-Item .env.example .env` in PowerShell.
4. Set your own `POSTGRES_PASSWORD` and `JWT_SECRET`. Generate a random JWT secret with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.
5. Run the commands below. Run the migration after PostgreSQL finishes starting. For an existing database, point the app at the existing database settings and skip starting another database on the same port.

```sh
docker compose up -d db
docker compose exec db pg_isready
npm run migrate
```

On a fresh database, fill the five `BOOTSTRAP_ADMIN_*` values in your local `.env`, then run `npm run bootstrap:admin`. The command creates one administrator only if none exists. It leaves existing accounts and passwords alone. Remove the bootstrap values from your environment after use.

Run `npm run dev` to serve the API at `http://localhost:3000` with file watching. For a compiled run, use `npm run build` followed by `npm start`. The root route returns a welcome message.

Use `npm run migrate:status` to inspect migration state. For a disposable development database, `npm run seed` loads sample catalog, reader, staff, and rental data. Set `SEED_STAFF_PASSWORD` to a local password of at least 16 characters first. The demo dataset includes an administrator at `bilal@example.com` and uses the same demo password for seed staff accounts. Choose either the demo setup or the bootstrap flow on a fresh database. Use the bootstrap flow with real data.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Use `development` locally. `production` enables Secure cookies and requires a JWT secret of at least 32 characters. |
| `DB_HOST`, `DB_PORT` | PostgreSQL address. The example uses `127.0.0.1:5432`. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Credentials and database name shared by the app and local Docker setup. |
| `JWT_SECRET` | Required signing secret. The server exits if it is missing. |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated allowed browser origins, including scheme and port where applicable. Omit paths and trailing slashes. |
| `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_USERNAME`, `BOOTSTRAP_ADMIN_PHONE`, `BOOTSTRAP_ADMIN_PASSWORD` | One-time inputs for the initial admin CLI. Passwords must be 12–128 characters. |
| `SEED_STAFF_PASSWORD` | Password for optional demo accounts. The staff seeder is disabled in production. |

## Endpoints and permissions

| Method and path | Access | Success |
| --- | --- | --- |
| `GET /` | Public | `200` |
| `POST /api/auth/login` | Public with CSRF protection | `200`, sets the cookie |
| `POST /api/auth/register` | Admin | `201`, creates an assistant |
| `GET /api/auth/me` | Any authenticated staff member | `200` |
| `POST /api/auth/logout` | Public with CSRF protection | `200`, clears the cookie |

Library CRUD uses `/api/authors`, `/api/categories`, `/api/books`, `/api/readers`, and `/api/rental-records`. Staff management uses `/api/staff`.

| Method relative to the base path | Library access | Staff access | Success |
| --- | --- | --- | --- |
| `GET /?page=1&limit=10` | Admin, librarian, assistant | Admin | `200` |
| `GET /:id` | Admin, librarian, assistant | Admin | `200` |
| `POST /` | Admin, librarian | Admin | `201` |
| `PUT /:id` | Admin, librarian | Admin | `200` |
| `DELETE /:id` | Admin | Admin | `204` |

Staff creation accepts an optional `role` of `admin`, `librarian`, or `assistant`. It defaults to `assistant`. Staff updates accept only the fields being changed, including an optional new password or role. The last admin cannot be removed or demoted. A transaction serializes admin changes so two simultaneous requests cannot leave the system without an admin.

Library updates use the same body shape as creation. Book prices must be positive with at most two decimal places. A rental takes the IDs of an existing book, reader, and staff member, plus a rental date and a return date on or after it. The recorded staff member is selected by the caller and can differ from the authenticated account.

## Request and response examples

For login, send this shape to `POST /api/auth/login` and substitute your local credentials.

```json
{
  "email": "admin@example.test",
  "password": "<your-local-admin-password>"
}
```

Use the login cookie to submit a new author to `POST /api/authors`.

```json
{
  "name": "Ursula K. Le Guin",
  "nationality": "American"
}
```

An empty page from `GET /api/authors?page=1&limit=10` looks like this. Lists default to 10 items, accept a maximum limit of 100, and are ordered by ID.

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "totalPages": 0
}
```

Validation errors return `400`. Missing, invalid, and expired credentials return `401`. A disallowed role or failed CSRF check returns `403`. A missing record returns `404`. Duplicate staff email or username, a blocked foreign-key operation, and attempts to remove the last admin return `409`. Unexpected failures return a generic `500`.

## Authentication, cookies, and CSRF

Log in with your email and password. The API sets an `access_token` cookie for 15 minutes with `HttpOnly`, `SameSite=Lax`, and `Path=/`. Production cookies also have `Secure`. On each protected request the API verifies the HS256 signature and expiration and looks up the account and role in PostgreSQL. Deleted accounts lose access immediately. Role changes take effect on the next protected request.

Send `X-CSRF-Protection: 1` on every `POST`, `PUT`, `PATCH`, and `DELETE` request, including login and logout. Browsers cannot add this header to a cross-site form submission. Cross-origin browser scripts would need a successful CORS preflight, and the API offers no cross-origin CORS permissions. When an Origin header is present, it must exactly match `CSRF_TRUSTED_ORIGINS`. If Origin is absent and Referer is present, its origin is checked. Requests without either browser header still require the custom header, which supports Postman and other command-line clients. Serve the browser client and API from the same origin or proxy the API under the client's origin.

Logout expires the cookie in the client. A copied JWT remains usable until expiry if its staff account still exists. Changing a password also leaves previously issued JWTs valid until expiry. The API does not implement server-side token revocation.

## Postman

1. Import the [Library Management API collection](postman/Library%20Management%20API.postman_collection.json).
2. Keep `baseUrl` consistent and set `loginEmail`, `loginPassword`, and `newStaffPassword` as local values. Keep passwords out of shared collections and exported files.
3. Send **Log in** and let Postman's cookie jar send `access_token` on later requests. The collection already includes the required CSRF header. Leave Origin and Referer unset in Postman, or use a configured trusted origin.
4. For a fresh database, create an author, category, reader, staff member, and book before creating a rental. Successful create requests fill the matching ID variables automatically. You can also enter IDs from existing records manually. Run individual requests against practice data and delete rentals before the records they reference.

## Automated verification

Run `npm run typecheck`, `npm run build`, and `npm test`. The test command uses Node's built-in test runner and starts its own disposable PostgreSQL 17 container on a random loopback port. Docker must be running. The suite applies migrations to that container, exercises the HTTP API, and stops the container afterward. It uses temporary credentials and does not use the development database.

## Production considerations

Use HTTPS and a long random JWT secret kept in your deployment's secret store. Configure the actual browser origin in `CSRF_TRUSTED_ORIGINS` and use same-origin hosting. Use dedicated PostgreSQL credentials and keep demo seeds out of production. Add login throttling and operational logging in the deployment if you expose the API publicly. If you need immediate invalidation of copied tokens, add server-side revocation.

## Submission checklist

This checklist maps to the requirements supplied in the project brief.

| Requirement | Priority | Status and location | Verification |
| --- | --- | --- | --- |
| Library CRUD, pagination, validation, and relationships | Mandatory | Complete in the five library routers and services | HTTP integration tests |
| JWT login, current staff, logout, and admin-only registration | Mandatory | Complete in `/api/auth` and the auth middleware | HTTP integration tests |
| Secure staff CRUD and last-admin protection | Mandatory | Complete in `/api/staff` and the Staff service | HTTP integration tests, including concurrent demotions |
| Initial admin provisioning | Mandatory | Complete via `npm run bootstrap:admin` | Integration test runs the CLI twice |
| CSRF and role enforcement | Mandatory | Complete in application and route middleware | HTTP integration tests |
| Environment example, README, and Postman collection | Mandatory | Included in the repository | Command and collection checks |
| Updated ERD if the schema changes | Conditional | No schema changes were needed | Existing migrations used in tests |
| Server-side token revocation and deployment login throttling | Optional | Documented deployment improvements | Outside the current implementation |
