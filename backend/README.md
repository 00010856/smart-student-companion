# Student Companion Backend

## Prerequisites

Before running the backend locally, make sure you have:

* .NET 10 SDK installed
* Docker installed and running
* Playwright installed (for timetable scraping)

---

## 1. Start PostgreSQL

The backend expects a PostgreSQL database running on port `5432`.

The default development connection string is:

```json
"PostgreSqlConnection": "Server=127.0.0.1;Port=5432;Database=StudentCompanion;User Id=postgres;Password=postgres;Timeout=5;"
```

Start PostgreSQL using Docker:

```bash
docker run \
  --name postgres \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=postgres \
  -d postgres:16
```

You may use a newer PostgreSQL image version if preferred.

Verify that the container is running:

```bash
docker ps
```

---

## 2. Install Playwright

The timetable synchronization feature uses Playwright.

Install the Playwright CLI:

```bash
dotnet tool install -g Microsoft.Playwright.CLI
```

Install Chromium:

```bash
playwright install chromium
```

If the command is not found, restart your terminal and try again.

---

## 3. Run the API

Navigate to the API project:

```bash
cd src/StudentCompanion.Api
```

Run the application:

```bash
dotnet run
```

The API should start successfully and automatically connect to the PostgreSQL container.

---

## 4. Verify Everything Works

Once the application is running, open:

```text
http://localhost:5039/scalar
```

You should see the Scalar API documentation page.

From there you can:

* Browse available endpoints
* Test API requests
* Inspect request/response models

---

## Troubleshooting

### PostgreSQL Connection Errors

Make sure:

```bash
docker ps
```

shows a running PostgreSQL container and that port `5432` is exposed.

### Playwright Errors

Reinstall browser dependencies:

```bash
playwright install chromium
```

### .NET SDK Not Found

Verify your installation:

```bash
dotnet --version
```

The output should show a .NET 10 SDK version.

---

## Development Workflow

1. Start PostgreSQL with Docker.
2. Run the API using `dotnet run`.
3. Open `http://localhost:5039/scalar`.
4. Start developing the frontend.
5. Use Scalar to inspect and test endpoints when needed.
