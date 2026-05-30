namespace StudentCompanion.Application.CampusNavigation;

/// <summary>
///     A campus site. Coordinates are needed for the GPS "nearest campus" feature;
///     everything else about a room is derived by parsing its code.
/// </summary>
public sealed record Campus(
    string Name,
    string Code,
    double Latitude,
    double Longitude);
