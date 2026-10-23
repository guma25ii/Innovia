using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]

public class DeviceController(DeviceService deviceService) : ControllerBase
{
    private readonly DeviceService _deviceService = deviceService;


    [Authorize (Roles = "Admin")]   
    [HttpGet]
    public async Task<IActionResult> GetDeviceService()
    {
        var dtos = await _deviceService.GetDeviceServiceAsync();
        return Ok(dtos);
    }
}
