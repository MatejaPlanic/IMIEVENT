using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [Route("api/VratiKorisnikaUsluga")]
    [ApiController]
    public class VratiKorisnikaUsluga : ControllerBase
    {
        [HttpGet]
       
        public async Task<IActionResult> KorisnikUslugaInfo([FromQuery]string idKorisnika)
        {
           
            if (string.IsNullOrEmpty(idKorisnika))
                return BadRequest("id claim nije pronadjen u tokenu.");
            var odgovor = KonekcijaiRadSaBazom.VratiKorisnikUslugu(idKorisnika);
            if(odgovor==null)
                return BadRequest("Nema korisnika");
            return Ok(odgovor);
        }
    }
}
