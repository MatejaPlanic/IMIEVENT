using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/UpdateKorisnika")]
    public class UpdateKorisnika : ControllerBase
    {
        [Authorize]
        [HttpPut]
        public IActionResult IzmeniProfil([FromBody] Korisnik noviKorisnik)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            Console.WriteLine(noviKorisnik?.Slika);
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");
            if (!string.IsNullOrEmpty(noviKorisnik?.SlikaBase64))
            noviKorisnik.Slika = Convert.FromBase64String(noviKorisnik.SlikaBase64);

            bool izmenjeno = KonekcijaiRadSaBazom.IzmeniKorisnika(username, noviKorisnik);

            if (izmenjeno)
                return Ok("Podaci su uspesno izmenjeni.");
            else
                return BadRequest("Nije bilo izmena ili korisnik nije pronadjen.");
        }
    }
}