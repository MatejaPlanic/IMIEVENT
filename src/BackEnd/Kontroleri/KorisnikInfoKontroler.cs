using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using RadSaBazom;
using Microsoft.AspNetCore.Http.HttpResults;
using Backend.Helper;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Kontroleri
{
    [ApiController]
    [Route("api/DajKorisnika")]

    public class InfoKontroler : ControllerBase
    {

        [HttpGet]
        [Authorize]
        public IActionResult KorisnikInfo()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;

            if (string.IsNullOrEmpty(username))
                return BadRequest("Username claim nije pronadjen u tokenu.");

            var kor = KonekcijaiRadSaBazom.DajKorisnika(username);

            if (kor == null)
                return NotFound("Korisnik nije pronadjen.");

            return Ok(kor);

        }
    }
}

