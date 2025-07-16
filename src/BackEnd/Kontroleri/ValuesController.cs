using BackEnd.DTO;
using DTO.Korisnik;
using DTO.Usluga;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [Route("api/DodajTransakciju")]
    [ApiController]
    public class DodajTransakciju : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> DodajTransakcijuUNovcaniku([FromQuery]  string korisnikId, [FromBody] Transakcija transakcija)
        {
            Console.WriteLine(korisnikId);
            Novcanik pomocna = await KonekcijaiRadSaBazom.DodajTransakcijuUNovcanikuAsync(korisnikId, transakcija);

            if (pomocna == null)
            {
                return BadRequest("Nema dovoljno novca na racunu");
            }

            return Ok("Uspesno dodata transakcija");
        }

    }
}
