using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    [HttpGet("loggin")]
    public IActionResult Get([FromQuery] string username, string password)
    {
    }

    [HttpGet("register")]
    public IActionResult Get([FromQuery] string email, string username, string password)
    {
        data = _service.RegisterUser(email, username, password);


    }
}
