using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;
using static RadSaBazom.KonekcijaiRadSaBazom;

namespace BackEnd.Kontroleri
{
    [Route("api/ProveriDatum")]
    [ApiController]
    public class ProveriDatumAPI : ControllerBase
    {
        [HttpPost]
        public IActionResult Proveri([FromBody] SesijaDto sesija)
        {
            if (sesija == null)
                return BadRequest("Nevalidni podaci.");

            var rezultat = KonekcijaiRadSaBazom.ValidirajISrediSesiju(sesija);

            if (!rezultat.IsValid)
                return BadRequest(rezultat);

            return Ok(rezultat);
        }
    }
}   
