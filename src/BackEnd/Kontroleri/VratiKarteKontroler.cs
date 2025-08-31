using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;
using static RadSaBazom.KonekcijaiRadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiKarte")]
    public class VratiKarte : ControllerBase
    {
        [Authorize]
        [HttpGet("Kasa")]  // api/VratiKarte/Kasa
        public IActionResult VratiKartuKasa()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(id))
                return Unauthorized("Niste autorizovani.");

            var karte = KonekcijaiRadSaBazom.VratiKarteIzKase(id);

            return Ok(karte);
        }

        [Authorize]
        [HttpGet("Kupljene")]  // api/VratiKarte/Kupljene
        public IActionResult VratiKartuKupljena()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(id))
                return Unauthorized("Niste autorizovani.");

            var karte = KonekcijaiRadSaBazom.VratiKarteKupljene(id);

            return Ok(karte);
        }
        [Authorize]
        [HttpGet("Dogadjaji")]  // api/VratiKarte/Dogadjaji

        public IActionResult VratiKupljeneDogadjaje()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var rez = KonekcijaiRadSaBazom.VratiKupljeneDog(id);
            return Ok(rez);
        }


        [Authorize]
        [HttpPost("Rezervisane")]
        public ActionResult<List<MojeKarteVracanje>> VratiResurseKarte(
            [FromBody] string idKarte)
        {
            string idKorisnika = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var lista = VratiRezervisaneKarte(idKorisnika, idKarte);
            if (lista == null || lista.Count == 0) return NotFound();
            return Ok(lista);
        }

    }
}