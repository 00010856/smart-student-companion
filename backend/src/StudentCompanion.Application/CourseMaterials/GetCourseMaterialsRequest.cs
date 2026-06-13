namespace StudentCompanion.Application.CourseMaterials;

public class GetCourseMaterialsRequest
{
    public string Username { get; set; } = null!;

    public string Password { get; set; } = null!;

    public string CourseName { get; set; } = null!;
}
