# WASD Store

WASD is a gaming marketplace with an Angular frontend, ASP.NET API, PostgreSQL persistence, role-based workflows, and a blue-black Faulty Terminal visual system.

## Run with Docker

Requirements:

- Docker Desktop with Compose v2.

Start the full stack:

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:4200
- API/Swagger: http://localhost:5000/swagger

The default Compose setup uses PostgreSQL and persists data in the `wasd-postgres-data` Docker volume. The API creates the database schema and application roles on startup.

To include the optional database viewer:

```bash
docker compose --profile tools up --build
```

Then open http://localhost:8080 and connect to the `postgres` service with:

```text
System: PostgreSQL
Server: postgres
Username: postgres
Password: postgres
Database: wasd_db
```

## Run without Docker

Frontend:

```bash
cd frontend/WASD.Web
npm ci
npm start
```

API:

```bash
dotnet run --project backend/WASD.API/WASD.API.csproj
```

The local development frontend uses `http://localhost:5000/api`. The API defaults to its in-memory database for local development unless a PostgreSQL connection string and `UseInMemoryDatabase=false` are supplied.

## Configuration

Set a stronger JWT secret before sharing or deploying outside local development:

```bash
WASD_JWT_SECRET="replace-with-a-long-random-secret" docker compose up --build
```

Do not commit real passwords, JWT secrets, production connection strings, or generated build output.

## Project structure

```text
frontend/WASD.Web   Angular application and public landing page
backend/WASD.API    ASP.NET API, authentication, roles, and data access
docker-compose.yml  Frontend, API, PostgreSQL, and optional Adminer services
```
