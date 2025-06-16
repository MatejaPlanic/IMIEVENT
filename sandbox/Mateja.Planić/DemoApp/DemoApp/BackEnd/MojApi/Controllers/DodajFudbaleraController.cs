using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using DemoApp.BackEnd;
using Microsoft.AspNetCore.Http.HttpResults;

namespace DemoApp.BackEnd.Controllers
{

    [ApiController]
    [Route("api/dodajfudbalera")]
    public class DodajFudbaleraController : ControllerBase
    {
        [HttpPost]
        public IActionResult DodajFudbalera([FromBody]Fudbaler fudbaler)
        {
            if (fudbaler == null)
                return BadRequest("Nije prosledjen fudbaler");
            try
            {
                KonekcijaiRadsaBazom.DodajFudbalera(fudbaler);
                return Ok("Fudbaler dodat uspešno");
            }
            catch (Exception)
            {
                return StatusCode(500, "Došlo je do greške pri dodavanju fudbalera");
            }

        }
    }
}