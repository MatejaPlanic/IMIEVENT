using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Kontroleri
{
    [ApiController]
    [Route("api/DajKorisnikaParcijalno")]

    public class InfoParcijalni : ControllerBase
    {

        [HttpGet]
        [Authorize]
        public IActionResult KorisnikInfoParcijalni()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;

            if (string.IsNullOrEmpty(username))
                return BadRequest("Username claim nije pronadjen u tokenu.");

            var kor = KonekcijaiRadSaBazom.VratiParcijalnogKorisnika(username);

            if (kor == null)
                return NotFound("Korisnik nije pronadjen.");

            return Ok(kor);

        }
    }
}

