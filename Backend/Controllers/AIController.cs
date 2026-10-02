using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration.UserSecrets;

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

        public AIController(IHttpClientFactory httpClientFactory, IWebHostEnvironment webHostEnvironment, BookingService bookingService)
        {
            _httpClientFactory = httpClientFactory;
            _webHostEnvironment = webHostEnvironment;
            _bookingservice = bookingService;
        }

        //Detta är  DTO:er
        public record ChatRequest(List<ChatHistoryItem> messages);
        public record ChatReply(string reply);
        public record ChatHistoryItem(string sender, string text);

        private const int MaxHistory = 20;
        private const int MaxToolRounds = 5;

        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            // Hämtar klienten fråm program.cs
            var http = _httpClientFactory.CreateClient("openAi");
            // Sökvägen till projektets root mapp
            var knowledge = _webHostEnvironment.ContentRootPath;
            // bygger den fullständiga sökvägen till filen
            var path = Path.Combine(knowledge, "AiKnowledge", "OfficeInfo.md");
            // Läser in hela filens innehåll från disk som en sträng. Sker vid varje anrop.
            var text = await System.IO.File.ReadAllTextAsync(path);
            // Instruktioner för AI:ns personlighet och regler.
            // $""" är en raw string literal med interpolering, så {text} ersätts med filens innehåll
            // AI:n får alltså en enda färdig sträng.
            var systemPrompt = $"""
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
                - Du kan inte boka något själv. Om någon vill boka, hänvisa till bokningssidan.
                - Alla andra frågor får du svara fritt på, som vanligt.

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
            // så att äldre delar av samtalet glöms bort
            foreach( var message in request.messages.TakeLast(MaxHistory))
            {
                inputs.Add(new  {role = message.sender == "You" ? "user" : "assistant", content = message.text});
            }

            // Anonymt objekt som bara finns för att serialiseras till det JSON-format OpenAI förväntar sig.
            // Egenskapsnamnen (model, input, role, content) blir exakt fältnamnen i JSON:en.
            var body = new
            {
                model = "gpt-4.1",
                // Listan med meddelanden som modellen får se.
                input = inputs,
                tools = new object[]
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
                
                // skickar Post anropet och inväntar svaret, responses läggs ihop med klientens BaseAddress.
                var response = await http.PostAsync("responses", content);
                // Svarets body som läses som en sträng, denna skrivs ut till konsolen
                var raw = await response.Content.ReadAsStringAsync();
                System.Console.WriteLine("raw" + raw);
                // Kontrollerar statuskoden innan vi parsar
                if (!response.IsSuccessStatusCode)
                {
                    System.Console.WriteLine("något fel med openAi api förfrågan");
                    return BadRequest("Något gick fel, försök igen senare");
                }
                //gör om strängen till en trädstruktur som går att navigera i
                var doc = JsonDocument.Parse(raw);
                //Root element är det yttersa objektet i json svaret
                var root = doc.RootElement;
                // Navigerar i svarets JSON: output → första meddelandet → content → första textdelen → text.
                // GetString() hämtar värdet som string, och ?? ger "inget svar" som fallback om värdet är null.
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
                        var callId = item.GetProperty("call_id").GetString();
                        string toolOutput;
                        if(name == "get_my_bookings")
                        {
                            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                            var bookings = await _bookingservice.ListAllBookingsWithDetails(userId!);
                            toolOutput = JsonSerializer.Serialize(bookings);
                        }
                        else
                        {
                            toolOutput = "Okänt verktyg";
                        }
                    inputs.Add(new
                    {
                        type = "function_call_output",
                        call_id = callId,
                        output = toolOutput
                    });
                    }else if(type == "message")
                    {
                        reply = 
                        item.GetProperty("content")[0]
                        .GetProperty("text")
                        .GetString() ?? "inget svar";
                    }
                }
                if(!hadToolCall){
                    break;
                }
            }
            return Ok(new ChatReply(reply?? "inget svar"));
        }
    }
}
