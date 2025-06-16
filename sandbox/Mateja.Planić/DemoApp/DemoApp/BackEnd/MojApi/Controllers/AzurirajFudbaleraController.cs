using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using DemoApp.BackEnd;
using Microsoft.AspNetCore.Http.HttpResults;

namespace DemoApp.BackEnd.Controllers
{

    [ApiController]
    [Route("api/azurirajfudbalera")]
    public class AzurirajFudbaleraController : ControllerBase
    {
        [HttpPost]
        public IActionResult AzurirajFudbalera([FromBody] Fudbaler fudbaler)
        {
            if (fudbaler == null)
                return BadRequest("Nije prosledjen fudbaler");
            try
            {
                KonekcijaiRadsaBazom.AzurirajFudbalera(fudbaler);
                return Ok("Fudbaler azuriran uspešno");
            }
            catch (Exception)
            {
                return StatusCode(500, "Došlo je do greške pri azuriranju fudbalera");
            }

        }
    }
}