using BackEnd.Services;
using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class PracenjeKorisnikaKontroler : ControllerBase
    {
        [HttpGet("Zaprati")]
        public IActionResult ZapratiKorisnika([FromQuery] string korisnikZaZapracivanjeId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Vaš nalog nije pronađen.");
            if (korisnik.Id == korisnikZaZapracivanjeId)
                return BadRequest("Ne mozes sam sebe da zapratis alo");
            korisnik.Pracenja ??= new List<string>();
            var korisnik1 = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(korisnikZaZapracivanjeId);
            if (!korisnik.Pracenja.Contains(korisnikZaZapracivanjeId))
            { 
                korisnik.Pracenja.Add(korisnikZaZapracivanjeId);
                if (korisnik1.Pratioci == null)
                {
                    korisnik1.Pratioci = new List<string>();
                }
                korisnik1.Pratioci.Add(korisnik.Id);
                KonekcijaiRadSaBazom.DodajPracenje(korisnik.Id);
                KonekcijaiRadSaBazom.DodajPratioca(korisnikZaZapracivanjeId);
            }
            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            KonekcijaiRadSaBazom.IzmeniKorisnika(korisnik1.Username, korisnik1);
            return Ok("Uspešno ste zapratili korisnika.");
        }

        [HttpDelete("Otprati")]
        public IActionResult OtpratiKorisnika([FromQuery] string korisnikId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            var korisnik1 =KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(korisnikId);
            if (korisnik == null)
                return NotFound("Vaš nalog nije pronađen.");

            if (korisnik.Id == korisnikId)
                return BadRequest("Ne mozes sam sebe da otpratis alo");

            if (korisnik.Pracenja != null && korisnik.Pracenja.Contains(korisnikId))
            {
                korisnik.Pracenja.Remove(korisnikId);
                korisnik1.Pratioci.Remove(korisnik.Id);
                KonekcijaiRadSaBazom.OduzmiPracenje(korisnik.Id);
                KonekcijaiRadSaBazom.OduzmiPratioca(korisnikId);
            }

            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            KonekcijaiRadSaBazom.IzmeniKorisnika(korisnik1.Username, korisnik1);

            return Ok("Uspešno ste otpratili korisnika.");
        }


        [HttpGet("ListaZapracenih")]
        public IActionResult VratiZapracene()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized();

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            var lista = new List<object>();
            if (korisnik.Pracenja != null)
            {
                foreach (var id in korisnik.Pracenja)
                {
                    var k = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(id);
                    if (k != null)
                    {
                        lista.Add(new { id = k.Id, username = k.Username });
                    }
                }
            }

            return Ok(lista);
        }




    }
}