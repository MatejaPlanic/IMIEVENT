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
        private readonly IWebHostEnvironment _env;

        public ProfilController(ProfilService profilService, IWebHostEnvironment env)
        {
            _profilService = profilService;
            _env = env;
        }

        // ✅ Vrati profil po korisničkom ID-ju
        [HttpGet("{korisnikId}")]
        public async Task<IActionResult> VratiProfil(string korisnikId)
        {
            var profil = await _profilService.VratiPoKorisnikId(korisnikId);
            if (profil == null)
                return NotFound();

            return Ok(profil);
        }

        // ✅ Kreiraj novi profil
        [HttpPost]
        public async Task<IActionResult> KreirajProfil([FromBody] Profil profil)
        {
            var postojeci = await _profilService.VratiPoKorisnikId(profil.KorisnikId!);
            if (postojeci != null)
                return BadRequest("Profil već postoji.");

            await _profilService.KreirajProfil(profil);
            return Ok(new { poruka = "Profil uspešno kreiran." });
        }

        // ✅ Izmeni postojeći profil
        [HttpPut("{korisnikId}")]
        public async Task<IActionResult> IzmeniProfil(string korisnikId, [FromBody] Profil noviProfil)
        {
            noviProfil.KorisnikId = korisnikId;
            await _profilService.IzmeniProfil(korisnikId, noviProfil);
            return Ok(new { poruka = "Profil uspešno ažuriran." });
        }

        // ✅ Upload slike profila
        [HttpPost("upload-sliku")]
        public async Task<IActionResult> UploadSlike([FromForm] IFormFile slika)
        {
            if (slika == null || slika.Length == 0)
                return BadRequest("Slika nije poslata.");

            var folder = Path.Combine(_env.WebRootPath ?? "wwwroot", "slikeProfila");
            if (!Directory.Exists(folder))
                Directory.CreateDirectory(folder);

            var fileName = $"{Guid.NewGuid()}_{slika.FileName}";
            var path = Path.Combine(folder, fileName);

            using (var stream = new FileStream(path, FileMode.Create))
            {
                await slika.CopyToAsync(stream);
            }

            var url = $"/slikeProfila/{fileName}";
            return Ok(new { putanja = url });
        }
    }
}
