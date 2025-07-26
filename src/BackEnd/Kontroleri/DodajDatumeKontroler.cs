using BackEnd.DTO;
using DTO.Korisnik;
using DTO.Usluga;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    public class Godina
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
        public IActionResult DajDogadjaje([FromBody]Godina godina)
        {
            var dogadjaji = KonekcijaiRadSaBazom.VratiDogadjajePoMesecu(godina.godina,godina.mesec);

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
