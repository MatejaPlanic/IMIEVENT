using BackEnd.Services;
using Microsoft.AspNetCore.Mvc;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class SaljiSveDogadjajeController : Controller
    {
        private readonly DogadjajService _dogadjajService;
        public SaljiSveDogadjajeController(DogadjajService service)
        {
            _dogadjajService = service;
        }

        [HttpGet]
        public async Task<IActionResult> VratiSve()
        {
            var lista = await _dogadjajService.VratiSveDogadjaje();
            return Ok(lista);
        }
    }
}
