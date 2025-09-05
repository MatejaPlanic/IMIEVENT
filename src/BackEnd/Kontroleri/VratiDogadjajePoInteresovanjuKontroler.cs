using BackEnd.DTO;
using BackEnd.Services;
using DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;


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
        public async Task<ActionResult<List<Dogadjaj>>> VratiPoInteresovanjima()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            var dogadjaji =await _dogadjajService.VratiPoInteresovanjimaAsync(id);
            return Ok(dogadjaji);
        }
    }
}
