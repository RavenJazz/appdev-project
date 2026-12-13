using Microsoft.AspNetCore.Mvc;

namespace GovernmentWebsite.Controllers;

/// <summary>Citizen request tracking (look up by reference code, edit details, withdraw).</summary>
public class RequestsController : Controller
{
    // GET /track  or  /track/GOV-20261120-ABC123
    [HttpGet("track")]
    [HttpGet("track/{code}")]
    public IActionResult Track(string? code)
    {
        ViewData["Code"] = code;
        return View();
    }
}
