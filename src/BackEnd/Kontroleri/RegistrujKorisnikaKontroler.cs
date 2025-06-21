using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Kontroleri
{
    [ApiController]
    [Route("api/RegistrujKorisnika")]

    public class RegistracijaKontroler : ControllerBase
    {
        [HttpPost]

        public IActionResult RegistrujKorisnika([FromBody] Korisnik korisnik)
        {
            bool pomocna = KonekcijaiRadSaBazom.RegistrujKorisnika(korisnik);

            if (!pomocna)
            {
                return StatusCode(409,"Korisnik sa zadatim korisnickim imenom vec postoji");

            }

            return Ok("Korisnik uspesno dodat");
        }
    }
}

