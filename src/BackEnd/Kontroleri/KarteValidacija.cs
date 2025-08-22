using DTO.Korisnik;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/karte")]
    public class KarteValidacija : Controller
    {
        private static MongoClient _client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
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

            var korisnik = await kolekcijaKorisnika.Find(filter).FirstOrDefaultAsync();
            if (korisnik == null)
            {
                return Redirect("http://softeng.pmf.kg.ac.rs:11032/validate/error?msg=notfound");
            }

            // 2. Pronađi kartu
            var karta = korisnik?.NizKupljenihKarata?.FirstOrDefault(k => k.id == kartaId);
            if (karta == null)
            {
                return Redirect("http://softeng.pmf.kg.ac.rs:11032/validate/error?msg=notfound");
            }

            // 3. Provera da li je validna za danas
            var danas = DateTime.Today;
            var sesija = karta?.sesije?.FirstOrDefault(s =>
            {
                if (!DateTime.TryParse(s.datumPocetka, out var pocetak)) return false;
                if (!DateTime.TryParse(s.datumKraja, out var kraj)) return false;
                return pocetak.Date <= danas && danas <= kraj.Date;
            });

            if (sesija == null)
            {
                return Redirect("http://softeng.pmf.kg.ac.rs:11032/validate/error?msg=invalid");
            }

            if (sesija.skenirano == true)
            {
                return Redirect("http://softeng.pmf.kg.ac.rs:11032/validate/error?msg=used");
            }

            // 4. Označi kao skenirana
            sesija.skenirano = true;
            var update = Builders<Korisnik>.Update.Set(k => k.NizKupljenihKarata, korisnik.NizKupljenihKarata);
            await kolekcijaKorisnika.UpdateOneAsync(filter, update);

            // ✅ uspešno
            return Redirect("http://softeng.pmf.kg.ac.rs:11032/validate/success");
        }
    }
}
