using Microsoft.AspNetCore.Mvc;
using Backend.Models;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{

    private readonly UserService _service;

    public UserController(UserService service) => _service = service;

    [HttpGet("loggin")]
    public async Task<IActionResult> Login([FromQuery] string username, string password)
    {
        return Ok();
    }

    [HttpGet("register")]
    public async Task<IActionResult> Register([FromQuery] CreateUserDto user)
    {
        await _service.RegisterUser(user.Email, user.UserName, user.Password);

        return Ok();
    }
}
