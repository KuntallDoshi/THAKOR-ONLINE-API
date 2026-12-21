# Thakor Online API

Express + SQL Server REST API for the bilingual Thakor Online mobile app.

## Structure

- `src/config`: validated environment and pooled SQL connection
- `src/controllers`: HTTP request/response handling
- `src/services`: authentication, profile, directory, and statistics business logic
- `src/data`: bilingual legal-document content
- `src/routes`: versioned route definitions
- `src/middleware`: JWT authentication, image upload, errors, and security
- `src/database`: idempotent SQL Server schema and migration runner
- `test`: Node unit tests

All user-entered text is stored in SQL Server `NVARCHAR` columns so Gujarati and English text are preserved correctly. Passwords are hashed with bcrypt and SQL values use parameterized queries.

## Setup

1. Copy `.env.example` to `.env` and enter the SQL Server/JWT values.
2. Install packages with `npm install`.
3. Apply the schema with `npm run migrate`.
4. Start development mode with `npm run dev` or production mode with `npm start`.

Uploaded profile photos are stored under `uploads/`. Configure persistent storage before production deployment. Use HTTPS and replace the development JWT secret and wildcard CORS policy in production.

## Plesk Windows / IISNode

The included `web.config` maps all dynamic requests to `server.js`, preserves Express responses, allows profile-image uploads, and enables IISNode forwarding of the real client IP. The API has an IISNode-safe rate-limit key generator because named-pipe requests may not provide `request.ip`. In Plesk, set the application root to this project folder, the startup file to `server.js`, the application mode to `Production`, and then run **NPM Install** followed by **Restart App**. IISNode supplies a named-pipe value in `PORT`; the API configuration supports both that value and a numeric local-development port.

The SQL driver is pinned to `mssql` 10.x so it works with the Node.js 18/20 runtimes commonly available on Plesk Windows. If the server is upgraded to Node.js 22 or later, the driver can be upgraded after testing.

## API

- `GET /api/health`
- `GET /api/health/database` (checks SQL Server connectivity)
- `GET /privacy-policy?lang=en|gu` (public responsive HTML page)
- `GET /terms-and-conditions?lang=en|gu` (public responsive HTML page)
- `GET /api/legal/privacy-policy?lang=en|gu` (public JSON)
- `GET /api/legal/terms-and-conditions?lang=en|gu` (public JSON)
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/profiles/stats`
- `GET /api/profiles/directory?search=&village=&taluka=&district=&pincode=&designation=`
- `GET /api/profiles/me`
- `PUT /api/profiles/me` as `multipart/form-data` (`photo` is optional)
- `GET /api/profiles/:id`

Legal pages, health, signup, and login are public. Profile and directory routes require `Authorization: Bearer <token>`.
