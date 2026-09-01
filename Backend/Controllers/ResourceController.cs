using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ResourceControllerController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAllResources()
    {
        return Ok();
    }
}
