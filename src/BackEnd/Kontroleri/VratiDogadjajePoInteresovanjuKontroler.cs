using BackEnd.DTO;
using BackEnd.Services;
using DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


namespace Kontroleri
{
    [ApiController]
    [Route("api/VratiPoIneresovanjima")]
    public class VratiDogadjajePoInteresovanjuKontroler : ControllerBase
    {
        private readonly DogadjajService _dogadjajService;

        public VratiDogadjajePoInteresovanjuKontroler(DogadjajService dogadjajService)
        {
            _dogadjajService = dogadjajService;
        }

        [HttpPost]
        [Authorize]
        public ActionResult<List<Dogadjaj>> VratiPoInteresovanjima([FromBody] InteresovanjaRequestDTO zahtev)
        {
            if (zahtev == null || zahtev.Interesovanja == null || !zahtev.Interesovanja.Any())
                return BadRequest("Lista interesovanja je prazna.");

            var dogadjaji = _dogadjajService.VratiPoInteresovanjimaAsync(zahtev.Interesovanja);
            return Ok(dogadjaji);
        }
    }
}
