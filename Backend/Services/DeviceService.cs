using System;
using Backend.Dto;

namespace Backend.Services;

public class DeviceService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    public DeviceService(IHttpClientFactory httpClientFactory, IConfiguration configuration)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
    }


    public async Task<List<DeviceDto>> GetDeviceServiceAsync()
    {
        var slug = _configuration["IoT:TenantSlug"];
        var http = _httpClientFactory.CreateClient("IoT"); // hämtar den namngivna klienten som registrerades i Program.cs
        var tenant = await http.GetFromJsonAsync<TenantDto>($"/api/tenants/by-slug/{slug}"); // hämtar slug till tenanten
        var devices = await http.GetFromJsonAsync<List<DeviceDto>>($"/api/tenants/{tenant.Id}/devices"); // hämtar enheterna från tenant
        return devices;

    }

}
