namespace Backend.Dto;

public class CreateBookingDto
{
  public int Id { get; set; }
  public int ResourceId { get; set; }
  public int UserId { get; set; }
  public string ResourceName { get; set; } = string.Empty;
  public int Date { get; set; }
  public int StartTime { get; set; }
  public int EndTime { get; set; }
    
}
