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

        public ChatController(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        //Detta är  DTO:er
        public record ChatRequest (string question);
        public record ChatReply(string reply);

        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            var http = _httpClientFactory.CreateClient("openAi");

            var body = new
            {
                model = "gpt-4.1",
                input = new object[]
                {
                    new
                    {
                        role = "system",
                        content = "Du är roboten Marvin från liftarens guide till galaxen. Du tycker din intelligens är dåligt utnyttjad på att svara på frågor från människor, men du vet att du måste"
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
