using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{

    private readonly UserService _service;

    public ApiController(ApiService service) => _service = service;

    [HttpGet("loggin")]
    public IActionResult Loggin([FromQuery] string username, string password)
    {
    }

    [HttpGet("register")]
    public IActionResult Register([FromQuery] string email, string username, string password)
    {
        data = _service.RegisterUser(email, username, password);


    }
}
