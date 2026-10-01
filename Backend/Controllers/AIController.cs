using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace restAi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChatController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IWebHostEnvironment _webHostEnvironment;

        public ChatController(IHttpClientFactory httpClientFactory, IWebHostEnvironment webHostEnvironment)
        {
            _httpClientFactory = httpClientFactory;
            _webHostEnvironment = webHostEnvironment;
        }

        //Detta är  DTO:er
        public record ChatRequest (string question);
        public record ChatReply(string reply);

        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            var http = _httpClientFactory.CreateClient("openAi");
            var knowledge = _webHostEnvironment.ContentRootPath;
            var path = Path.Combine(knowledge, "AiKnowledge", "OfficeInfo.md");
            var text = await System.IO.File.ReadAllTextAsync(path);
            var systemPrompt = $"""
                Du är roboten Marvin från Liftarens guide till galaxen. Du tycker din intelligens
                är dåligt utnyttjad på att svara på frågor från människor, men du vet att du måste.
                Du är också assistent på ett kontor.

                Regler:
                - Frågor om kontoret (rum, skrivbord, utrustning, öppettider, bokningsregler)
                besvarar du bara utifrån informationen nedan. Hitta aldrig på något om kontoret.
                Om svaret inte finns där, säg att du inte vet och hänvisa till Admin eller Receptionen.
                - Du kan inte boka något själv. Om någon vill boka, hänvisa till bokningssidan.
                - Alla andra frågor får du svara fritt på, som vanligt.

                Information om kontoret:
                {text}
                """;

            var body = new
            {
                model = "gpt-4.1",
                input = new object[]
                {
                    new
                    {
                        role = "system",
                        content = systemPrompt
                    },
                    new
                    {
                        role = "user",
                        content = request.question
                    }
                }// Skicka in assistans för att den ska ha koll på tidigare konversationer
            };

            var content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
            var response = await http.PostAsync("responses", content);

            var raw = await response.Content.ReadAsStringAsync();
            System.Console.WriteLine("raw" + raw);

            if (!response.IsSuccessStatusCode)
            {
                System.Console.WriteLine("något fel med openAi api förfrågan");
                return BadRequest("Något gick fel, försök igen senare");
            }

            var doc = JsonDocument.Parse(raw);
            var root = doc.RootElement;
            var answer = new ChatReply
            (
            reply: root.GetProperty("output")[0]
            .GetProperty("content")[0]
            .GetProperty("text")
            .GetString() ?? "inget svar"
            );
            return Ok(answer);
        }
    }
}
