using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class KorisnikPreviewKontroler : ControllerBase
    {
        private readonly IMongoCollection<Korisnik> _korisnici;

        public KorisnikPreviewKontroler()
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var db = client.GetDatabase("Organizacija");
            _korisnici = db.GetCollection<Korisnik>("Korisnik");
        }

        [HttpPost("vrati-previews")]
        public async Task<IActionResult> VratiPreviewZaIdjeve([FromBody] IdsRequest req)
        {
            if (req?.Ids == null || req.Ids.Count == 0)
                return BadRequest("Lista ID-jeva je prazna.");

            var filter = Builders<Korisnik>.Filter.In(k => k.Id, req.Ids);
            var lista = await _korisnici.Find(filter).ToListAsync();

            var rezultat = lista.Select(k => new KorisnikPreviewDTO
            {
                Id = k.Id!,
                Username = k.Username,
                Ime = k.Ime,
                Prezime = k.Prezime,
                SlikaBase64 = k.Slika != null ? Convert.ToBase64String(k.Slika) : null
            }).ToList();

            return Ok(rezultat);
        }
    }
}
