# Innovia – bokningssystem för kontorsresurser

Webbapp för att boka mötesrum, skrivbord, VR-headsets och AI-servrar på ett kontor.
Byggt som grupprojekt i skolan.

## Funktioner

- **Bokning av resurser:** mötesrum, skrivbord, VR-headsets och AI-servrar
- **AI-chatbot** som:
  - svarar på frågor om kontoret utifrån en förberedd prompt med kontorsinformation
  - hänvisar till admin eller reception när den inte kan svara
  - visar lediga tider för resurser
  - hjälper användaren att göra bokningar
- **Realtidsuppdateringar med SignalR:**
  - andra användare ser direkt när en tid bokas, så att ingen försöker boka en tid som just blivit upptagen
  - adminsidan uppdateras automatiskt när en ny bokning görs
- **Inloggning** med JWT

## IoT

Systemet har också en IoT-del, som ligger i ett separat repo och inte ingår här.

## Tech stack

| Del | Teknik |
|---|---|
| Frontend | React, Vite |
| Backend | ASP.NET Core 8 Web API |
| Realtid | SignalR |
| Databas | PostgreSQL (Docker) |
| Autentisering | JWT |

## Min roll i projektet

- Byggde AI-chatboten
- Byggde IoT-delen
- Var delaktig i realtidsfunktionen med SignalR

## Förutsättningar

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js](https://nodejs.org/) (LTS)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (för PostgreSQL)

## Kom igång

### 1. Starta databasen

Starta Docker Desktop och kör:

```
docker run --name innovia-db -e POSTGRES_USER=app -e POSTGRES_PASSWORD=devpassword -e POSTGRES_DB=appdb -p 5432:5432 -d postgres
```

Nästa gång räcker det med `docker start innovia-db` om containern redan finns.

### 2. Starta backend

```
cd Backend
dotnet user-secrets set "Jwt:Key" "<en-lång-hemlig-nyckel>"   # bara första gången
dotnet run
```

Migrationer och seed-data körs automatiskt vid start i Development.
Backend körs på `http://localhost:5109`, och Swagger UI finns på `http://localhost:5109/swagger`.

### 3. Starta frontend

```
cd Frontend
npm install
npm run dev
```

Öppnas på `http://localhost:5173`. Vite proxar `/api` och `/hubs` till backend på port 5109.

## Felsökning

**"Failed to connect to 127.0.0.1:5432"**: PostgreSQL körs inte. Kontrollera att Docker Desktop är igång och att containern är startad (`docker start innovia-db`).
