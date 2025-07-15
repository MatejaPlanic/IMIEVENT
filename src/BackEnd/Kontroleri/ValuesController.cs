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
        public async Task<IActionResult> DodajTransakcijuUNovcaniku([FromQuery] string idKorisnik, [FromBody] Transakcija transakcija)
        {
            Novcanik pomocna = await KonekcijaiRadSaBazom.DodajTransakcijuUNovcanikuAsync(idKorisnik, transakcija);

            if (pomocna == null)
            {
                return BadRequest("Nema dovoljno novca na racunu");
            }

            return Ok("Uspesno dodata transakcija");
        }

    }
}
