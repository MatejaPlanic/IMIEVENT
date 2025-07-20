using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using DTO.Karta;

namespace Kontroleri
{
    [ApiController]
    [Route("api/DodajKasu")]

    public class DodajKasu : ControllerBase
    {

        [HttpPost]
        [Authorize]
        public IActionResult DodajUKasu([FromBody]RezervisanaKarta karta)
        {

            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (id == null)
            {
                return Unauthorized();
            }

            KonekcijaiRadSaBazom.NapraviIliDodajuKasu(id,karta);

            return Ok("Uspesno dodato");

        }
    }
}

