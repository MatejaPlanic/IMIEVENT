using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using DTO.Karta;

namespace Kontroleri
{
    public class IzbaciKartuDTO
    {
        public string? idkarta { get; set; }
        public int kolicina { get; set; }
    }


    [ApiController]
    [Route("api/IzbaciIzKase")]

    public class IzbaciKasa : ControllerBase
    {

        [HttpPost]
        [Authorize]
        public IActionResult IzbaciIzkase([FromBody] IzbaciKartuDTO zahtev)
        {

            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (id == null)
            {
                return Unauthorized();
            }

            KonekcijaiRadSaBazom.IzbaciIzKase(zahtev.kolicina, zahtev.idkarta, id);

            return Ok("Uspesno dodato");

        }
    }
}

