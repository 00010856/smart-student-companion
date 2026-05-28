namespace StudentCompanion.Application.Timetable;

public class GetTimetableRequest
{
    public string Username { get; set; } = null!;
    
    public string Password { get; set; } = null!;
    
    public DateTime FromDate { get; set; }
    
    public DateTime ToDate { get; set; }


}
