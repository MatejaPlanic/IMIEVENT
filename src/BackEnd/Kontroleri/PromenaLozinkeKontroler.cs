using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.Serialization.Serializers;
using MongoDB.Driver;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class PromenaLozinkeKontroler : ControllerBase
    {
        private readonly IMongoCollection<Korisnik> _korisnici;

        public PromenaLozinkeKontroler()
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var database = client.GetDatabase("Organizacija");
            _korisnici = database.GetCollection<Korisnik>("Korisnik");
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> PromeniLozinku([FromBody] PromenaLozinkeDTO dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();

            var korisnik = await _korisnici.Find(k => k.Id == userId).FirstOrDefaultAsync();
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            if (!string.IsNullOrEmpty(dto.StaraLozinka) && !BCrypt.Net.BCrypt.Verify(dto.StaraLozinka, korisnik.Sifra))
                return BadRequest("Stara lozinka nije tačna.");

            if ((!string.IsNullOrEmpty(dto.NovaLozinka) && !string.IsNullOrEmpty(dto.PonovljenaLozinka)) && dto.NovaLozinka != dto.PonovljenaLozinka)
            {
                return BadRequest("Nova lozinka i ponovljena lozinka se ne podudaraju.");
            }

            if (!string.IsNullOrEmpty(dto.NoviUsername) && korisnik.Username != dto.NoviUsername)
            {
                var korisnikSaIstimUsername = await _korisnici.Find(k => k.Username == dto.NoviUsername).FirstOrDefaultAsync();
                if (korisnikSaIstimUsername != null)
                {
                    return BadRequest("Korisničko ime je već zauzeto.");
                }

                korisnik.Username = dto.NoviUsername;
            }

            korisnik.Sifra = BCrypt.Net.BCrypt.HashPassword(dto.NovaLozinka);
            await _korisnici.ReplaceOneAsync(k => k.Id == korisnik.Id, korisnik);

            return Ok("Podaci uspešno promenjeni.");
        }
    }
}
