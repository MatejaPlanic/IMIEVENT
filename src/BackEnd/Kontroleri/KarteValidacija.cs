using DTO.Korisnik;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/karte")]
    public class KarteValidacija : Controller
    {
        private static MongoClient _client = new MongoClient("mongodb://localhost:27017/");
        private static IMongoDatabase baza = _client.GetDatabase("Organizacija");
        private static IMongoCollection<Korisnik> kolekcijaKorisnika = baza.GetCollection<Korisnik>("Korisnik");
        [HttpGet("validate/{kartaId}")]
        public async Task<IActionResult> Index(string kartaId)
        {
            // 1. Pronađi korisnika koji ima tu kartu
            var filter = Builders<Korisnik>.Filter.ElemMatch(
                k => k.NizKupljenihKarata,
                kk => kk.id == kartaId
            );

            var korisnik =await kolekcijaKorisnika.Find(filter).FirstOrDefaultAsync();
            if (korisnik == null)
            {
                return NotFound(new { message = "Karta nije pronađena." });
            }

            // 2. Pronađi kartu
            var karta = korisnik?.NizKupljenihKarata?.FirstOrDefault(k => k.id == kartaId);
            if (karta == null)
            {
                return NotFound(new { message = "Karta nije pronađena." });
            }

            // 3. Provera da li je već skenirana za današnji datum
            var danas = DateTime.Today;

            var sesija = karta?.sesije?.FirstOrDefault(s =>
            {
                if (!DateTime.TryParse(s.datumPocetka, out var pocetak)) return false;
                if (!DateTime.TryParse(s.datumKraja, out var kraj)) return false;

                return pocetak.Date <= danas && danas <= kraj.Date;
            });

            if (sesija == null)
            {
                return BadRequest(new { message = "Karta nije validna za današnji datum." });
            }

            if (sesija.skenirano==true)
            {
                return BadRequest(new { message = "Karta je već iskorišćena danas." });
            }

            // 4. Označi kao skenirana
            sesija.skenirano = true;

            // Update u bazi (zamena cele liste karata kod korisnika)
            var update = Builders<Korisnik>.Update.Set(k => k.NizKupljenihKarata, korisnik.NizKupljenihKarata);
            await kolekcijaKorisnika.UpdateOneAsync(filter, update);

            return Ok(new { message = "Karta je uspešno validirana.", kartaId = karta.id });
        }
    }
}
