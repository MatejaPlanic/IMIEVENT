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

            var korisnik = await kolekcijaKorisnika.Find(filter).FirstOrDefaultAsync();
            if (korisnik == null)
            {
                return Redirect("https://tvojfrontend.com/validate/error?msg=notfound");
            }

            // 2. Pronađi kartu
            var karta = korisnik?.NizKupljenihKarata?.FirstOrDefault(k => k.id == kartaId);
            if (karta == null)
            {
                return Redirect("https://tvojfrontend.com/validate/error?msg=notfound");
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
                return Redirect("https://tvojfrontend.com/validate/error?msg=invalid");
            }

            if (sesija.skenirano == true)
            {
                return Redirect("https://tvojfrontend.com/validate/error?msg=used");
            }

            // 4. Označi kao skenirana
            sesija.skenirano = true;
            var update = Builders<Korisnik>.Update.Set(k => k.NizKupljenihKarata, korisnik.NizKupljenihKarata);
            await kolekcijaKorisnika.UpdateOneAsync(filter, update);

            // ✅ uspešno
            return Redirect("https://tvojfrontend.com/validate/success");
        }
    }
}
