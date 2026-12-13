using GovernmentWebsite.Models;
using Microsoft.AspNetCore.Mvc;

namespace GovernmentWebsite.Controllers;

/// <summary>Application form pages. One view serves every service; the fields come from <see cref="ServiceCatalog"/>.</summary>
public class ServicesController : Controller
{
    // GET /apply/barangay-clearance
    [HttpGet("apply/{slug}")]
    public IActionResult Apply(string slug)
    {
        var service = ServiceCatalog.FindBySlug(slug);
        if (service is null)
        {
            return NotFound();
        }

        return View(service);
    }
}
