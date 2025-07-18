using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using Microsoft.AspNetCore.Http.HttpResults;
using Backend.Helper;
using DTO.Korisnik;

namespace Kontroleri
{
    [ApiController]
    [Route("api/RegistrujKorisnika")]

    public class RegistracijaKontroler : ControllerBase
    {
        private readonly AuthHelper _authHelper;

        public RegistracijaKontroler(AuthHelper authHelper)
        {
            _authHelper = authHelper;
        }

        [HttpPost]

        public IActionResult RegistrujKorisnika([FromBody] Korisnik korisnik)
        {
            korisnik.BrojKreiranihDogadjaja = 0;
            korisnik.BrojZapracenihKorisnika = 0;
            korisnik.BrojKreiranihResursa = 0;
            korisnik.BrojPosecenihDogadjaja = 0;
            Korisnik? pomocna = KonekcijaiRadSaBazom.RegistrujKorisnika(korisnik);
            if (pomocna == null)
            {
                return StatusCode(409,"Korisnik vec postoji");

            }

            string token = _authHelper.GenerateJWTToken(pomocna);

            return Ok(new {token});
        }
    }
}

