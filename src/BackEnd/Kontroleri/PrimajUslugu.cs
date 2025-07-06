using Microsoft.AspNetCore.Mvc;
using RadSaBazom;


namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]

    public class PrimajUslugu : ControllerBase
    {
        [HttpPost]
        public IActionResult Primaj([FromBody] Usluga usluga)
        {
            if (usluga == null)
                return BadRequest("Podaci nisu prosleđeni.");

            //validacija i upis u bazu

            Console.WriteLine($"Primljena usluga: {usluga.NazivUsluge}, Cena: {usluga.CenaUsluge}");

            return Ok(new { poruka = "Usluga je uspešno primljena." });
        }
    }
}
