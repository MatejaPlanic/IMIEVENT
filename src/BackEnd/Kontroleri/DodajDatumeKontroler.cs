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
    public class Godina
    {
        public int godina { get; set; }
        public int mesec { get; set; }
        public bool isPratimChecked { get; set; } 
    }
    public class GodinaJavno
    {
        public int godina { get; set; }
        public int mesec { get; set; }
    }

    [Route("api/DodajDatume")]
    [ApiController]
    public class DodajDatumeKontroler : ControllerBase
    {
        [HttpPost]
        public IActionResult DodajDatume()
        {
            KonekcijaiRadSaBazom.UpisiDogadjajePoDatumu();

            return Ok("Uspesno dodati datumi");
        }

        [HttpPost("Mesec")]
        [Authorize]
        public IActionResult DajDogadjaje([FromBody]Godina godina)
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (id == null)
            {
                return Unauthorized();
            }
            var dogadjaji = KonekcijaiRadSaBazom.VratiDogadjajePoMesecu(godina.godina, godina.mesec, godina.isPratimChecked, id);

            return Ok(dogadjaji);
        }

        // Public endpoint: no auth, returns all events for month (no following filter)
        [HttpPost("MesecPublic")]
        [AllowAnonymous]
        public IActionResult DajDogadjajeJavno([FromBody] GodinaJavno req)
        {
            if (req == null) return BadRequest("Nedostaju podaci");
            var dogadjaji = KonekcijaiRadSaBazom.VratiDogadjajePoMesecu(req.godina, req.mesec, false, null);
            return Ok(dogadjaji);
        }

        [HttpPost("Novi")]
        public IActionResult DodajNoviDogadjaj([FromBody]Dogadjaj dogadjaj)
        {
            var pom = KonekcijaiRadSaBazom.DodajDogadjajDatumi(dogadjaj);

            if (pom)
                return Ok("USPESNO");
            else return BadRequest("NEUSPESNO");
        }



    }
}
