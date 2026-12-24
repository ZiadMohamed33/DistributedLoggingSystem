# Distributed Logging System

An ASP.NET Core API and Angular client that collect log entries from different services in one place and let you search them by service, level and time range.

Storage sits behind a single interface, `ILogStorageBackend`. Logs can go to SQL Server or to daily files by changing one setting, without touching the API code.

![Log list in the Angular client](docs/log-list.png)

## How it works

```mermaid
flowchart LR
    A[Service A] -->|POST /v1/logs| API[ASP.NET Core API]
    B[Service B] -->|POST /v1/logs| API
    C[Angular client] -->|GET /v1/logs| API
    API --> I{{ILogStorageBackend}}
    I --> D[(SQL Server<br/>EF Core)]
    I --> F[Files<br/>one JSON-lines file per day]
```

- Every request to `/v1/logs` needs a token from `/auth/token`. Tokens last one hour.
- Both storage types give the same results: newest first, times in UTC, and filters that ignore case.
- File storage lets one request at a time use the files, so entries sent at the same moment aren't lost.

## Built with

- **API:** .NET 9, ASP.NET Core, Entity Framework Core, SQL Server, JWT
- **Client:** Angular 16, TypeScript, RxJS

## Run it

You need the [.NET 9 SDK](https://dotnet.microsoft.com/download) and [Node.js](https://nodejs.org). These steps use file storage, so you don't need a database.

**1. Start the API**

```bash
git clone https://github.com/ZiadMohamed33/DistributedLoggingSystem.git
cd DistributedLoggingSystem
dotnet run --project DistributedLoggingSystem.Server --no-launch-profile -p:ShouldRunNpmInstall=false -- --environment Development --urls http://localhost:5073 --StorageBackend File --LogDirectory ./logs
```

**2. Start the client** in a second terminal

```bash
cd distributedloggingsystem.client
npm ci
npx ng serve
```

Open http://localhost:56051 and sign in with the demo account in `DistributedLoggingSystem.Server/appsettings.Development.json`. The list is empty until you store a log entry.

### Use SQL Server

Leave out `--StorageBackend File --LogDirectory ./logs`. The connection string in `appsettings.json` points to SQL Server on your own computer. In development, the API creates the database when it starts.

## API

| Request | What it does |
|---|---|
| `POST /auth/token` | Returns a token for a username and password |
| `POST /v1/logs` | Stores a log entry |
| `GET /v1/logs` | Returns the log entries that match the filters |

Store an entry:

```bash
curl -X POST http://localhost:5073/v1/logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"service":"orders-api","level":"ERROR","message":"Payment timed out","timestamp":"2026-01-15T10:30:00Z"}'
```

Search, with any of the optional filters `service`, `level`, `startTime` and `endTime`:

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5073/v1/logs?service=orders-api&level=ERROR&startTime=2026-01-15T00:00:00Z"
```

`DistributedLoggingSystem.Server/DistributedLoggingSystem.Server.http` has these requests ready to send from Visual Studio, including the login.

## Settings

| Setting | Meaning |
|---|---|
| `StorageBackend` | `Database` (default) or `File` |
| `LogDirectory` | Folder for file storage |
| `ConnectionStrings:DefaultConnection` | SQL Server connection |
| `Login:Username`, `Login:Password` | The account that can request a token |
| `Jwt:Key` | Secret that signs tokens, at least 32 characters |

Outside development, set `Jwt:Key` and the login with environment variables such as `Jwt__Key`. The API won't start without a key, and nobody can sign in until a login is set.

## Tests

The client has component tests, which need Chrome:

```bash
cd distributedloggingsystem.client
npx ng test --watch=false --browsers=ChromeHeadless
```

## Next steps

- Return results in pages. A search currently returns every match, and file storage reads every log file.
- Give each service its own account instead of one shared login.
- Add automated tests for the API.
