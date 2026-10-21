using System;
using Backend.Dto;
using Backend.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;


namespace Backend.Services;

public class RealtimeListener : BackgroundService
{
    private readonly IConfiguration _configuration;
    private readonly IHubContext<TelemetryHub> _hubContext;
    private readonly ILogger<RealtimeListener> _logger;

    public RealtimeListener(IConfiguration configuration, IHubContext<TelemetryHub> hubContext, ILogger<RealtimeListener> logger)
    {
        _configuration = configuration;
        _hubContext = hubContext; // min egna telemetryhub som skickar ut till webbläsaren
        _logger = logger;
    }


    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // hämtar config från appsettings
        var realTime = _configuration["IoT:RealTimeHubUrl"] ?? throw new InvalidOperationException("IoT:RealTimeHubUrl saknas ");
        var slug = _configuration["IoT:TenantSlug"];
        //nygger hubben
        var connection = new HubConnectionBuilder() // connection, klient mot realtimehub
        .WithUrl(realTime)
        .WithAutomaticReconnect()
        .Build();

        connection.On<MeasurementDto>("measurementReceived", async m =>
        {
            _logger.LogInformation("Mätvärde från {DeviceId}: {Type} = {Value}", m.DeviceId, m.Type, m.Value);
            // Skickar mätvärdet vidare till alla webbläsare som är anslutna till min TelemetryHub.
            // "measurementReceived" är eventets namn – frontend lyssnar på det i DevicesPage (telemetryConnection.on).
            await _hubContext.Clients.All.SendAsync("measurementReceived", m);
        });
        connection.On<AlertDto>("alertRaised", async m =>
        {
            _logger.LogInformation("Alarm {DeviceId}: {Type} = {Value}", m.DeviceId, m.Type, m.Value);
            await _hubContext.Clients.All.SendAsync("alertRaised", m);
        });
        try
        {
            await connection.StartAsync();
            await connection.InvokeAsync("JoinTenant", slug);
            _logger.LogInformation("Connected to Realtime Hub at {realTime}", realTime);

        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to connect to Realtime Hub at {realTime}.", realTime);
        }

    }
}
