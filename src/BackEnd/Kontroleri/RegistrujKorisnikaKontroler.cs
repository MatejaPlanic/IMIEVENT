using Microsoft.AspNetCore.Mvc;
using DTO.Korisnik;
using Backend.Helper;
using RadSaBazom;
using MongoDB.Driver;

namespace Kontroleri
{
    [ApiController]
    [Route("api/RegistrujKorisnika")]
    public class RegistracijaKontroler : ControllerBase
    {
        private readonly AuthHelper _authHelper;
        private readonly EmailService _emailService;
        private static MongoClient _client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
        private static IMongoDatabase baza = _client.GetDatabase("Organizacija");
        private static IMongoCollection<Korisnik> kolekcijaKorisnika = baza.GetCollection<Korisnik>("Korisnik");


        public RegistracijaKontroler(AuthHelper authHelper, EmailService emailService)
        {
            _authHelper = authHelper;
            _emailService = emailService;

        }

        [HttpPost]
        public async Task<IActionResult> RegistrujKorisnika([FromBody] Korisnik korisnik)
        {
            korisnik.BrojKreiranihDogadjaja = 0;
            korisnik.BrojZapracenihKorisnika = 0;
            korisnik.BrojKreiranihResursa = 0;
            korisnik.BrojPosecenihDogadjaja = 0;

            Korisnik? pomocna = KonekcijaiRadSaBazom.RegistrujKorisnika(korisnik);
            if (pomocna == null)
                return StatusCode(409, "Korisnik već postoji");

            string token = _authHelper.GenerateJWTToken(pomocna);

            var verifyUrl = $"http://softeng.pmf.kg.ac.rs:11032/verify/{korisnik.VerifikacioniToken}";
            await _emailService.SendEmailAsync(
                korisnik.Email,
                "Verifikacija naloga",
                $"Klikni ovde da verifikuješ nalog: <a href='{verifyUrl}'>Verifikuj</a>"
            );

            return Ok(new { token });
        }

        [HttpGet("verify/{token}")]
        public async Task<IActionResult> Verify(string token)
        {
            var korisnik = await kolekcijaKorisnika
                .Find(u => u.VerifikacioniToken == token)
                .FirstOrDefaultAsync();

            if (korisnik == null)
                return BadRequest("Nevažeći verifikacioni link.");

            if (korisnik.Verifikovan == true)
                return Ok("Nalog je već verifikovan.");

            var update = Builders<Korisnik>.Update
                .Set(u => u.Verifikovan, true)
                .Set(u => u.VerifikacioniToken, null); // obriši token da ne može opet

            await kolekcijaKorisnika.UpdateOneAsync(u => u.Id == korisnik.Id, update);

            return Ok("Uspešno ste se verifikovali.");
        }
    }
}
