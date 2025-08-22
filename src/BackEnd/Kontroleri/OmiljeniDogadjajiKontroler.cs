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
    [Route("api/OmiljeniDogadjaji")]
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

        [HttpGet("VratiOmiljeneDogadjaje")]
        public IActionResult VratiOmiljeneDogadjaje()
        {
           

            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

       
            var previewLista = KonekcijaiRadSaBazom.OmiljeniDogadjaji(username);

           

            return Ok(previewLista);
        }

    }
}