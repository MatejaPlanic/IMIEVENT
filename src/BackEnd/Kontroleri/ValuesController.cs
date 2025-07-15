using BackEnd.DTO;
using DTO.Korisnik;
using DTO.Usluga;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [Route("api/DodajTransakciju")]
    [ApiController]
    public class DodajTransakciju : ControllerBase
    {
        [HttpPost]
        public IActionResult DodajTransakcijuUNovcaniku([FromBody]string idKorisnik,Transakcija transakcija)
        {
            
            Novcanik pomocna = KonekcijaiRadSaBazom.(idKorisnik, transakcija);
            if(pomocna == null)
            {
                return BadRequest("Nema dovoljno novca na racunu");
            }

            return Ok("Uspesno dodata transakcija");

        }
    }
}
