namespace Backend.Dto;

public class AlertDto
{
    public Guid RuleId { get; set; }
    public Guid DeviceId { get; set; }
    public string TenantSlug { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public double Value { get; set; }
    public DateTimeOffset Time { get; set; }
    public string Operator { get; set; } = string.Empty;
    public double Threshold { get; set; }
}
