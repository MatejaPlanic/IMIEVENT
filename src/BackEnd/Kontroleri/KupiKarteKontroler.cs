using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using DTO.Karta;
using DTO.Kupljena;

namespace Kontroleri
{
    public class KupovinaKarteRequest
    {
        public int UkupnoPara { get; set; }
        public KupljenaKarta Karta { get; set; }
        public int Kolicina { get; set; }
        public int Dostupno { get; set; }
    }

    [ApiController]
    [Route("api/KupiKarte")]

    public class KupiKarte : ControllerBase
    {

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Kupi([FromBody] KupovinaKarteRequest karta)
        {
            var idkor = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var username = User.FindFirst(ClaimTypes.Name)?.Value;


            var poruka = await KonekcijaiRadSaBazom.KupiIzKase(idkor, karta.UkupnoPara, username, karta.Karta, karta.Kolicina, karta.Dostupno);

            return Ok(new { poruka });
        }
    }
}

