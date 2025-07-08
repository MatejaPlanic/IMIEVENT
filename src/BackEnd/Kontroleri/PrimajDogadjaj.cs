using BackEnd.DTO;
using BackEnd.Services;
using Microsoft.AspNetCore.Mvc;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class PrimajDogadjaj : Controller
    {
        private readonly DogadjajService _dogadjajService;

        public PrimajDogadjaj(DogadjajService service)
        {
            _dogadjajService = service;
        }

        [HttpPost]
        public async Task<IActionResult> KreirajDogadjaj([FromBody] Dogadjaj dogadjaj)
        {
            await _dogadjajService.KreirajDogadjaj(dogadjaj);
            return Ok(new { poruka = "Događaj uspešno kreiran." });
        }
    }
}
