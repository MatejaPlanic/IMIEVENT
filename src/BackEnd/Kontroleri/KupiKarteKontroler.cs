using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using DTO.Karta;

namespace Kontroleri
{
    [ApiController]
    [Route("api/KupiKarte")]

    public class KupiKarte : ControllerBase
    {

        [HttpPost]
        [Authorize]
        public IActionResult Kupi([FromBody]int pare)
        {
            var idkor = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            var ime = User.FindFirst("ime")?.Value;

            KonekcijaiRadSaBazom.KupiIzKase(idkor, pare, ime,username);

            return Ok("RADIII");
        }
    }
}

