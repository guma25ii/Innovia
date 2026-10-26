# Innovia – bokningssystem för kontorsresurser

Webbapplikation för att boka mötesrum, skrivbord, VR-headset och AI-server. Backend i ASP.NET Core, frontend i React/Vite.

**Live-version:** https://innovia-wsdbv.ondigitalocean.app



## Funktioner

- **Bokning** – boka hela timmar i en veckokalender, se och avboka egna bokningar.
- **Roller** – vanliga användare hanterar sina egna bokningar, administratörer ser och tar bort allas.
- **Realtid** – nya bokningar och avbokningar skickas till klienterna via SignalR, utan omladdning.
- **AI-assistent** – en chatt som svarar på frågor om kontoret och kan slå upp lediga tider och boka åt användaren.
- **IoT-sensorer** – administratörer ser temperatur och CO₂ per rum i realtid, med larm när ett värde går över en regel. Om IoT-tjänsten inte är nåbar visar sensorsidan ett tydligt meddelande i stället för tomma kort.

## Teknik

| Del | Teknik |
| --- | --- |
| Backend | .NET 8, ASP.NET Core Web API, Entity Framework Core, SignalR |
| Databas | PostgreSQL (Docker) |
| Inloggning | JWT med rollerna `User` och `Admin` |
| AI | OpenAI Responses API (`gpt-4.1`) med verktygsanrop |
| Frontend | React 19, TypeScript, Vite, React Router, axios, Schedule-X |
| IoT | Innovia IoT-tjänsten (DeviceRegistry, Realtime.Hub, Rules.Engine) via HttpClient och SignalR-klient |

## Struktur

```
Backend/
  Controllers/   REST-endpoints (User, Admin, Booking, Resource, AI, Device)
  Services/      Affärslogik, token, SignalR-notiser och IoT (DeviceService, RealtimeListener)
  Repository/    Databasåtkomst
  Hubs/          BookingHub och TelemetryHub (SignalR)
  Migrations/    EF Core-migrationer
  AiKnowledge/   Kontorsinformation som AI-assistenten svarar utifrån
Frontend/
  src/views/       Sidor: login, dashboard, kalender, admin, sensorer (Devices)
  src/components/  Återanvändbara komponenter
  src/ts/          API-anrop, SignalR-klient, AuthContext
```

Backend följer kedjan controller → service → repository → databas. Frontend pratar med backend via REST under `/api` och SignalR under `/hubs/bookings` (bokningar) och `/hubs/telemetry` (sensorvärden och larm).

## Kom igång

Du behöver [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0), [Node.js](https://nodejs.org/) (LTS) och [Docker Desktop](https://www.docker.com/products/docker-desktop/).

### 1. Starta databasen

```bash
docker compose -f Backend/DB/compose.yaml up -d
```

Databasen exponeras på port **5433**, så att den inte krockar med IoT-tjänstens databas på 5432. Nästa gång räcker samma kommando.

> **IoT-integrationen:** hela startordningen för IoT-tjänsterna, och hur tenant, enheter och regel skapas, finns i [Implementation.md](Implementation.md#så-startar-du-lösningen).

### 2. Starta backend

```bash
cd Backend
dotnet user-secrets set "Jwt:Key" "<en-lång-hemlig-nyckel>"   # bara första gången
dotnet run
```

För AI-chatten krävs även en fil `Backend/.env` med raden `OPENAI_API_KEY=<din-nyckel>`. Resten av systemet fungerar utan den.

Migrationer och seed-data körs automatiskt vid start, i alla miljöer. Backend körs på `http://localhost:5109` och Swagger UI finns på `http://localhost:5109/swagger`.

### 3. Starta frontend

```bash
cd Frontend
npm install
npm run dev
```

Öppnas på `http://localhost:5173`. Vite proxar `/api` och `/hubs` till backend på port 5109.

### Logga in

Seed-datan skapar 24 resurser och ett administratörskonto: användarnamn `admin`. Lösenordet hämtas från konfigurationen `Seed:AdminPassword`. Lokalt är det `Admin123!` (från `appsettings.Development.json`). Vanliga användare registrerar sig själva via **Sign up** på inloggningssidan.

## Mina vidareutvecklingar

Projektet startade som ett grupparbete. Det här har jag själv byggt eller vidareutvecklat:

**AI-assistent**
- Chatt mot OpenAI Responses API med en egen personlighet och kontorsinformation från `AiKnowledge/OfficeInfo.md`.
- Verktygsanrop (function calling) så att assistenten kan hämta resurser, kontrollera lediga tider, visa användarens bokningar och skapa bokningar.
- Bekräftelseflöde: assistenten föreslår en bokning och bokar först efter ett tydligt ja.
- Samtalsminne begränsat till de senaste 20 meddelandena, och max 5 verktygsrundor per fråga.

**IoT-integration**
- Koppling till Innovia IoT-tjänsten: enheter hämtas från DeviceRegistry och mätvärden tas emot via en SignalR-klient (`RealtimeListener`) som skickas vidare till frontend via `TelemetryHub`.
- Sensorsida med ett kort per sensor, kopplat till rätt rum via `SensorSerial`.
- Larm från Rules.Engine som färgar kortet rött och kan kvitteras.
- Felhantering när IoT-tjänsten är offline.

**Färdigställande och driftsättning**
- Driftsättning på DigitalOcean App Platform (se nedan).
- Mobilanpassad layout för alla sidor.
- All tidslogik räknas i svensk tid (`SwedishTime`), eftersom servern går på UTC.
- Robustare bokning via AI: resursen slås upp på namn, så att bokningen går igenom även när AI:n inte minns resursens id mellan anropen.

## Driftsättning

Applikationen körs på **DigitalOcean App Platform** som tre komponenter på samma domän:

| Komponent | Typ | Detaljer |
| --- | --- | --- |
| Frontend | Static Site | `npm run build`, serverar `dist`, fallback till `index.html` för klientroutning |
| Backend | Web Service | .NET-buildpack, port 8080, routes `/api` och `/hubs` |
| Databas | PostgreSQL (dev database) | Kopplas in via App Platforms variabler |

Eftersom frontend och backend delar domän behövs ingen CORS-konfiguration i produktion. Konfiguration och hemligheter sätts som miljövariabler i App Platform, där `__` motsvarar `:` i `appsettings.json`:

- `ConnectionStrings__DefaultConnection`
- `Jwt__Key` (krypterad)
- `Seed__AdminPassword` (krypterad)
- `OPENAI_API_KEY` (krypterad)
- `ASPNETCORE_URLS=http://+:8080`

Varje push till `master` byggs och driftsätts automatiskt.

## Felsökning

**"Failed to connect to 127.0.0.1:5433"** – PostgreSQL kör inte. Kontrollera att Docker Desktop är igång och att containern är startad (`docker compose -f Backend/DB/compose.yaml up -d`). Observera att plattformens databas ligger på port 5433.

**AI-chatten svarar inte** – `OPENAI_API_KEY` saknas eller är ogiltig i `Backend/.env`.

