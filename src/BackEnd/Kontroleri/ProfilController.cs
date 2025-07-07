using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using BackEnd.Services;

namespace BackEnd.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProfilController : ControllerBase
    {
        private readonly ProfilService _profilService;

        public ProfilController(ProfilService profilService)
        {
            _profilService = profilService;
        }

        // GET /api/Profil/{korisnikId}
        [HttpGet("{korisnikId}")]
        public async Task<IActionResult> VratiProfil(string korisnikId)
        {
            var profil = await _profilService.VratiPoKorisnikId(korisnikId);
            if (profil == null)
                return NotFound();

            return Ok(profil);
        }

        // POST /api/Profil
        [HttpPost]
        public async Task<IActionResult> KreirajProfil([FromBody] Profil profil)
        {
            var postojeci = await _profilService.VratiPoKorisnikId(profil.KorisnikId!);
            if (postojeci != null)
                return BadRequest("Profil već postoji.");

            await _profilService.KreirajProfil(profil);
            return Ok(new { poruka = "Profil uspešno kreiran." });
        }

        // PUT /api/Profil/{korisnikId}
        [HttpPut("{korisnikId}")]
        public async Task<IActionResult> IzmeniProfil(string korisnikId, [FromBody] Profil noviProfil)
        {
            noviProfil.KorisnikId = korisnikId;
            await _profilService.IzmeniProfil(korisnikId, noviProfil);
            return Ok(new { poruka = "Profil uspešno ažuriran." });
        }
    }
}
