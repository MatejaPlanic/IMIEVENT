using DTO.Korisnik;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class VratiOrganizatoraMobilnaKontroler : ControllerBase
    {
        [HttpGet("{korisnikId}")]
        public IActionResult VratiOrganizatora(string korisnikId)
        {
            var organizator = KonekcijaiRadSaBazom.DajKorisnikaPoId(korisnikId);

            if (organizator == null)
                return NotFound("Organizator nije pronađen.");

            var rezultat = new OrganizatorMobilniDto
            {
                Ime = organizator.Ime,
                Zanimanje = organizator.Zanimanje,
                SlikaBase64 = organizator.Slika != null ? Convert.ToBase64String(organizator.Slika) : null
            };

            return Ok(rezultat);
        }
    }
}
