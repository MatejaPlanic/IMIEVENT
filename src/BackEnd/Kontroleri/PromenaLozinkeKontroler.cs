using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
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
            var client = new MongoClient("mongodb://localhost:27017");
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

            if (!BCrypt.Net.BCrypt.Verify(dto.StaraLozinka, korisnik.Sifra))
                return BadRequest("Stara lozinka nije tačna.");

            korisnik.Sifra = BCrypt.Net.BCrypt.HashPassword(dto.NovaLozinka);
            await _korisnici.ReplaceOneAsync(k => k.Id == korisnik.Id, korisnik);

            return Ok("Lozinka uspešno promenjena.");
        }
    }
}
