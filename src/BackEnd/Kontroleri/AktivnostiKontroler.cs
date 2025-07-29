using BackEnd.DTO;
using DTO.Korisnik;
using DTO.Usluga;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    public class JednaAktinovst
    {
        public string? Tip { get; set; }
        public string? Aktinovst { get; set; }

        public string? datum { get; set; }
    }

        [Route("api/Aktivnost")]
        [ApiController]
        public class DodajAktivnost : ControllerBase
        {
            [HttpPost]
            [Authorize]
            public IActionResult DodajAktivnostJednu([FromBody] JednaAktinovst aktivnost)
            {
                var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                KonekcijaiRadSaBazom.DodajAktivnost(aktivnost.Aktinovst,aktivnost.Tip, aktivnost.datum, id);

                return Ok("Uspesno dodata aktivnost");
            }

            [HttpGet("Poslednje")]
            [Authorize]
            public IActionResult VratiPoslednjeAktivnosti()
            {
                var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var rez = KonekcijaiRadSaBazom.VratiPoslednjuAktivnostPoTipu(id);

                var rezultat = rez.Select(x => new { Tip = x.Tip, Aktivnost = x.Aktivnost, Datum = x.Datum });
                return Ok(rezultat);
            }

            [HttpPost("Datum")]
            [Authorize]

            public IActionResult VratiPoDatumuAktivnosti([FromBody]int page)
            {
                var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var rez = KonekcijaiRadSaBazom.VratiAktivnosti(id,page);

                return Ok(rez);
            }


        }
}
