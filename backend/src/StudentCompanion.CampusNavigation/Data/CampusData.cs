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
    /// Named amphitheatres found on the campus maps, keyed by an accent-stripped
    /// upper-case name with non-alphanumeric characters removed (so "MICHELDESPAX"
    /// matches "Michel-Despax" and "DPRAYNAUD" matches "D P.RAYNAUD"). The
    /// optional <c>Building</c> is set when the amphi sits in a building that
    /// the parser also recognises by code prefix (e.g. the Rempart building
    /// shares "R" room codes with these amphis).
    /// </summary>
    public static readonly IReadOnlyDictionary<string, (string Campus, string? Building, string DisplayName)> AmphiByName =
        new Dictionary<string, (string, string?, string)>(StringComparer.OrdinalIgnoreCase)
        {
            // ── Arsenal: amphis A-I each sit in their own lettered wing on the
            //    main Arsenal building (per campus map). Each entry has two
            //    accepted aliases — the ADE-style short form ("A DESPAX") and
            //    the full historical name ("Michel-Despax").
            ["ADESPAX"]           = (Arsenal, "A", "A Despax"),
            ["MICHELDESPAX"]      = (Arsenal, "A", "A Despax"),
            ["BHEBRAUD"]          = (Arsenal, "B", "B Hébraud"),
            ["PIERREHEBRAUD"]     = (Arsenal, "B", "B Hébraud"),
            ["CMONTANE"]          = (Arsenal, "C", "C Montané"),
            ["MONTANEDELAROQUE"]  = (Arsenal, "C", "C Montané"),
            ["DPRAYNAUD"]         = (Arsenal, "D", "D P. Raynaud"),
            ["PIERRERAYNAUD"]     = (Arsenal, "D", "D P. Raynaud"),
            ["EMAURY"]            = (Arsenal, "E", "E Maury"),
            ["JACQUESMAURY"]      = (Arsenal, "E", "E Maury"),
            ["FDAUVILLIER"]       = (Arsenal, "F", "F Dauvillier"),
            ["JEANDAUVILLIER"]    = (Arsenal, "F", "F Dauvillier"),
            ["GOURLIAC"]          = (Arsenal, "G", "G Ourliac"),
            ["PAULOURLIAC"]       = (Arsenal, "G", "G Ourliac"),
            ["H"]                 = (Arsenal, "H", "H"),
            ["IMESTRE"]           = (Arsenal, "I", "I Mestre"),
            ["ACHILLEMESTRE"]     = (Arsenal, "I", "I Mestre"),

            // ── Arsenal / Rempart wing — separate building on the east side of
            //    the Arsenal site that owns the "R###" room codes.
            ["REMPART1"]     = (Arsenal, "Rempart", "Rempart 1"),
            ["REMPART3"]     = (Arsenal, "Rempart", "Rempart 3"),

            // ── Anciennes Facultés (main site) — amphis sit in lettered wings A-D.
            ["DUPEYROUX"]    = (AnciennesFacultes, "A", "Dupeyroux"),
            ["COUZINET"]     = (AnciennesFacultes, "B", "Couzinet"),
            ["BOYER"]        = (AnciennesFacultes, "B", "Boyer"),
            ["MARSAN"]       = (AnciennesFacultes, "B", "Marsan"),
            ["V"]            = (AnciennesFacultes, "C", "V"),
            ["CUJAS"]        = (AnciennesFacultes, "D", "Cujas"),

            // ── Anciennes Facultés / Sciences Po building (wing E, 3rd floor) —
            //    the historic Sciences Po block, same building as "PC###" rooms.
            ["JAURES"]       = (AnciennesFacultes, "Sciences Po", "Jaurès"),
            ["MONTESQUIEU"]  = (AnciennesFacultes, "Sciences Po", "Montesquieu"),
            ["HERITIER"]     = (AnciennesFacultes, "Sciences Po", "Héritier"),

            // ── Manufacture des Tabacs — Guy-Isaac / Colloques are aliases for
            //    the same amphi in building I (2nd floor).
            ["GUYISAAC"]   = (Manufacture, "I", "Guy-Isaac"),
            ["COLLOQUES"]  = (Manufacture, "I", "Colloques"),
        };

    public static Campus? FindByName(string name) =>
        Campuses.FirstOrDefault(c => c.Name == name);
}
