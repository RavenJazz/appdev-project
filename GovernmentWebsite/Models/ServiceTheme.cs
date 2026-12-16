namespace GovernmentWebsite.Models;

/// <summary>
/// Maps a service "tone" (slate / emerald / amber / rose / sky) to Tailwind classes.
/// Class names are written out in full so Tailwind's scanner can find them.
/// </summary>
public static class ServiceTheme
{
    public static string IconTile(string tone) => tone switch
    {
        "emerald" => "bg-emerald-50 text-emerald-800",
        "amber"   => "bg-amber-50 text-amber-800",
        "rose"    => "bg-rose-50 text-rose-700",
        "sky"     => "bg-sky-50 text-sky-700",
        _         => "bg-slate-100 text-slate-800",
    };

    public static string FeeChip(string tone) => tone switch
    {
        "emerald" => "chip-emerald",
        "amber"   => "chip-amber",
        "rose"    => "chip-rose",
        "sky"     => "chip-sky",
        _         => "chip-slate",
    };

    /// <summary>Call-to-action button style used on the service cards (mirrors the Stitch design).</summary>
    public static string CardButton(string tone) => tone switch
    {
        "emerald" => "btn-emerald",
        "rose"    => "btn-danger-outline",
        "amber"   => "btn-secondary",
        "sky"     => "btn-secondary",
        _         => "btn-primary",
    };
}
