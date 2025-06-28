using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Kontroleri
{
    [ApiController]
    [Route("api/UlogujKorisnika")]

    public class LogovanjeKontroler : ControllerBase
    {

        [HttpPost]

        public IActionResult UlogujKorisnika([FromBody] Korisnik korisnik)
        {
            Korisnik pomocna = KonekcijaiRadSaBazom.UlogujKorisnika(korisnik);

            if (pomocna == null)
            {
                return StatusCode(409, "Korisnik ne postoji");

            }

            return Ok("Korisnik uspesno ulogovan");
        }
    }
}

