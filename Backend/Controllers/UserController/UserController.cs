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
    public async Task<IActionResult> Login([FromQuery] LoginUserDto user)
    {
        UserCreatedOrLoggedIn answer = await _service.LoginUser(user);

        if (answer.Succeded == true)
            return Ok(answer.UserName);

        throw new Exception("Unkown error logging in");
    }

    [HttpGet("register")]
    public async Task<IActionResult> Register([FromQuery] CreateUserDto user)
    {
        await _service.RegisterUser(user);

        return Ok();
    }
}
