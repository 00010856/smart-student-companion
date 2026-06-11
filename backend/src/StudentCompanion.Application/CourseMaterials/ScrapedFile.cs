namespace StudentCompanion.Application.CourseMaterials;

public class ScrapedFile
{
    public string FileName { get; init; } = null!;

    public string ContentType { get; init; } = null!;

    public byte[] Content { get; init; } = null!;
}
