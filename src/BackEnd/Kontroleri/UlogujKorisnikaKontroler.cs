using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using Microsoft.AspNetCore.Http.HttpResults;
using Backend.Helper;

namespace Kontroleri
{
    [ApiController]
    [Route("api/UlogujKorisnika")]

    public class LogovanjeKontroler : ControllerBase
    {

        [HttpPost]

        public IActionResult UlogujKorisnika([FromBody] Korisnik korisnik)
        {
            bool pomocna = KonekcijaiRadSaBazom.UlogujKorisnika(korisnik);

            if (!pomocna)
            {
                return StatusCode(409, "Korisnik ne postoji");

            }

            return Ok("Korisnik uspesno ulogovan");
        }
    }
}

