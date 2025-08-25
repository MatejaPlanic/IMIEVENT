using BackEnd.DTO;
using BackEnd.Services;
using DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


namespace Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class VratiDogadjajePoInteresovanjuKontroler : ControllerBase
    {
        private readonly DogadjajService _dogadjajService;

        public VratiDogadjajePoInteresovanjuKontroler(DogadjajService dogadjajService)
        {
            _dogadjajService = dogadjajService;
        }

        [HttpPost]
        [Authorize]
        public ActionResult<List<Dogadjaj>> VratiPoInteresovanjima([FromBody] InteresovanjaRequest zahtev)
        {
            if (zahtev == null || zahtev.Interesovanja == null || !zahtev.Interesovanja.Any())
                return BadRequest("Lista interesovanja je prazna.");

            var dogadjaji = _dogadjajService.VratiPoInteresovanjima(zahtev.Interesovanja);
            return Ok(dogadjaji);
        }
    }
}
