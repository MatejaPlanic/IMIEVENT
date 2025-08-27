using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
namespace BackEnd.Kontroleri
{

    [ApiController]
    [Route("api/KupiResurse")]
    public class KupiResurse : Controller
    {
        public class KupiResurseRequest { public int Cena { get; set; } }
        [HttpPost]
        [Authorize]
        public IActionResult ImaLiDovoljnoNovca([FromBody] KupiResurseRequest req)
        {
            Console.WriteLine(req.Cena);
            var Korisnikid = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var username = User.FindFirst(ClaimTypes.Name)?.Value;

            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");
            var rez = KonekcijaiRadSaBazom.ImaLiDovoljnoNovca(Korisnikid, req.Cena);
            if (!rez)
                return BadRequest("Nemate dovoljno novca na racunu.");

            return Ok(rez);
        }
    }
}
