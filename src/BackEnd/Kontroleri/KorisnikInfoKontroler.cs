using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Kontroleri
{
    [ApiController]
    [Route("api/DajKorisnika")]

    public class InfoKontroler : ControllerBase
    {
        [HttpGet]
        [Authorize]
        public IActionResult KorisnikInfo()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;

            if (string.IsNullOrEmpty(username))
                return BadRequest("Username claim nije pronadjen u tokenu.");

            var kor = KonekcijaiRadSaBazom.DajKorisnika(username);

            if (kor == null)
                return NotFound("Korisnik nije pronadjen.");

            kor.SlikaBase64 = kor.Slika != null ? Convert.ToBase64String(kor.Slika) : null;
            
            return Ok(kor);
        }

        [HttpGet("po-id/{id}")]
        [Authorize]
        public IActionResult DajKorisnikaPoId(string id)
        {
            var kor = KonekcijaiRadSaBazom.DajKorisnikaPoId(id);

            if (kor == null)
                return NotFound("Korisnik nije pronađen.");

            kor.Sifra = null;
            kor.SlikaBase64 = kor.Slika != null ? Convert.ToBase64String(kor.Slika) : null;

            return Ok(kor);
        }


    }
}
