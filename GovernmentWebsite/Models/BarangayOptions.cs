namespace GovernmentWebsite.Models;

/// <summary>
/// Barangay identity shown across the portal (header, footer, Digital ID).
/// Bound from the "Barangay" section of appsettings.json, so the real barangay's details
/// can be set in one place without touching any view.
/// </summary>
public sealed class BarangayOptions
{
    public const string SectionName = "Barangay";

    /// <summary>Barangay name without the word "Barangay", e.g. "San Isidro".</summary>
    public string Name { get; set; } = "San Isidro";

    public string CityOrDistrict { get; set; } = "District II, Metro Manila";

    public string Address { get; set; } = "Barangay Hall, J.P. Rizal Avenue";

    public string Hotline { get; set; } = "(02) 8921-4455";

    public string Email { get; set; } = "barangay@example.com";

    public string OfficeHours { get; set; } = "Mon-Fri, 8:00 AM - 5:00 PM";
}
