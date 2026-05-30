namespace StudentCompanion.Application.CampusNavigation;

/// <summary>
///     An estimated walking time between two rooms, broken into components so the
///     numbers are transparent and easy to refine when better data is available.
///     <see cref="TotalMinutes" /> is null when the estimate cannot be computed
///     (e.g. an unrecognised room code), with <see cref="Note" /> explaining why.
/// </summary>
public sealed record WalkEstimate(
    RoomLocation From,
    RoomLocation To,
    int? TotalMinutes,
    int VerticalMinutes,
    int HorizontalMinutes,
    string Level,
    string? Note);
