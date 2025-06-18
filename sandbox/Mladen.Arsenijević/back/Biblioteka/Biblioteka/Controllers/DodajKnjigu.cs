using Biblioteka.KonekcijaSaBazom;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
 
namespace Biblioteka.Controllers
{
    [Route("api/DodajKnjigu")]
    [ApiController]
    public class DodajKnjiguController : ControllerBase
    {

        [HttpPost]
        public IActionResult DodajKnjigu([FromBody] Knjiga knjiga)
        {
            if (knjiga == null)
            {
                return BadRequest("Knjiga nije prosledjena");
            }
            try
            {
                KonekcijaiRadsaBazom.DodajKnjigu(knjiga);
                return Ok("Knjiga je uspešno dodata");
            }
            catch (Exception ex)
            {

                return BadRequest(ex.Message);
            }


        }
    }
}
