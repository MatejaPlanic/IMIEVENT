using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver.Core.Operations;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    public class PomocnaKlasa
    {
        public string id {  get; set; }
        public string nazivKarte { get; set; }
        public int kolicina { get; set; }
    }


    [ApiController]
    [Route("api/UpdateDostupnost")]
    public class UpdateDostupnost : ControllerBase
    {
        [HttpPost]
        public IActionResult IzmeniDostupnost([FromBody] PomocnaKlasa pom)
        {
            var bul = KonekcijaiRadSaBazom.UpdateDostupnostFunkcija(pom);

            if (bul == false)
                return BadRequest();

            return Ok("Uspesno update stanje karte");
        }
    }
}