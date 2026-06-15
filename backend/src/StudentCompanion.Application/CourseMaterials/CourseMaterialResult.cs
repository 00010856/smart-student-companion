namespace StudentCompanion.Application.CourseMaterials;

public record CourseMaterialResult
{
    public string CourseName { get; init; } = null!;

    public string[] Professors { get; set; } = [];

    public int ProgressPercent { get; set; }

    public int CompletedSessions { get; set; }

    public int TotalSessions { get; set; }

    public CourseMaterial[] Materials { get; init; } = [];
}


public record CourseMaterial(string Name, string Path);
