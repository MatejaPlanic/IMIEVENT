using Microsoft.AspNetCore.Mvc;
using BackEnd.Services;
using BackEnd.DTO;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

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
        // POST: api/SaljiDogadjaje/filtrirani
        [HttpPost("filtrirani")]
        public async Task<IActionResult> VratiFiltriraneDogadjaje([FromBody] DogadjajFilter filter)
        {
            var userId = "";
            if (User.Identity?.IsAuthenticated == true)
            {
                userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            }

            filter.korisnikId = userId;

            var (dogadjaji, hasNextPage) = await _dogadjajService.VratiDogadjajeFiltrirano(filter);

            return Ok(new
            {
                dogadjaji,
                hasNextPage
            });
        }
    }
}
