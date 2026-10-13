# Implementation

Lösningen består av två repon:
- **innovia-iot** – IoT-tjänsten (DeviceRegistry, Ingest, Realtime, Portal, Rules, Edge.Simulator)
- **InnoviaGruppProjekt** – vår plattform (ASP.NET Core-backend + React-frontend)

---

## G-krav

### 1. Installation och konfiguration (innovia-iot)
- Startade PostgreSQL, Redis och Mosquitto med `docker compose -f deploy/docker-compose.yml up -d`.
- Startade DeviceRegistry.Api, Ingest.Gateway, Realtime.Hub och Portal.Adapter med `dotnet run` och verifierade att Swagger fungerar för varje tjänst.

### 2. Registrering av enheter (innovia-iot)
- Skapade tenanten **Innovia Hub** (slug: `innovia`) via `POST /api/tenants`.
- Registrerade 10 enheter (`dev-101` till `dev-110`, modell `Acme CO2-Temp`) via `POST /api/tenants/{tenantId}/devices`.

### 3. Edge.Simulator – simulera 10 enheter (innovia-iot)
**Fil:** `src/Edge.Simulator/Program.cs`

- **Före:** Simulatorn skickade data för en enda hårdkodad enhet (`dev-101`).
- **Efter:** Serial-numren för alla 10 enheter ligger i en array. En `foreach`-loop publicerar ett mätvärde (temperatur och CO₂) per enhet via MQTT, och sedan väntar loopen 10 sekunder. Alla enheter får alltså nya värden var 10:e sekund.
- `deviceId`, `apiKey` och MQTT-topic byggs från loopvariabeln med stränginterpolering.
- **Avvägning:** Serial-numren är hårdkodade, eftersom Simulatorn är en mock av fysiska sensorer, och en riktig sensor känner till sitt eget serial-nummer. En möjlig förbättring är att hämta enheterna från DeviceRegistry när Simulatorn startar.

### 4. Bugg: tidszon vid lagring av mätvärden (innovia-iot)
**Fil:** `src/Ingest.Gateway/Program.cs` – `IngestService.ProcessAsync`

- **Problem:** Ingest kraschade vid lagring med felet
  `Cannot write DateTimeOffset with Offset=02:00:00 to PostgreSQL type 'timestamp with time zone', only offset 0 (UTC) is supported.`
  Simulatorn skickar tidsstämplar i lokal tid (`DateTimeOffset.Now`, +02:00), men Npgsql accepterar bara `DateTimeOffset` med offset 0.
- **Lösning:** Tidsstämpeln görs om med `ToUniversalTime()` innan den sparas. Det är samma ögonblick, bara uttryckt i UTC, så ingen information går förlorad.
- **Varför i Ingest och inte i Simulatorn:** Ingest tar emot data från alla enheter. En tidsstämpel med offset är giltig ISO 8601, så Ingest måste klara av det oavsett avsändare.

### 5. Bugg: felaktig cache i DeviceRegistryClient (innovia-iot)
**Fil:** `src/Ingest.Gateway/Program.cs` – `DeviceRegistryClient.ResolveAsync`

- **Problem:** Alla mätvärden från alla 10 enheter sparades på `dev-101`. Cachen använde bara `tenantSlug` som nyckel, men värdet innehöll både tenantens och en specifik enhets GUID. Första enheten som skickade data (`dev-101`) fick platsen i cachen, och alla efterföljande enheter i samma tenant fick dess GUID.
- **Lösning:** Cache-nyckeln består nu av både tenant och serial (`{tenantSlug}:{deviceSerial}`), så att varje enhet får en egen plats i cachen. Nyckeln skapas i en variabel och används både vid läsning (`TryGetValue`) och skrivning.
- **Verifiering:** Kontrollerade med `GET /ingest/debug/device/{deviceId}` att olika enheter får egna mätvärden, och att mätvärdena syns via Portal.Adapter.

### 6. Portkonflikt mellan databaserna (InnoviaGruppProjekt)
**Filer:** `Backend/DB/compose.yaml`, `Backend/appsettings.Development.json`

- **Problem:** Både plattformens databas och IoT-tjänstens databas använde port 5432 på värddatorn, så de kunde inte köras samtidigt.
- **Lösning:** Plattformens databas exponeras nu på port 5433 (`"5433:5432"`), och connection stringen pekar på `Port=5433`. Inuti containern lyssnar Postgres fortfarande på 5432. Det är bara porten på värddatorn som har ändrats.
- **Varför i plattformen och inte i IoT-tjänsten:** Ändringen krävde bara två filer här, medan IoT-tjänsten har connection strings i flera mikrotjänster.

### 7. Arkitektur för integrationen (InnoviaGruppProjekt)
Frontend pratar bara med vår egen backend (Backend-for-Frontend). Backend anropar i sin tur IoT-tjänsterna:
- **Enhetslistan:** Frontend → vår backend (`/api/Device`) → DeviceRegistry
- **Realtid:** Realtime.Hub → vår backend (SignalR-klient) → frontend (vår SignalR-hub)

**Varför:** IoT-tjänsterna saknar autentisering. Genom att gå via vår backend skyddas de av vår JWT-inloggning och behöver inte exponeras mot webbläsaren. IoT-adresserna finns dessutom på ett enda ställe (backendens konfiguration).


### 8. Lista enheterna i plattformen (InnoviaGruppProjekt)
Enheterna hämtas från DeviceRegistry via vår backend och visas på en egen sida i portalen som bara administratörer har åtkomst till.

#### Backend
**Konfiguration** – `Backend/appsettings.json`
- Ny sektion `IoT` med `DeviceRegistryUrl` (`http://localhost:5101`) och `TenantSlug` (`innovia`). Adressen och tenanten hårdkodas alltså inte i koden, och det finns ett enda ställe att ändra om IoT-tjänsten flyttas.

**HttpClient** – `Backend/Program.cs`
- En namngiven HttpClient (`"IoT"`) registreras med `AddHttpClient`, med `BaseAddress` från `IoT:DeviceRegistryUrl`. Saknas värdet kastas ett tydligt `InvalidOperationException`.
- `DeviceService` registreras med `AddScoped`, på samma sätt som övriga services.

**DTO:er** – `Backend/Dto/DeviceDto.cs`, `Backend/Dto/TenantDto.cs`
- Egna klasser som speglar JSON-svaren från DeviceRegistry. Vår backend är inte beroende av IoT-projektets klasser, eftersom de är två separata system.
- `Id` och `TenantId` är `Guid`, och `RoomId` är `Guid?` eftersom en enhet inte behöver vara kopplad till ett rum.

**Service** – `Backend/Services/DeviceService.cs`
- Den enda klassen i vår backend som pratar med DeviceRegistry. Den tar emot `IHttpClientFactory` och `IConfiguration` via dependency injection.
- `GetDeviceServiceAsync()` gör två anrop:
  1. `GET /api/tenants/by-slug/{slug}` – slår upp tenantens id utifrån slugen i konfigurationen.
  2. `GET /api/tenants/{tenantId}/devices` – hämtar alla enheter för tenanten.
- Uppdelningen följer projektets befintliga struktur (Controller → Service), så att logiken kan återanvändas, till exempel för realtidsdelen.

**Controller** – `Backend/Controllers/DeviceController.cs`
- `GET /api/Device` returnerar enhetslistan.
- Skyddad med `[Authorize(Roles = "Admin")]`. En vanlig användare får `403 Forbidden`, och en utloggad användare får `401 Unauthorized`. Skyddet i backend behövs eftersom ett dolt menyval i frontend inte hindrar någon från att anropa API:et direkt.

#### Frontend
**Typ** – `Frontend/src/ts/dto/DeviceDto.ts`
- TypeScript-typ som matchar backendens svar. GUID:ar är `string` i TypeScript, och `roomId` är `string | null`.

**API-anrop** – `Frontend/src/ts/apiCalls/Resource.tsx`
- `getDevices()` anropar `/api/device` med axios och skickar med JWT-token, enligt samma mönster som övriga API-anrop. Vite-proxyn vidarebefordrar anropet till backend.

**Sida** – `Frontend/src/views/DevicesPage.tsx`
- Hämtar enheterna i en `useEffect` med tom beroendelista (`[]`), så att listan bara hämtas en gång när sidan laddas. Vilka enheter som finns ändras sällan; mätvärdena kommer istället i realtid via SignalR.
- Visar serial, modell och status för varje enhet.

**Routing och meny** – `Frontend/src/App.tsx`, `Frontend/src/components/Sidebar.tsx`
- Ny route `/devices`, skyddad med `ProtectedRoute requiredRole='Admin'`.
- Menyvalet "Devices" visas bara när den inloggade användaren har rollen Admin.

**Verifiering:** Testade `GET /api/Device` i Swagger med en admin-token och fick alla 10 enheter. Inloggad som admin i portalen visas `dev-101` till `dev-110` under "Devices".

---

## Fynd som inte åtgärdats (innovia-iot)
- **DeviceRegistry.Api** tar emot `id` från klienten när tenants och devices skapas. Det gör att Swaggers exempel-GUID lätt hamnar i databasen och orsakar krockar på primärnyckeln. Servern borde generera id:t, till exempel genom en separat DTO utan `id`.
- **Ingest.Gateway** svarar med `500` istället för `404`/`400` när tenant eller device inte hittas i DeviceRegistry.
- **Portal.Adapter** tar emot `tenant` i alla endpoints men filtrerar aldrig på den. Den som känner till ett `deviceId` kan läsa dess data oavsett tenant.
- **Portal.Adapter:** `GET /portal/{tenantId}/devices` och `/devices/by-serial/{serial}` finns i dokumentationen men är inte implementerade. `rooms/{roomId}/latest` returnerar hårdkodad mock-data.
- **Portal.Adapter:** `series` kräver `type`, `from` och `to`, trots att dokumentationen anger dem som valfria.