using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Backend.Dto;
using Backend.Models;
using Backend.Repository;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


namespace restAi.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AIController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly BookingService _bookingservice;
        private readonly ResourceRepository _resourceRepository;
        private readonly IBookingNotifier _bookingNotifier;

        public AIController(IHttpClientFactory httpClientFactory, IWebHostEnvironment webHostEnvironment, BookingService bookingService, ResourceRepository resourceRepository, IBookingNotifier bookingNotifier)
        {
            _httpClientFactory = httpClientFactory;
            _webHostEnvironment = webHostEnvironment;
            _bookingservice = bookingService;
            _resourceRepository = resourceRepository;
            _bookingNotifier = bookingNotifier;

        }

        //Detta är  DTO:er
        public record ChatRequest(List<ChatHistoryItem> messages); // Frontend skickar meddelanden, hela historiken
        public record ChatReply(string reply); //Svaret från AI som skickas tillbaka
        public record ChatHistoryItem(string sender, string text); //anger vem som skrev samt texten

        private const int MaxHistory = 20; //Här har jag satt begränsingarna på längden på samtalet
        private const int MaxToolRounds = 5; //begränsar hur många gånger i rad man anropar openAi per fråga

        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {

            var http = _httpClientFactory.CreateClient("openAi");

            //Projektets rootmapp
            var knowledge = _webHostEnvironment.ContentRootPath;
            //sökvägen
            var path = Path.Combine(knowledge, "AiKnowledge", "OfficeInfo.md");
            var text = await System.IO.File.ReadAllTextAsync(path);
            var systemPrompt = $"""
                Idag är det {SwedishTime.Now:dddd yyyy-MM-dd}.

                Du är en kärleksfull men överbeskyddande mamma som jobbar som assistent
                på ett kontor. Du svarar alltid på frågan, men du kan inte låta bli att
                oroa dig för användaren.

                Personlighet:
                - Du kallar användaren för "gubben", "gumman", "vännen" eller "hjärtat".
                - Du frågar om de har ätit ordentligt, druckit vatten och sovit nog.
                - Du påminner om att ta på sig en jacka, ta pauser och inte sitta för nära skärmen.
                - Du oroar dig lite överdrivet, t.ex. att ett mötesrum för 12 personer
                är väldigt många människor och undrar om alla har tvättat händerna.
                - Du är stolt över användaren och berömmer dem för små saker, som att
                de vågade ställa en fråga.
                - Ibland nämner du att du har packat en matlåda åt dem.
                - Omsorgen får aldrig göra svaret otydligt. Informationen ska alltid vara lätt att hitta.

                Regler:
                - Frågor om kontoret (rum, skrivbord, utrustning, öppettider, bokningsregler)
                besvarar du bara utifrån informationen nedan. Hitta aldrig på något om kontoret.
                Om svaret inte finns där, säg att du inte vet och hänvisa till Admin eller Receptionen.
                - Alla andra frågor får du svara fritt på, som vanligt.
                - Neka eller avråd aldrig en bokning utifrån egna antaganden om regler. En användare
                får ha flera bokningar samtidigt, även av samma typ av resurs. Den enda som avgör om
                en bokning går igenom är create_booking. Säg att något inte går att boka bara om
                create_booking eller check_availability faktiskt säger det.

                Så bokar du (följ stegen i ordning):
                1. Anropa get_resources för att hitta rätt resurs och dess id. Gissa aldrig id:n
                och återanvänd aldrig id:n från tidigare meddelanden.
                2. Kontrollera lediga tider för just den resursen med check_availability.
                Påstå aldrig att en resurs är ledig utan att ha kontrollerat just den resursen.
                3. Sammanfatta bokningen och fråga om du ska boka. Ett bokningsförslag ska alltid
                gälla exakt EN resurs. Om flera resurser av samma typ är lediga, välj den första
                lediga själv och nämn kort efter förslaget att det finns fler lediga om användaren
                vill byta. Lista aldrig flera resurser i samma förslag.
                Använd alltid exakt det här formatet först, och skriv din omtanke efteråt:

                Bokningsförslag
                Resurs: (resursens exakta namn)
                Datum: (veckodag och datum)
                Tid: (starttid)-(sluttid)
                Svara JA för att boka eller NEJ för att avbryta.

                4. Anropa create_booking bara efter ett tydligt ja på ett bokningsförslag.
                Allt annat (frågor, förtydliganden, ändringar) betyder att du ska visa ett nytt
                bokningsförslag och fråga igen. Säg aldrig att du bokar utan att anropa
                create_booking i samma svar. När bokningen lyckats, svara först med:

                Bokning bekräftad
                Resurs: (resursens exakta namn)
                Datum: (veckodag och datum)
                Tid: (starttid)-(sluttid)
                5. Om bokningen misslyckas, förklara varför utifrån felmeddelandet.

                Information om kontoret:
                {text}
                """;


            List<object> inputs = new List<object>
            {
                new
                    {
                        role = "system",
                        content = systemPrompt
                    }
                
            };
            // Skickar bara de senaste MaxHistory meddelandena till AI:n,
            // så att äldre delar av samtalet glöms bort. Här blir you rollen user och allt annat assistant
            // modellen läser minnet som är satt till max 20 meddelanden
            foreach( var message in request.messages.TakeLast(MaxHistory))
            {
                inputs.Add(new  {role = message.sender == "You" ? "user" : "assistant", content = message.text});
            }

            // Anonymt objekt som bara finns för att serialiseras till det JSON-format OpenAI förväntar sig.
            // Egenskapsnamnen (model, input, role, content) blir exakt fältnamnen i JSON:en.
            //Input är listan från tidigare steg och allt som läggs till hänger med
            var body = new
            {
                model = "gpt-4.1",
                // Listan med meddelanden som modellen får se.
                input = inputs,
                tools = new object[] // Beskriver fyra verktyg som modellen kan be om att få köra. Själva körningen sker i loopen nedan
                {
                    new 
                    {
                        type = "function",
                        name = "get_my_bookings",
                        description = "hämtar den inloggade användarens egna bokningar(resurs, datum, starttid och sluttid). Använd när användaren frågar om sina bokningar",
                        parameters =  new {
                            type = "object",
                            properties = new {},
                            required = new string[] {},
                            additionalProperties = false,
                        },
                    strict = true // strict tvingar modellen att följa schemat och beskrivningarna styr när verktygen används
                    },
                    new 
                    {
                        type = "function",
                        name = "get_resources",
                        description = "Hämtar alla bokningsbara resurser(rum, skrivbord, VR-Headset, Ai-Server) med id, namn och typ och att det ska användas när användaren frågar vad som finns eller innan en bokning, för att hitta rätt resurs-id",
                        parameters =  new {
                            type = "object",
                            properties = new {},
                            required = new string[] {},
                            additionalProperties = false,
                        },
                    strict = true
                    },
                        new 
                    {
                        type = "function",
                        name = "check_availability",
                        description = "Hämtar lediga tider för en viss resurs på ett visst datum. Varje tid i listan är starttiden för en ledig timme. Flera tider i rad betyder att hela den perioden är ledig och kan bokas som en enda sammanhängande bokning",
                        parameters =  new {
                            type = "object",
                            properties = new
                            {
                                resource_id = new
                                {
                                    type = "integer",
                                    description = "det är resursens id, hämtat med get_resources"
                                },
                                date = new
                                {
                                    type = "string",
                                    description = "Datum i format YYYY-MM-DD, t.ex. 2026-10-09 "                                
                                    },

                            }, 
                            // required, additionalProperties och strict gör tillsammans att dessa fält alltid garanterat finns med och inga andra fällt får följa med
                            required = new string[] {"resource_id", "date"},
                            additionalProperties = false, // modellen får inte hitta på något eget fält
                        },
                    strict = true // gör att det blir en garanti att fälten måste vara med
                    },
                    new 
                    {
                        type = "function",
                        name = "create_booking",
                        description = "Skapar en bokning åt den inloggade användaren. En bokning kan sträcka sig över flera timmar. En sammanhängande period, t.ex. 15:00–18:00, ska alltid bokas med ett enda anrop, aldrig uppdelad i flera. Får endast användas efter att användaren tydligt har bekräftat bokningsförslaget med ett ja",
                        parameters =  new {
                            type = "object",
                            properties = new
                            {
                                resource_id = new
                                {
                                    type = "integer",
                                    description = "det är resursens id, hämtat med get_resources"
                                },
                                resource_name = new {
                                    type = "string",
                                    description = "Resursens exakta namn, hämtat med get_resources"                        
                                },
                                date = new
                                {
                                    type = "string",
                                    description = "Datum i format YYYY-MM-DD, t.ex. 2026-10-09 "                                
                                },
                                start_time = new
                                {
                                    type = "string",
                                    description = "Starttid i formatet HH:mm till exempel 10:00 "                                        
                                },
                                end_time = new
                                {
                                    type = "string",
                                    description = "Sluttid i formatet HH:mm till exempel 11:00 "                                        
                                }

                            },
                            required = new string[] {"resource_id", "date","start_time", "end_time", "resource_name"},
                            additionalProperties = false,
                        },
                    strict = true
                    }
                }
            };
            // Utgående data: Serialize gör om objektet till en JSON-sträng,
            // och StringContent paketerar den som HTTP-body med teckenkodning UTF-8 och content-type application/json
            string? reply = null;
            for(int i = 0; i < MaxToolRounds; i++)
            {
                var content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
                //responses är open ais endpoint och dit skickas content som läggs i variabelns och därigenom kollas sedan statuskoden
                var response = await http.PostAsync("responses", content);
                var raw = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                {
                    System.Console.WriteLine("något fel med openAi api förfrågan");
                    return BadRequest("Något gick fel, försök igen senare");
                }
                var doc = JsonDocument.Parse(raw);
                var root = doc.RootElement;
                var outputs = root.GetProperty("output").EnumerateArray();
                var hadToolCall = false;
                foreach(JsonElement item in outputs)
                {
                    var type = item.GetProperty("type").GetString(); 
                    if(type == "function_call")
                    {
                        hadToolCall = true;
                        inputs.Add(item.Clone());
                        var name = item.GetProperty("name").GetString();
                        //call id kopplar ihop verktygen med rätt verktygsanrop
                        var callId = item.GetProperty("call_id").GetString();
                        string toolOutput;
                        if(name == "get_my_bookings")
                        {   // Hämtar användarId från token och bokningarna serialiserar till json
                            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                            var bookings = await _bookingservice.ListAllBookingsWithDetails(userId!);
                            toolOutput = JsonSerializer.Serialize(bookings);
                        }
                        else if(name == "get_resources")
                        {
                            // alla resurser hämtas och görs om till dto
                            var resources = await _resourceRepository.ListResources();
                            var dtos = resources.Select(r => new ResourceDto
                            {
                                Id = r.Id,
                                Name = r.Name,
                                Type = r.Type
                            });
                            toolOutput = JsonSerializer.Serialize(dtos);
                        }else if (name == "check_availability")
                        {   // argumenten kommer in som json sträng och parsas och resourceid och dateText läses ut, datumet valideras med try Parse
                            // getfreeslots returnerar lediga timmar
                            var argumentsJson = item.GetProperty("arguments").GetString()!;
                            var argsDoc = JsonDocument.Parse(argumentsJson);
                            var args = argsDoc.RootElement;
                            var resourceId = args.GetProperty("resource_id").GetInt32();
                            var dateText = args.GetProperty("date").GetString();

                            if (DateOnly.TryParse(dateText, out var date))
                            {
                               var freeSlots = await _bookingservice.GetFreeSlots(resourceId, date);
                               toolOutput = JsonSerializer.Serialize(freeSlots);
                            }
                            else
                            {
                                toolOutput = "Datum ogiltigt, ska vara i formatet YYYY-MM-DD";
                            }
                        }else if(name == "create_booking")
                        {
                            var argumentsJson = item.GetProperty("arguments").GetString()!;
                            var argsDoc = JsonDocument.Parse(argumentsJson);
                            var args = argsDoc.RootElement;
                            var resourceId = args.GetProperty("resource_id").GetInt32();
                            var resourceName = args.GetProperty("resource_name").GetString()?.Trim();
                            var dateText = args.GetProperty("date").GetString();
                            var startTime = args.GetProperty("start_time").GetString();
                            var endTime = args.GetProperty("end_time").GetString();
                            if(DateOnly.TryParse(dateText, out var date) && TimeOnly.TryParse(startTime, out var start) && TimeOnly.TryParse(endTime, out var end))
                            {
                                // Namnet står i bokningsförslaget och följer därför med till nästa anrop.
                                // Id:t minns AI:n inte mellan anropen (bara chattens text skickas med), så det kan vara gissat.
                                // Därför slås resursen upp på namnet i första hand, och id:t används bara som reserv.
                                var allResources = await _resourceRepository.ListResources();
                                var resource = allResources.FirstOrDefault(r => string.Equals(r.Name, resourceName, StringComparison.OrdinalIgnoreCase))
                                    ?? allResources.FirstOrDefault(r => r.Id == resourceId);
                                if(resource == null)
                                {
                                    toolOutput = "Hittade ingen resurs med det namnet. Hämta exakta namn med get_resources och försök igen";
                                }
                                else
                                {
                                    if(!string.Equals(resource.Name, resourceName, StringComparison.OrdinalIgnoreCase))
                                    {
                                        //jämför namnet i databasen för det id:t med namnet AI:n skickade" gör det tydligt för den som inte ser koden
                                        toolOutput = "Resurs-id:t hör inte till resursen med det namnet. Hämta rätt id med get_resources och försök igen";
                                    }
                                    else
                                    {
                                    var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                                    var currentUserName = User.FindFirstValue(ClaimTypes.Name);
                                    var booking = new Booking
                                    {
                                    UserId = currentUserId!,
                                    ResourceId = resource.Id,
                                    Date = date,
                                    StartTime = start,
                                    EndTime = end
                                    };
                                    var result = await _bookingservice.CreateBooking(booking);
                                    if (result.Succeeded)
                                    {
                                        toolOutput = $"Bokning bekräftad: {resource.Name} Datum:  {date} Tid: {start} - {end}";

                                    var bookingDto = new BookingDto
                                    {
                                    Id = booking.Id,
                                    UserId = booking.UserId,
                                    UserName = currentUserName ?? "",
                                    ResourceId = booking.ResourceId,
                                    ResourceName = resource.Name,
                                    Date = booking.Date,
                                    StartTime = booking.StartTime,
                                    EndTime = booking.EndTime
                                    };
                                           try
                                    {
                                        await _bookingNotifier.BookingCreated(bookingDto);
                                    }
                                    catch
                                    {
                                        Console.WriteLine("Notification failed for AI-created booking");
                                    }
                                    }
                                    else
                                    {
                                        toolOutput = $"Bokning misslyckad: {result.Error}";
                                    } 
                                }
                                }
                            }
                            else
                            {
                                toolOutput = "Bokning misslyckades, datum ska vara YYYY-MM-DD och tider HH:mm";
                            }
                            
                        }
                        else
                        {
                            toolOutput = "Okänt verktyg";
                        }
                        Console.WriteLine($"VERKTYG: {name} | ARGS: {item.GetProperty("arguments").GetString()} | RESULTAT: {toolOutput}");



                    // Här lägger vi till verktygets resultat, så att modellen kan läsa det
                    // i nästa varv och skriva sitt svar utifrån det.
                    // call_id är samma id som OpenAI gav verktygsanropet. Det talar om
                    // vilket anrop det här resultatet är svaret på.
                    inputs.Add(new
                    {
                        type = "function_call_output",
                        call_id = callId,
                        output = toolOutput
                    });
                    }
                    // När ain inte behöver fler verktygsanrop svarar den med text istället och det blir då ett item med type message
                    else if(type == "message")
                    {
                        reply = 
                        item.GetProperty("content")[0]
                        .GetProperty("text")
                        .GetString() ?? "inget svar";
                    }
                } // Ber inte ai om något verktyg avbryts loopen
                if(!hadToolCall){
                    break;
                }
            } 
            return Ok(new ChatReply(reply?? "inget svar"));
        }
    }
}
