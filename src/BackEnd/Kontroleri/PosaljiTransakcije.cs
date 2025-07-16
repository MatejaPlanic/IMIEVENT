using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Threading.Tasks;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/PosaljiSveTransakcije")]
    public class PosaljiTransakcije : Controller
    {
        [HttpGet]
        public async Task<IActionResult> PosaljiTransakcijeSve([FromQuery]string idKorisnika)
        {

            if (string.IsNullOrEmpty(idKorisnika))
                return BadRequest("Nije prosleđen id korisnika");

            var odgovor = await KonekcijaiRadSaBazom.PosaljiSveTransakcijeAsync(idKorisnika);
            return Ok(odgovor);
        }
    }
}
