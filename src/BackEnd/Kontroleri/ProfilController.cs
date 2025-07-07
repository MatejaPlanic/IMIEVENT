using Microsoft.AspNetCore.Mvc;

namespace BackEnd.Kontroleri
{
    public class ProfilController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
