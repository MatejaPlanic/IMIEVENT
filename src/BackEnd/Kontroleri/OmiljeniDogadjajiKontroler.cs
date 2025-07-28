using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OmiljeniDogadjajiKontroler : ControllerBase
    {
        private  IMongoCollection<Dogadjaj>? _dogadjaji;
        

        [HttpPost("Dodaj")]
        public IActionResult DodajOmiljeni([FromQuery] string dogadjajId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");
            Console.WriteLine(korisnik);
            korisnik.OmiljeniDogadjaji ??= new List<string>();
            if (!korisnik.OmiljeniDogadjaji.Contains(dogadjajId))
                korisnik.OmiljeniDogadjaji.Add(dogadjajId);

            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            return Ok("Događaj dodat u omiljene.");
        }
        [HttpDelete("UkloniOmiljeni")]
        public IActionResult UkloniOmiljeni([FromQuery] string dogadjajId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            if (korisnik.OmiljeniDogadjaji != null && korisnik.OmiljeniDogadjaji.Contains(dogadjajId))
                korisnik.OmiljeniDogadjaji.Remove(dogadjajId);

            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            return Ok("Događaj uklonjen iz omiljenih.");
        }

        [HttpGet("VratiOmiljene")]
        public IActionResult VratiOmiljene()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            return Ok(korisnik.OmiljeniDogadjaji ?? new List<string>());
        }

        [HttpPost("VratiOmiljeneDogadjaje")]
        public IActionResult VratiOmiljeneDogadjaje()
        {
            var client = new MongoClient("mongodb://localhost:27017/");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");

            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            var omiljeniIdjevi = korisnik.OmiljeniDogadjaji ?? new List<string>();
            if (!omiljeniIdjevi.Any())
                return Ok(new List<DogadjajPreview>());

            var filter = Builders<Dogadjaj>.Filter.In(d => d.Id, omiljeniIdjevi);
            var omiljeniDogadjaji = _dogadjaji.Find(filter).ToList();

            var previewLista = omiljeniDogadjaji.Select(d => new DogadjajPreview
            {
                Id = d.Id,
                Naziv = d.Naziv,
                Lokacija = d.Lokacija,
                Sesija = d.Sesije?.FirstOrDefault(),
                Kategorija = d.Kategorije?.FirstOrDefault() ?? d.Kategorija?.FirstOrDefault(),
                Karta = d.Karte?.FirstOrDefault(),
                Slika = d.Slike?.FirstOrDefault()
            }).ToList();

            return Ok(previewLista);
        }

    }
}