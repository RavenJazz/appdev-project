using GovernmentWebsite.Models;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace GovernmentWebsite.Controllers
{
    public class HomeController : Controller
    {
        // Citizen dashboard: request tracker, Digital ID and the service catalog
        public IActionResult Index()
        {
            return View();
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }

        // Target of UseStatusCodePagesWithReExecute (404 and other HTTP error codes)
        [Route("Home/Status")]
        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Status(int code = 404)
        {
            ViewData["Code"] = code;
            return View("StatusPage");
        }
    }
}
