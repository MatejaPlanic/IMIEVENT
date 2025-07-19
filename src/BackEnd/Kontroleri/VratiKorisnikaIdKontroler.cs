using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiKorisnikaId")]
    public class VratiKorisnikaId : ControllerBase
    {
        [Authorize]
        [HttpPost]
        public IActionResult VratiIdKorisnika([FromBody]string id)
        {
            var korisnik = KonekcijaiRadSaBazom.VratiIdKorisnik(id);

            return Ok(korisnik);
        }
    }
}