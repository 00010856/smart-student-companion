using StudentCompanion.CampusNavigation.Models;

namespace StudentCompanion.CampusNavigation.Data;

public static class CampusData
{
    public const string Arsenal = "Arsenal";
    public const string AnciennesFacultes = "Anciennes Facultés";
    public const string Manufacture = "Manufacture des Tabacs";
    public const string Tse = "Toulouse School of Economics";

    public static readonly IReadOnlyList<Campus> Campuses =
    [
        new Campus(Arsenal,           "AR",  43.5970, 1.4438),
        new Campus(AnciennesFacultes, "AF",  43.5980, 1.4430),
        new Campus(Manufacture,       "M",   43.6030, 1.4296),
        new Campus(Tse,               "TSE", 43.6005, 1.4350),
    ];

    /// <summary>Walking minutes between two different campuses (symmetric).</summary>
    public static readonly IReadOnlyDictionary<(string From, string To), int> WalkingMinutes =
        new Dictionary<(string, string), int>
        {
            [(Arsenal, AnciennesFacultes)]           = 3,
            [(AnciennesFacultes, Arsenal)]           = 3,
            [(Arsenal, Manufacture)]                 = 10,
            [(Manufacture, Arsenal)]                 = 10,
            [(AnciennesFacultes, Manufacture)]       = 12,
            [(Manufacture, AnciennesFacultes)]       = 12,
            [(Tse, Arsenal)]                         = 5,
            [(Arsenal, Tse)]                         = 5,
            [(Tse, AnciennesFacultes)]               = 7,
            [(AnciennesFacultes, Tse)]               = 7,
            [(Tse, Manufacture)]                     = 7,
            [(Manufacture, Tse)]                     = 7,
        };

    /// <summary>Walking minutes when both rooms are on the same campus.</summary>
    public const int SameCampusMinutes = 2;

    /// <summary>
    /// Default same-floor hallway time (in minutes) per campus. Used when two
    /// rooms share a building; older / larger sites tend to have longer
    /// corridors, hence the variation.
    /// </summary>
    public static readonly IReadOnlyDictionary<string, int> HallwayMinutesByCampus =
        new Dictionary<string, int>
        {
            [Arsenal]           = 4,
            [AnciennesFacultes] = 3,
            [Manufacture]       = 2,
            [Tse]               = 2,
        };

    /// <summary>
    /// Resolves the hallway time for a campus, falling back to the supplied
    /// <paramref name="fallback"/> when the campus has no entry.
    /// </summary>
    public static int GetHallwayMinutes(string campus, int fallback) =>
        HallwayMinutesByCampus.TryGetValue(campus, out var perCampus) ? perCampus : fallback;

    /// <summary>
    /// Named amphitheatres found on the campus maps, keyed by an accent-stripped
    /// upper-case name with non-alphanumeric characters removed (so "MICHELDESPAX"
    /// matches "Michel-Despax" and "DPRAYNAUD" matches "D P.RAYNAUD"). The
    /// optional <c>Building</c> is set when the amphi sits in a building that
    /// the parser also recognises by code prefix (e.g. the Rempart building
    /// shares "R" room codes with these amphis).
    /// </summary>
    public static readonly IReadOnlyDictionary<string, (string Campus, string? Building, int? Floor, string DisplayName)> AmphiByName =
        new Dictionary<string, (string, string?, int?, string)>(StringComparer.OrdinalIgnoreCase)
        {
            ["ADESPAX"]           = (Arsenal, "A", 0, "A Despax"),
            ["MICHELDESPAX"]      = (Arsenal, "A", 0, "A Despax"),
            ["BHEBRAUD"]          = (Arsenal, "B", 0, "B Hébraud"),
            ["PIERREHEBRAUD"]     = (Arsenal, "B", 0, "B Hébraud"),
            ["CMONTANE"]          = (Arsenal, "C", 0, "C Montané"),
            ["MONTANEDELAROQUE"]  = (Arsenal, "C", 0, "C Montané"),
            ["DPRAYNAUD"]         = (Arsenal, "D", 0, "D P. Raynaud"),
            ["PIERRERAYNAUD"]     = (Arsenal, "D", 0, "D P. Raynaud"),
            ["EMAURY"]            = (Arsenal, "E", 0, "E Maury"),
            ["JACQUESMAURY"]      = (Arsenal, "E", 0, "E Maury"),
            ["FDAUVILLIER"]       = (Arsenal, "F", 0, "F Dauvillier"),
            ["JEANDAUVILLIER"]    = (Arsenal, "F", 0, "F Dauvillier"),
            ["GOURLIAC"]          = (Arsenal, "G", 0, "G Ourliac"),
            ["PAULOURLIAC"]       = (Arsenal, "G", 0, "G Ourliac"),
            ["H"]                 = (Arsenal, "H", 0, "H"),
            ["IMESTRE"]           = (Arsenal, "I", 0, "I Mestre"),
            ["ACHILLEMESTRE"]     = (Arsenal, "I", 0, "I Mestre"),

            ["REMPART1"]     = (Arsenal, "Rempart", 0, "Rempart 1"),
            ["REMPART3"]     = (Arsenal, "Rempart", 0, "Rempart 3"),


            ["DUPEYROUX"]    = (AnciennesFacultes, "A", 0, "Dupeyroux"),
            ["COUZINET"]     = (AnciennesFacultes, "B", 0, "Couzinet"),
            ["BOYER"]        = (AnciennesFacultes, "B", 0, "Boyer"),
            ["MARSAN"]       = (AnciennesFacultes, "B", 0, "Marsan"),
            ["V"]            = (AnciennesFacultes, "C", 0, "V"),
            ["CUJAS"]        = (AnciennesFacultes, "D", 0, "Cujas"),

            ["JAURES"]       = (AnciennesFacultes, "Sciences Po", 3, "Jaurès"),
            ["MONTESQUIEU"]  = (AnciennesFacultes, "Sciences Po", 3, "Montesquieu"),
            ["HERITIER"]     = (AnciennesFacultes, "Sciences Po", 3, "Héritier"),

            ["GUYISAAC"]   = (Manufacture, "I", 0, "Guy-Isaac"),
            ["COLLOQUES"]  = (Manufacture, "I", 0, "Colloques"),
        };

    public static Campus? FindByName(string name) =>
        Campuses.FirstOrDefault(c => c.Name == name);
}
