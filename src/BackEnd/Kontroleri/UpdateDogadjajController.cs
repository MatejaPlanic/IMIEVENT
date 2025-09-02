using Microsoft.AspNetCore.Mvc;
using BackEnd.DTO;
using BackEnd.Services;
using Microsoft.AspNetCore.Authorization;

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

        public class ObrisiDogadjajRequest
        {
            public string IdDogadjaja { get; set; } = string.Empty;
        }


        [Authorize]
        [HttpPost("obrisi")]
        public async Task<IActionResult> ObrisiDogadjajBody([FromBody] ObrisiDogadjajRequest req)
        {
            if (req == null || string.IsNullOrWhiteSpace(req.IdDogadjaja))
                return BadRequest("Nedostaje idDogadjaja.");

            var uspesno = await _dogadjajService.ObrisiDogadjajAsync(req.IdDogadjaja);
            if (!uspesno)
                return NotFound("Događaj nije pronađen ili nije obrisan.");

            return Ok(new { poruka = "Događaj uspešno obrisan.", id = req.IdDogadjaja });
        }


    }
}
