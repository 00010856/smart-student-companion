namespace StudentCompanion.Application.CampusNavigation;

/// <summary>
///     The result of parsing a room code (e.g. <c>MF410</c>). When the code cannot
///     be understood, <see cref="Recognized" /> is false and the location fields are
///     null, with <see cref="Note" /> explaining why.
/// </summary>
public sealed record RoomLocation(
    string RawCode,
    bool Recognized,
    string CampusName,
    string CampusCode,
    string? Building,
    int? Floor,
    int? RoomNumber,
    string? Note);
