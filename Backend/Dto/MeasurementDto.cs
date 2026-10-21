using System;

namespace Backend.Dto;

public class MeasurementDto
{
    public string TenantSlug { get; set; } = string.Empty;
    public Guid DeviceId { get; set; }
    public string Type { get; set; } = string.Empty;
    public double Value { get; set; }
    public DateTimeOffset Time { get; set; }

}
