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

### 9. Realtidsvärden via SignalR (InnoviaGruppProjekt)
Den senaste temperaturen och CO₂-halten för varje enhet visas på Devices-sidan och uppdateras automatiskt när nya mätvärden kommer in, utan att sidan laddas om.

**Dataflöde:**
```
Edge.Simulator → Ingest.Gateway → Realtime.Hub (5103)
                                        │  "measurementReceived" (grupp tenant:innovia)
                                        ▼
                      vår backend: RealtimeListener (SignalR-klient)
                                        │  IHubContext<TelemetryHub>
                                        ▼
                      vår TelemetryHub (/hubs/telemetry) → DevicesPage
```

#### Backend
**Konfiguration** – `Backend/appsettings.json`
- Ny nyckel `IoT:RealTimeHubUrl` (`http://localhost:5103/hub/telemetry`) bredvid `DeviceRegistryUrl` och `TenantSlug`.

**NuGet-paket** – `Backend/Backend.csproj`
- `Microsoft.AspNetCore.SignalR.Client` (8.0.x). SignalR-servern ingår i ASP.NET Core, men för att vår backend själv ska kunna ansluta *som klient* till Realtime.Hub behövs klientpaketet. Version 8 matchar projektets `net8.0`.

**Hub** – `Backend/Hubs/TelemetryHub.cs`
- En egen, tom hub för mätvärden, separat från `BookingHub`. Klassen behövs som namn och adress (`MapHub<TelemetryHub>` och `IHubContext<TelemetryHub>`); all funktionalitet kommer från basklassen `Hub`. Inga metoder behövs eftersom det bara är servern som skickar.

**DTO** – `Backend/Dto/MeasurementDto.cs`
- Speglar `RealtimeMeasurement` i Realtime.Hub: `TenantSlug`, `DeviceId` (`Guid`), `Type`, `Value` (`double`, för decimaler) och `Time` (`DateTimeOffset`).

**Bakgrundstjänst** – `Backend/Services/RealtimeListener.cs`
- Ärver `BackgroundService`, så att den startar automatiskt med appen och lever så länge appen kör, oberoende av om någon har sidan öppen.
- I `ExecuteAsync`:
  1. Läser hub-adressen och tenant-slugen från konfigurationen (tydligt fel om adressen saknas).
  2. Bygger en `HubConnection` med `WithAutomaticReconnect()`.
  3. Registrerar en hanterare för `measurementReceived` som skickar vidare varje mätvärde till alla klienter på `TelemetryHub` via `IHubContext`.
  4. Startar anslutningen och anropar `JoinTenant` med slugen, eftersom Realtime.Hub bara skickar mätvärden till tenantens grupp. Ordningen spelar roll: anslutningen måste vara startad innan något kan anropas på servern.
  5. Misslyckad anslutning fångas i `try/catch` och loggas som en varning, så att resten av backend fortsätter att fungera.

**Registrering** – `Backend/Program.cs`
- `AddHostedService<RealtimeListener>()` – inte `AddScoped`, eftersom ingen annan klass ber om lyssnaren; den måste startas automatiskt.
- `app.MapHub<TelemetryHub>("/hubs/telemetry")` – Vite-proxyn vidarebefordrar redan allt under `/hubs` till backend.

#### Frontend
**Typ** – `Frontend/src/ts/dto/MeasurementDto.ts`
- TypeScript-motsvarighet till backendens DTO. `deviceId` och `time` är `string`, `value` är `number`.

**Anslutning** – `Frontend/src/ts/telemetrySignalr.ts`
- En egen anslutning till `/hubs/telemetry`, byggd efter samma mönster som befintliga `signalr.ts`. Exporterna heter `telemetryConnection` och `startTelemetryConnection` för att inte krocka med bokningarnas `connection` och `startConnection`.

**Sida** – `Frontend/src/views/DevicesPage.tsx`
- Nytt state `latestValue` av typen `Record<string, { temperature?: number; co2?: number }>`: ett objekt där nyckeln är enhetens id och värdet är de senaste mätvärdena. En lista med alla mätvärden valdes bort eftersom den skulle växa med cirka 20 rader var tionde sekund.
- En `useEffect` med tom beroendelista registrerar lyssnaren på `measurementReceived`, startar anslutningen och tar bort lyssnaren (`off`) när sidan lämnas, så att inga dubbla lyssnare uppstår.
- Hanteraren uppdaterar state med en funktionell uppdatering (`setLatestValue(prev => …)`). Eftersom effekten bara körs en gång skulle `latestValue` annars alltid vara det ursprungliga tomma objektet. Objekten kopieras med spread i två nivåer och `m.type` (`"temperature"`/`"co2"`) används direkt som nyckel.
- I listan slås varje enhets värden upp med `latestValue[device.id]?.temperature` och `?.co2`. Optional chaining (`?.`) gör att inget kraschar innan första mätvärdet har kommit. Värdena avrundas med `toFixed`.

#### Felsökning under arbetet
- **Inga mätvärden trots "Connected":** Backend loggade att anslutningen lyckades, men inga mätvärden kom fram. Kedjan felsöktes baklänges led för led (Simulator → Ingest → Realtime.Hub → backend) och visade att Ingest.Gateway inte var startat. Ingest ansluter till Realtime.Hub vid uppstart, så **Realtime.Hub måste startas före Ingest**.
- **Fel hub i frontend:** Devices-sidan importerade först anslutningen från `signalr.ts` (bokningarna) i stället för `telemetrySignalr.ts`, eftersom båda exporterade samma namn. Webbläsarens konsol visade anslutning till `/hubs/bookings`. Löstes genom att importera från rätt fil och ge exporterna unika namn.

**Verifiering:** Loggade mätvärden i `RealtimeListener` och i webbläsarens konsol för att bekräfta varje led. På Devices-sidan uppdateras temperatur och CO₂ för alla 10 enheter ungefär var tionde sekund.

#### Kända begränsningar
- `TelemetryHub` saknar ännu `[Authorize(Roles = "Admin")]`. Devices-sidan är skyddad i frontend, men hubben går att ansluta till direkt. Att skydda hubben kräver att JWT-token skickas med när SignalR-anslutningen öppnas.
- Om anslutningen till Realtime.Hub bryts och återansluts automatiskt får den ett nytt anslutnings-id, och medlemskapet i tenant-gruppen försvinner. `JoinTenant` behöver då anropas igen (till exempel i `connection.Reconnected`).

### 10. Koppla sensorer till resurser (InnoviaGruppProjekt)
Varje sensor är kopplad till en resurs i plattformen, så att Devices-sidan visar till exempel *"Mötesrum A – 21,9 °C – 980 ppm"* i stället för bara ett serial-nummer.

**Designbeslut**
- **Kopplingen sparas som data, inte i kod.** Sensorns identitet (vilken hårdvara) och dess placering (vilket rum) är två olika saker. Att döpa om sensorer efter rum eller hårdkoda `if`-satser hade krävt kodändringar varje gång en sensor flyttas eller byts ut.
- **Kopplingen ligger i vår plattform.** Rummen är plattformens domän och finns redan som `Resource`. Därför fick `Resource` ett fält som pekar på sensorn, i stället för att använda `RoomId` i DeviceRegistry (som saknar rum).
- **Serial i stället för GUID.** Rummet pekar på sensorns serial (`dev-101`), som är läsbar och stabil. Om IoT-databasen nollställs och sensorerna registreras om får de nya GUID:ar, men samma serial.
- **Alla tio sensorer används:** 4 mötesrum, AI-servern (serverrum, där temperaturövervakning är extra relevant) och 5 skrivbord som representerar zoner i kontorslandskapet.

| Resurs | Sensor |
|---|---|
| Mötesrum A–D (id 1–4) | `dev-101` – `dev-104` |
| AI-server Alpha (id 9) | `dev-105` |
| Desk #1, #4, #7, #10, #13 (zon 1–5) | `dev-106` – `dev-110` |

#### Backend
**Modell** – `Backend/Models/Resource.cs`
- Ny property `public string? SensorSerial { get; set; }`. Nullbar, eftersom alla resurser inte har en sensor (till exempel VR-headsets).

**Migrering** – `Backend/Migrations/20261014120427_AddSensorSerialToResource.cs`
- Skapad med `dotnet ef migrations add AddSensorSerialToResource`. Lägger till kolumnen `SensorSerial` (`nullable: true`) i tabellen `Resources`. Migreringen tillämpas automatiskt vid uppstart via `db.Database.Migrate()`.

**Seed-data** – `Backend/Data/DbSeeder.cs`
- `SensorSerial` sattes på de tio resurserna i `AddRange`. Seedern körs bara när tabellen är tom (`!db.Resources.Any()`), så plattformens databas nollställdes en gång (`docker compose down -v` i `Backend/DB`) för att seed-datan skulle läsas in. Seed-datan är bara ett startläge; efter det är databasen sanningen och kopplingen kan ändras utan kodändringar.

**DTO och controller** – `Backend/Dto/ResourceDto.cs`, `Backend/Controllers/ResourceController.cs`
- `ResourceDto` fick `SensorSerial`, och mappningen i `GetAllResources()` kopierar värdet. Utan det filtrerades fältet bort på vägen ut, eftersom DTO:n styr exakt vilka fält som lämnar backend.

#### Frontend
**Typ** – `Frontend/src/ts/dto/ResourceDTO.ts`
- Ny property `sensorSerial: string | null`.

**Sida** – `Frontend/src/views/DevicesPage.tsx`
- Hämtar både enheter (`getDevices`) och resurser (`apiGetAllResources`) när sidan laddas.
- Tre datakällor kombineras per kort:
  - `device.serial` ↔ `resource.sensorSerial` → rummets namn, via `resources.find(r => r.sensorSerial === device.serial)?.name ?? "Ej placerad"`
  - `device.id` ↔ `latestValue[...]` → senaste temperatur och CO₂ från SignalR

**Komponent** – `Frontend/src/components/SensorCard.tsx` + `components/CSS/SensorCard.css`
- Ett kort per sensor med rummets namn, temperatur, CO₂, serial och status. Kortet tar emot råa värden som props och sköter själv formateringen (`toFixed`, enheter och `–` innan första mätvärdet har kommit), så att sidan ansvarar för *vilken* data som visas och kortet för *hur*.
- Stilen följer plattformens befintliga `OverviewCard`, och korten läggs i ett responsivt rutnät (`views/CSS/DevicesPage.css`).

**Verifiering:** `GET /api/Resource` returnerar `sensorSerial` för de tio resurserna och `null` för övriga. På Devices-sidan visas tio kort med rätt rumsnamn och värden som uppdateras i realtid. Värdena visas först när nästa mätomgång kommer in (upp till 10 sekunder), eftersom SignalR bara skickar nya värden.

---

## Fynd som inte åtgärdats (innovia-iot)
- **DeviceRegistry.Api** tar emot `id` från klienten när tenants och devices skapas. Det gör att Swaggers exempel-GUID lätt hamnar i databasen och orsakar krockar på primärnyckeln. Servern borde generera id:t, till exempel genom en separat DTO utan `id`.
- **Ingest.Gateway** svarar med `500` istället för `404`/`400` när tenant eller device inte hittas i DeviceRegistry.
- **Portal.Adapter** tar emot `tenant` i alla endpoints men filtrerar aldrig på den. Den som känner till ett `deviceId` kan läsa dess data oavsett tenant.
- **Portal.Adapter:** `GET /portal/{tenantId}/devices` och `/devices/by-serial/{serial}` finns i dokumentationen men är inte implementerade. `rooms/{roomId}/latest` returnerar hårdkodad mock-data.
- **Portal.Adapter:** `series` kräver `type`, `from` och `to`, trots att dokumentationen anger dem som valfria.
