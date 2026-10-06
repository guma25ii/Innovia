# Innovia – bokningssystem för kontorsresurser

Webbapplikation för att boka mötesrum, skrivbord, VR-headset och AI-server. Backend i ASP.NET Core, frontend i React/Vite.



## Funktioner

- **Bokning** – boka hela timmar i en veckokalender, se och avboka egna bokningar.
- **Roller** – vanliga användare hanterar sina egna bokningar, administratörer ser och tar bort allas.
- **Realtid** – nya bokningar och avbokningar skickas till klienterna via SignalR, utan omladdning.
- **AI-assistent** – en chatt som svarar på frågor om kontoret och kan slå upp lediga tider och boka åt användaren.

## Teknik

| Del | Teknik |
| --- | --- |
| Backend | .NET 8, ASP.NET Core Web API, Entity Framework Core, SignalR |
| Databas | PostgreSQL (Docker) |
| Inloggning | JWT med rollerna `User` och `Admin` |
| AI | OpenAI Responses API (`gpt-4.1`) med verktygsanrop |
| Frontend | React 19, TypeScript, Vite, React Router, axios, Schedule-X |

## Struktur

```
Backend/
  Controllers/   REST-endpoints (User, Admin, Booking, Resource, AI)
  Services/      Affärslogik, token och SignalR-notiser
  Repository/    Databasåtkomst
  Hubs/          BookingHub (SignalR)
  Migrations/    EF Core-migrationer
  AiKnowledge/   Kontorsinformation som AI-assistenten svarar utifrån
Frontend/
  src/views/       Sidor: login, dashboard, kalender, admin
  src/components/  Återanvändbara komponenter
  src/ts/          API-anrop, SignalR-klient, AuthContext
```

Backend följer kedjan controller → service → repository → databas. Frontend pratar med backend via REST under `/api` och SignalR under `/hubs/bookings`.

## Kom igång

Du behöver [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0), [Node.js](https://nodejs.org/) (LTS) och [Docker Desktop](https://www.docker.com/products/docker-desktop/).

### 1. Starta databasen

```bash
docker run --name innovia-db -e POSTGRES_USER=app -e POSTGRES_PASSWORD=devpassword -e POSTGRES_DB=appdb -p 5432:5432 -d postgres
```

Nästa gång räcker det med `docker start innovia-db`.

### 2. Starta backend

```bash
cd Backend
dotnet user-secrets set "Jwt:Key" "<en-lång-hemlig-nyckel>"   # bara första gången
dotnet run
```

För AI-chatten krävs även en fil `Backend/.env` med raden `OPENAI_API_KEY=<din-nyckel>`. Resten av systemet fungerar utan den.

Migrationer och seed-data körs automatiskt vid start i Development. Backend körs på `http://localhost:5109` och Swagger UI finns på `http://localhost:5109/swagger`.

### 3. Starta frontend

```bash
cd Frontend
npm install
npm run dev
```

Öppnas på `http://localhost:5173`. Vite proxar `/api` och `/hubs` till backend på port 5109.

### Logga in

Seed-datan skapar 24 resurser och ett administratörskonto för lokal utveckling: användarnamn `admin`, lösenord `Admin123!`. Vanliga användare registrerar sig själva via **Sign up** på inloggningssidan.

## Felsökning

**"Failed to connect to 127.0.0.1:5432"** – PostgreSQL kör inte. Kontrollera att Docker Desktop är igång och att containern är startad (`docker start innovia-db`).

**AI-chatten svarar inte** – `OPENAI_API_KEY` saknas eller är ogiltig i `Backend/.env`.

