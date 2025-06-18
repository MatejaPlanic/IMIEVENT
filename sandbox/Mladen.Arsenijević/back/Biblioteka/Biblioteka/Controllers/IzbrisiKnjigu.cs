using Biblioteka.KonekcijaSaBazom;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Biblioteka.Controllers
{
    [Route("api/IzbrisiKnjigu")]
    [ApiController]
    public class IzbrisiKnjiguController : ControllerBase
    {
        [HttpPost]
        public IActionResult IzbrisiKnjigu([FromBody] Knjiga knjiga)
        {
            if (knjiga == null)
            {
                return BadRequest("Knjiga nije prosledjena");
            }
            try
            {
                KonekcijaiRadsaBazom.ObrisiKnjigu(knjiga.Id);
                return Ok("Knjiga je uspešno izbrisana");
            }
            catch (Exception ex)
            {

                return BadRequest(ex.Message);
            }


        }
    }
}
