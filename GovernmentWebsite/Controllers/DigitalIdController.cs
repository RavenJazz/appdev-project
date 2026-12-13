using Microsoft.AspNetCore.Mvc;

namespace GovernmentWebsite.Controllers;

/// <summary>Barangay Digital ID: the resident's ID card and the public QR verification page.</summary>
public class DigitalIdController : Controller
{
    // GET /digital-id
    [HttpGet("digital-id")]
    public IActionResult Index()
    {
        return View();
    }

    // GET /verify  or  /verify/GOV-20261120-ABC123  (the address encoded in the ID's QR code)
    [HttpGet("verify")]
    [HttpGet("verify/{code}")]
    public IActionResult Verify(string? code)
    {
        ViewData["Code"] = code;
        return View();
    }
}
