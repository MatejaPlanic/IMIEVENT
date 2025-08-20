using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using Microsoft.AspNetCore.Http.HttpResults;
using Backend.Helper;
using DTO.Korisnik;

namespace Kontroleri
{
    [ApiController]
    [Route("api/UlogujKorisnika")]

    public class LogovanjeKontroler : ControllerBase
    {
        private readonly AuthHelper _authHelper;

        public LogovanjeKontroler(AuthHelper authHelper)
        {
            _authHelper = authHelper;
        }

        [HttpPost]

        public IActionResult UlogujKorisnika([FromBody] Korisnik korisnik)
        {
            Korisnik? pomocna = KonekcijaiRadSaBazom.UlogujKorisnika(korisnik);

            if (pomocna == null)
            {
                return StatusCode(409, "Korisnik ne postoji");

            }
            if(pomocna.Verifikovan == false)
            {
                return StatusCode(410, "Korisnik nije verifikovan");
            }

            string token = _authHelper.GenerateJWTToken(pomocna);

            return Ok(new { token });
        }
    }
}

