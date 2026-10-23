# Implementation

Lösningen består av två repon:
- **innovia-iot** – IoT-tjänsten (DeviceRegistry, Ingest, Realtime, Portal, Rules, Edge.Simulator)
- **InnoviaGruppProjekt** – vår plattform (ASP.NET Core-backend + React-frontend)

---

## Så startar du lösningen

Kräver .NET 8 SDK, Node.js och Docker Desktop. Allt körs lokalt, och varje tjänst startas i ett eget terminalfönster. **Ordningen spelar roll.**

### 1. Docker
```bash
# i innovia-iot
docker compose -f deploy/docker-compose.yml up -d    # TimescaleDB :5432, Mosquitto :1883, Redis :6379

# i InnoviaGruppProjekt
docker compose -f Backend/DB/compose.yaml up -d      # plattformens Postgres på :5433
```

### 2. IoT-tjänsterna (`innovia-iot/src`, `dotnet run` i varje mapp)
| Ordning | Tjänst | Port |
|---|---|---|
| 1 | Realtime.Hub | 5103 |
| 2 | DeviceRegistry.Api | 5101 |
| 3 | Ingest.Gateway | 5102 |

**Realtime.Hub måste vara igång före Ingest.Gateway**, eftersom Ingest ansluter till hubben vid uppstart. Startas de i fel ordning kommer inga mätvärden fram; starta då om Ingest.

### 3. Skapa tenant och enheter (bara första gången)
IoT-databasen är tom på en ny dator. Öppna Swagger för DeviceRegistry på `http://localhost:5101/swagger`:

1. `POST /api/tenants`. Ta bort `id` ur Swaggers exempel så att servern skapar det:
   ```json
   { "name": "Innovia Hub", "slug": "innovia" }
   ```
   Spara `id` från svaret, det är tenantens GUID.
2. `POST /api/tenants/{tenantId}/devices`, en gång per enhet från `dev-101` till `dev-110` (ta bort `id` och `tenantId` ur exemplet):
   ```json
   { "model": "Acme CO2-Temp", "serial": "dev-101", "status": "active" }
   ```

Slugen och serial-numren måste stämma exakt, eftersom simulatorn publicerar på `tenants/innovia/devices/dev-101/measurements` och så vidare.

### 4. Simulator och Rules.Engine
| Ordning | Tjänst | Port |
|---|---|---|
| 4 | Edge.Simulator | – (skickar via MQTT var 10:e sekund) |
| 5 | Rules.Engine | 5105 |

Skapa en regel i Swagger för Rules.Engine på `http://localhost:5105/swagger` med `POST /rules`. `deviceId` är GUID:en för `dev-105`, som syns i `GET /api/tenants/{tenantId}/devices` i DeviceRegistry:
```json
{ "tenantId": "<tenantens id>", "deviceId": "<dev-105:s id>", "type": "temperature", "operator": ">", "threshold": 22 }
```
Simulatorn skickar temperaturer mellan 21,5 och 22,5 °C, så regeln slår till regelbundet (högst en gång per minut).

### 5. Plattformen
```bash
cd Backend
dotnet user-secrets set "Jwt:Key" "<en-lång-hemlig-nyckel>"   # bara första gången
dotnet run                                                    # http://localhost:5109

cd Frontend
npm install
npm run dev                                                   # http://localhost:5173
```
Logga in på `http://localhost:5173` med `admin` / `Admin123!` och öppna **Devices** i menyn.

### Om något inte syns
- **Inga kort:** DeviceRegistry är inte igång, eller tenanten med slugen `innovia` saknas.
- **Korten visar bara "–":** vänta upp till 10 sekunder. Kommer inget, startades Ingest troligen före Realtime.Hub. Starta om Ingest.
- **Ingest loggar fel om tenant eller device:** tenanten eller enheterna är inte skapade (steg 3).
- **Inget larm:** regeln saknas, eller fel `deviceId`. Kontrollera med `GET /rules`.

---

## G-krav

### 1–2. Installation och registrering av enheter (innovia-iot)
Jag startade PostgreSQL, Redis och Mosquitto med Docker Compose och sedan DeviceRegistry.Api, Ingest.Gateway, Realtime.Hub och Portal.Adapter med `dotnet run`. Jag kollade att Swagger fungerade för varje tjänst.

I DeviceRegistry skapade jag tenanten **Innovia Hub** (slug `innovia`) och registrerade tio enheter, `dev-101` till `dev-110` (modell `Acme CO2-Temp`).

### 3. Edge.Simulator – simulera 10 enheter (innovia-iot)
**Fil:** `src/Edge.Simulator/Program.cs`

Simulatorn skickade från början bara data för `dev-101`. Jag la serial-numren för alla tio enheter i en array och lät en `foreach` publicera ett mätvärde (temperatur och CO₂) per enhet via MQTT. Efter varje varv väntar loopen 10 sekunder. `deviceId`, `apiKey` och topic byggs från loopvariabeln.

Serial-numren är hårdkodade. Det tycker jag är okej eftersom simulatorn låtsas vara fysiska sensorer, och en riktig sensor vet sitt eget serial-nummer. Annars hade man kunnat hämta enheterna från DeviceRegistry vid start.

### 4. Bugg: tidszon när mätvärden sparas (innovia-iot)
**Fil:** `src/Ingest.Gateway/Program.cs` – `IngestService.ProcessAsync`

Ingest kraschade när mätvärden skulle sparas:
`Cannot write DateTimeOffset with Offset=02:00:00 to PostgreSQL type 'timestamp with time zone', only offset 0 (UTC) is supported.`

Simulatorn skickar tid i lokal tid (+02:00), men Npgsql tar bara emot `DateTimeOffset` i UTC. Jag löste det med `ToUniversalTime()` innan tiden sparas. Det är samma tidpunkt, bara i UTC. Jag la fixen i Ingest och inte i simulatorn, eftersom Ingest tar emot data från alla enheter och borde klara tider med offset oavsett vem som skickar.

### 5. Bugg: fel i cachen i DeviceRegistryClient (innovia-iot)
**Fil:** `src/Ingest.Gateway/Program.cs` – `DeviceRegistryClient.ResolveAsync`

Alla mätvärden från alla tio enheter hamnade på `dev-101`. Det visade sig att cachen bara använde `tenantSlug` som nyckel, fast värdet innehöll GUID:en för en specifik enhet. Den första enheten som skickade data hamnade i cachen, och sedan fick alla andra enheter dess GUID.

Jag ändrade nyckeln till både tenant och serial (`$"{tenantSlug} : {deviceSerial}"`), så att varje enhet får en egen plats. Med `GET /ingest/debug/device/{deviceId}` kollade jag att enheterna fick egna mätvärden, och att de syntes via Portal.Adapter.

### 6. Portkonflikt mellan databaserna (InnoviaGruppProjekt)
**Filer:** `Backend/DB/compose.yaml`, `Backend/appsettings.Development.json`

Både plattformens databas och IoT-databasen ville ha port 5432, så de gick inte att köra samtidigt. Jag flyttade plattformens databas till port 5433 på värddatorn (`"5433:5432"`) och ändrade connection stringen. Det var enklare att ändra här, där det bara rörde två filer, än i IoT-tjänsten som har connection strings i flera tjänster.

### 7. Arkitektur för integrationen (InnoviaGruppProjekt)
Frontend pratar bara med vår egen backend, som i sin tur pratar med IoT-tjänsterna:
- **Enhetslistan:** Frontend → vår backend (`/api/Device`) → DeviceRegistry
- **Realtid:** Realtime.Hub → vår backend (SignalR-klient) → frontend (vår egen SignalR-hub)

Jag valde det här eftersom IoT-tjänsterna saknar inloggning. Via vår backend skyddas de av vår JWT-inloggning, och IoT-adresserna finns bara på ett ställe, i backendens konfiguration.

Portal.Adapter använde jag inte. Den är till för historik, till exempel grafer över tid, och uppgiften handlade om en enhetslista och realtidsvärden. Det jag hittade när jag testade den står under "Fynd som inte åtgärdats".

### 8. Lista enheterna i plattformen (InnoviaGruppProjekt)
Enheterna visas på en egen sida, **Devices**, som bara admin kommer åt.

**Backend**
- I `appsettings.json` la jag till en sektion `IoT` med `DeviceRegistryUrl` och `TenantSlug`, så att adressen inte är hårdkodad.
- I `Program.cs` registrerade jag en namngiven HttpClient (`"IoT"`) med adressen från konfigurationen, och `DeviceService` med `AddScoped`.
- `DeviceDto` och `TenantDto` är egna klasser som matchar JSON-svaren från DeviceRegistry, så att vår backend inte är beroende av IoT-projektets klasser.
- `DeviceService` är den enda klassen som pratar med DeviceRegistry. Den slår först upp tenantens id via slugen (`GET /api/tenants/by-slug/{slug}`) och hämtar sedan enheterna (`GET /api/tenants/{tenantId}/devices`).
- `DeviceController` har `GET /api/Device` och är skyddad med `[Authorize(Roles = "Admin")]`. Det räcker inte att dölja menyvalet i frontend, eftersom vem som helst annars kan anropa API:et direkt.

**Frontend**
- `DeviceDto.ts` och `getDevices()` i `Resource.tsx` följer samma mönster som de andra API-anropen.
- `DevicesPage.tsx` hämtar enheterna en gång i en `useEffect` när sidan laddas. Vilka enheter som finns ändras sällan, och mätvärdena kommer ändå via SignalR.
- I `App.tsx` finns en ny route `/devices` med `ProtectedRoute requiredRole='Admin'`, och menyvalet i `Sidebar.tsx` syns bara för admin.

I Swagger fick jag tillbaka alla tio enheter med en admin-token, och i portalen syns `dev-101` till `dev-110`.

### 9. Realtidsvärden via SignalR (InnoviaGruppProjekt)
Senaste temperatur och CO₂ för varje enhet visas på Devices-sidan och uppdateras utan att man laddar om sidan.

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

**Backend**
- I `appsettings.json` la jag till `IoT:RealTimeHubUrl`. För att vår backend ska kunna ansluta *som klient* till Realtime.Hub behövdes paketet `Microsoft.AspNetCore.SignalR.Client`.
- `TelemetryHub` är en egen, tom hub, skild från `BookingHub`. Den behöver inga metoder eftersom det bara är servern som skickar.
- `MeasurementDto` matchar `RealtimeMeasurement` i Realtime.Hub.
- `RealtimeListener` är en `BackgroundService` som startar med appen. Den ansluter till Realtime.Hub med `WithAutomaticReconnect()`, lyssnar på `measurementReceived` och skickar vidare varje mätvärde till vår `TelemetryHub` via `IHubContext`. Efter `StartAsync` anropar den `JoinTenant` med slugen, eftersom Realtime.Hub bara skickar till tenantens grupp. Går anslutningen inte loggas en varning, men resten av backend fortsätter fungera.
- I `Program.cs` registrerade jag den med `AddHostedService` (inte `AddScoped`, eftersom ingen ber om den utan den ska bara starta) och mappade hubben på `/hubs/telemetry`.

**Frontend**
- `telemetrySignalr.ts` är en egen anslutning till `/hubs/telemetry`, byggd som den befintliga `signalr.ts`.
- I `DevicesPage.tsx` sparas de senaste värdena i ett state `latestValue`, ett objekt med enhetens id som nyckel. En lista med alla mätvärden hade bara vuxit hela tiden.
- En `useEffect` registrerar lyssnaren, startar anslutningen och tar bort lyssnaren med `off` när man lämnar sidan. State uppdateras med `setLatestValue(prev => …)`, eftersom effekten bara körs en gång och annars skulle se det tomma startvärdet.

**Felsökning**
- **"Connected" men inga mätvärden:** Backend sa att anslutningen fungerade, men inget kom fram. Jag gick baklänges genom kedjan (Simulator → Ingest → Realtime.Hub → backend) och hittade att Ingest inte var igång. Ingest ansluter till hubben när den startar, så **Realtime.Hub måste startas före Ingest**.
- **Fel hub:** Devices-sidan importerade först anslutningen från `signalr.ts`, alltså bokningarnas hub, eftersom båda filerna exporterade samma namn. Konsolen visade `/hubs/bookings`. Jag bytte import och gav exporterna egna namn.

Med loggar i `RealtimeListener` och i webbläsarens konsol kollade jag varje steg. Nu uppdateras alla tio enheter ungefär var tionde sekund.

**Kända begränsningar**
- `TelemetryHub` har ännu inte `[Authorize(Roles = "Admin")]`. Sidan är skyddad, men hubben går att ansluta till direkt. För att fixa det måste JWT-token skickas med i SignalR-anslutningen.
- När anslutningen till Realtime.Hub återansluter försvinner medlemskapet i tenant-gruppen. `JoinTenant` borde anropas igen i `Reconnected`.

### 10. Koppla sensorer till resurser (InnoviaGruppProjekt)
Jag ville att korten skulle visa till exempel *"Mötesrum A – 21,9 °C – 980 ppm"* och inte bara ett serial-nummer.

Kopplingen ligger som data i vår plattform och inte i koden. Rummen finns redan som `Resource`, så jag gav `Resource` ett fält som pekar på sensorn. Då behövs ingen kodändring om en sensor flyttas. Jag använde serial och inte GUID, eftersom serial är läsbart och inte ändras om IoT-databasen nollställs och enheterna registreras om.

| Resurs | Sensor |
|---|---|
| Mötesrum A–D (id 1–4) | `dev-101` – `dev-104` |
| AI-server Alpha (id 9) | `dev-105` |
| Desk #1, #4, #7, #10, #13 (zon 1–5) | `dev-106` – `dev-110` |

**Backend**
- `Resource` fick `public string? SensorSerial { get; set; }`. Den är nullbar eftersom alla resurser inte har en sensor.
- Migrationen `AddSensorSerialToResource` lägger till kolumnen. Den körs automatiskt vid start via `db.Database.Migrate()`.
- I `DbSeeder.cs` satte jag `SensorSerial` på de tio resurserna. Seedern körs bara om tabellen är tom, så jag fick nollställa plattformens databas en gång (`docker compose down -v`).
- `ResourceDto` fick också `SensorSerial`, och jag mappar det i `GetAllResources()`. Annars hade fältet aldrig lämnat backend, eftersom DTO:n styr vilka fält som skickas.

**Frontend**
- `ResourceDTO.ts` fick `sensorSerial: string | null`.
- `DevicesPage.tsx` hämtar både enheter och resurser. Rummets namn hittas med `device.serial` ↔ `resource.sensorSerial` (annars "Ej placerad"), och värdena med `device.id` ↔ `latestValue`.
- `SensorCard.tsx` är ett kort per sensor. Sidan bestämmer *vilken* data som visas och kortet *hur* (avrundning, enheter och `–` innan första värdet). Stilen följer plattformens `OverviewCard`.

Nu visas tio kort med rätt rum och värden som uppdateras i realtid. Värdena dyker upp vid nästa mätomgång, alltså inom 10 sekunder.

---

## VG-krav

### 11. Rules.Engine – regler och larm (innovia-iot)
Rules.Engine kollar regler mot de senaste mätvärdena och skickar ett larm i realtid när en regel slår till, till exempel *"temperaturen i AI-servern (`dev-105`) är över 22 °C"*.

**Dataflöde:**
```
Rules.Engine (5105) ── läser senaste mätvärdet ──► Ingest-databasen
      │  regel slår till
      ├── GET /api/tenants/{tenantId} ──► DeviceRegistry (tenant-GUID → slug)
      ├── sparar AlertRow ──► innovia_rules-databasen
      └── InvokeAsync("PublishAlert") ──► Realtime.Hub (5103)
                                              │  "alertRaised" (grupp tenant:innovia)
                                              ▼
                            vår backend: RealtimeListener → TelemetryHub → DevicesPage
```

**Konfiguration**
- Jag skapade `appsettings.json` med connection strings till `innovia_rules` (regler och larm) och Ingest-databasen (för att läsa mätvärden), plus adresser till Realtime.Hub och DeviceRegistry. Tjänsten kör på port 5105.
- Jag la till Swagger för att kunna skapa och testa regler, och en namngiven HttpClient (`"DeviceRegistry"`).

**Datamodell**
- `RuleRow` fick `Operator` (`">"`/`"<"`), `Threshold` och `Enabled`. Operatorn är en sträng så att regeln går att läsa både i databasen och i API:et.
- `AlertRow` sparar varje larm med regel, tenant, enhet, tid, värde och ett meddelande som `temperature 22.5 > 22`.
- `CreateRuleRequest` är en egen DTO för `POST /rules`. Servern sätter själv `Id`, `CreatedAt` och `Enabled`, så att det inte blir som i DeviceRegistry där klientens id hamnar i databasen.
- Databasen skapas med `EnsureCreated()`, som inte lägger till nya kolumner. När jag ändrade modellen fick jag därför ta bort `innovia_rules` och låta den skapas om.

**Endpoints:** `POST /rules` (svarar `201 Created`) och `GET /rules`.

**Workern (`RulesWorker`)**
En `BackgroundService` som går ett varv var tionde sekund:
1. Skapar ett nytt scope varje varv. Workern lever hela tiden (singleton), medan `DbContext` är scoped, så den behöver nya DbContexts varje gång.
2. Hämtar alla aktiva regler.
3. Hämtar senaste mätvärdet för regelns enhet och typ. Finns inget hoppar den över regeln.
4. Jämför med en `switch` på operatorn. En okänd operator ger `false`, så en felaktig regel larmar aldrig.
5. **Cooldown:** Om senaste larmet för regeln är yngre än en minut hoppar den över. Utan det hade det kommit ett larm var tionde sekund så länge temperaturen låg över 22. Cooldownen kollas före HTTP-anropet, så att DeviceRegistry inte anropas i onödan.
6. Hämtar tenantens slug från DeviceRegistry (`GET /api/tenants/{rule.TenantId}`).
7. Skickar ett `RealTimeAlert` till Realtime.Hub med `InvokeAsync("PublishAlert", …)`.
8. Sparar larmet som en `AlertRow`, så att det finns kvar efter omstart och kan användas till cooldownen.
9. Fel fångas och loggas, och nästa varv körs som vanligt.

**Slugen:** Realtime.Hub skickar till grupper som bygger på tenantens *slug*, men regler och mätvärden har bara tenantens *GUID*. Jag kunde ha lagt slugen i konfigurationen, men då hade det bara fungerat för en tenant. Att spara den i regeln hade betytt dubbel data. Jag valde att fråga DeviceRegistry, eftersom det är där tenants hör hemma.

### 12. Ny endpoint i DeviceRegistry (innovia-iot)
**Fil:** `src/DeviceRegistry.Api/Program.cs`

För att kunna hämta slugen behövde jag `GET /api/tenants/{tenantId:guid}`, som svarar `404` om tenanten inte finns. Innan gick det bara att söka via slug. `:guid` gör att den inte krockar med `by-slug/{slug}`.

### 13. Realtime.Hub – metod för larm (innovia-iot)
**Fil:** `src/Realtime.Hub/Program.cs`

Hubben kunde bara skicka mätvärden. Jag la till `PublishAlert(RealTimeAlert m)`, som skickar `alertRaised` till gruppen `tenant:{m.TenantSlug}`, så att en tenant bara får sina egna larm. Klassen `RealTimeAlert` finns både här och i Rules.Engine, eftersom de är separata projekt.

### 14. Ta emot och visa larm i plattformen (InnoviaGruppProjekt)

**Backend**
- `AlertDto` matchar `RealTimeAlert`.
- I `RealtimeListener` la jag till `On<AlertDto>("alertRaised", …)`, som loggar larmet och skickar det vidare till frontend. Backend är redan med i tenantens grupp, så inget mer behövdes. Lyssnaren registreras före `StartAsync`, så att inget larm hinner komma innan den finns.

**Frontend**
- `Alertdto.ts` är i camelCase, eftersom SignalR skickar JSON så.
- I `DevicesPage.tsx` finns ett state `alerts` med enhetens id som nyckel, så att ett nytt larm ersätter det gamla för samma enhet. `handleAlert` registreras i samma `useEffect` som mätvärdena. `handleDismiss` kvitterar genom att ta bort enhetens larm ur en kopia av state.
- `SensorCard` fick `alert` och `onDismiss`. Vid larm får kortet en pulserande röd ram och en banner, till exempel *"⚠ Larm: Temperatur 22.5 > 22 · 14:16"*, med knappen **Kvittera**. Ligger värdet fortfarande över gränsen kommer ett nytt larm efter cooldownen, och det är meningen.

**Felsökning**
- **Kolumner som saknades:** Rules.Engine kraschade efter att jag ändrat `RuleRow`, eftersom `EnsureCreated` inte uppdaterar en befintlig databas. Jag tog bort `innovia_rules` och lät den skapas om.
- **Dubbel start:** Jag hade lagt till ett eget `StartAsync` i workern och fick felet *"The HubConnection cannot be started if it is not in the Disconnected state"*. Mallen startade redan anslutningen, så jag tog bort mitt anrop.
- **Lyssnaren försvann direkt:** I frontend låg `off("alertRaised")` utanför cleanup-funktionen, så lyssnaren togs bort direkt efter att den lagts till.

**Verifiering:** Jag skapade en regel i Swagger: `dev-105` (AI-server Alpha), `temperature > 22`. Simulatorn skickar 21,5–22,5 °C, så den slår till ofta. Jag kollade hela kedjan:
1. Rules.Engine loggar *"Regel … slog till: temperature = 22.49 > 22 innovia"*.
2. Larmet finns i tabellen `Alerts`, högst ett per minut.
3. Backend loggar *"Alarm 95090880-…: temperature = 22.46"*.
4. Kortet för AI-server Alpha blir rött och går att kvittera.

**Kända begränsningar**
- Larmen ligger bara i React-state och försvinner när sidan laddas om. Kvittering sparas inte.
- `GET /alerts` är inte gjord, så larmhistoriken syns inte i plattformen.
- Regler med `DeviceId = null` (alla enheter) stöds inte än.
- Slugen hämtas från DeviceRegistry varje gång en regel slår till. En cache hade minskat antalet anrop.

---

## Fynd som inte åtgärdats (innovia-iot)
- **DeviceRegistry.Api** tar emot `id` från klienten när tenants och devices skapas. Swaggers exempel-GUID hamnar då lätt i databasen och ger krockar. Servern borde skapa id:t själv.
- **Ingest.Gateway** svarar `500` i stället för `404`/`400` när tenant eller device inte finns.
- **Portal.Adapter** tar emot `tenant` men filtrerar aldrig på den, så den som vet ett `deviceId` kan läsa dess data oavsett tenant.
- **Portal.Adapter:** `GET /portal/{tenantId}/devices` och `/devices/by-serial/{serial}` finns i dokumentationen men inte i koden, och `rooms/{roomId}/latest` returnerar hårdkodade värden.
- **Portal.Adapter:** `series` kräver `type`, `from` och `to`, fast dokumentationen säger att de är valfria.
- **Rules.Engine** använder `EnsureCreated()` i stället för migrations.
- **Realtime.Hub** har ingen inloggning. Vem som helst kan ansluta, gå med i valfri tenants grupp och anropa `PublishAlert`.
