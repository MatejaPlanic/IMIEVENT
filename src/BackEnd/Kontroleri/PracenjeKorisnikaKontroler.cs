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
        [HttpPost("Zaprati")]
        public IActionResult ZapratiKorisnika([FromQuery] string korisnikZaZapracivanjeId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Vaš nalog nije pronađen.");

            korisnik.PrijateljiId ??= new List<string>();
            if (!korisnik.PrijateljiId.Contains(korisnikZaZapracivanjeId))
                korisnik.PrijateljiId.Add(korisnikZaZapracivanjeId);

            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            return Ok("Uspešno ste zapratili korisnika.");
        }
    }
}