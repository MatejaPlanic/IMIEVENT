using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiInteresovanje")]
    public class VratiInteresovanje : ControllerBase
    {
        [Authorize]
        [HttpGet]
        public IActionResult Interesovanje()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;

            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var interesovanje = KonekcijaiRadSaBazom.vratiInteresovanja(username);

            return Ok(interesovanje);
        }
    }
}