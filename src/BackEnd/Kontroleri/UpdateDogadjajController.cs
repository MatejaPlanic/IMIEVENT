using Microsoft.AspNetCore.Mvc;
using BackEnd.DTO;
using BackEnd.Services;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/dogadjaj")]
    public class UpdateDogadjajController : ControllerBase
    {
        private readonly DogadjajService _dogadjajService;

        public UpdateDogadjajController()
        {
            _dogadjajService = new DogadjajService();
        }

        // PUT api/dogadjaj
        [HttpPut]
        public async Task<IActionResult> AzurirajDogadjaj([FromBody] Dogadjaj dogadjaj)
        {
            if (dogadjaj == null || string.IsNullOrWhiteSpace(dogadjaj.Id))
                return BadRequest("Nedostaje Id događaja ili telo zahteva.");

            var uspesno = await _dogadjajService.AzurirajDogadjaj(dogadjaj);
            if (!uspesno)
                return NotFound("Događaj nije pronađen ili nije ažuriran.");

            return Ok(new { poruka = "Događaj uspešno ažuriran.", id = dogadjaj.Id });
        }

        
    }
}
