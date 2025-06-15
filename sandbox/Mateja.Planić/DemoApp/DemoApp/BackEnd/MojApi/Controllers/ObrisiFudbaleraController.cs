using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using DemoApp.BackEnd;
using Microsoft.AspNetCore.Http.HttpResults;

namespace DemoApp.BackEnd.Controllers
{

    [ApiController]
    [Route("api/obrisifudbalera")]
    public class ObrisiFudbaleraController : ControllerBase
    {
        [HttpPost]
        public IActionResult ObrisiFudbalera([FromBody] Fudbaler fudbaler)
        {
            if (fudbaler == null)
                return BadRequest("Nije prosledjen fudbaler");
            try
            {
                KonekcijaiRadsaBazom.ObrisiFudbalera(Int32.Parse(fudbaler.Id));
                return Ok("Fudbaler izbrisan uspešno");
            }
            catch (Exception)
            {
                return StatusCode(500, "Došlo je do greške pri brisanju fudbalera");
            }

        }
    }
}