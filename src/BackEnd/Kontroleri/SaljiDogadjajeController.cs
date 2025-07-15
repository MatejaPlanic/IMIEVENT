using Microsoft.AspNetCore.Mvc;
using BackEnd.Services;
using BackEnd.DTO;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class SaljiDogadjajeController : ControllerBase
    {
        private readonly DogadjajService _dogadjajService;

        public SaljiDogadjajeController(DogadjajService dogadjajService)
        {
            _dogadjajService = dogadjajService;
        }

        // GET: api/SaljiDogadjaje/svi
        [HttpGet("svi")]
        public async Task<IActionResult> VratiSveDogadjaje()
        {
            var svi = await _dogadjajService.VratiDogadjajeFiltrirano(new DogadjajFilter());
            return Ok(svi);
        }

        // POST: api/SaljiDogadjaje/filtrirani
        [HttpPost("filtrirani")]
        public async Task<IActionResult> VratiFiltriraneDogadjaje([FromBody] DogadjajFilter filter)
        {
            var rezultat = await _dogadjajService.VratiDogadjajeFiltrirano(filter);
            return Ok(rezultat);
        }
    }
}
