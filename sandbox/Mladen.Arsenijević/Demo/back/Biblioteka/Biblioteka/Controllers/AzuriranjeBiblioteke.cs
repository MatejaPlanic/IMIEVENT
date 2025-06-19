using Biblioteka.KonekcijaSaBazom;
using Microsoft.AspNetCore.Mvc;

namespace Biblioteka.Controllers
{
    [Route("api/AzurirajKnjigu")]
    [ApiController]
    public class AzurirajKnjiguController : ControllerBase
    {
        [HttpPut]
        public async Task<IActionResult> AzurirajKnjigu([FromBody] Knjiga knjiga)
        {
            if (knjiga == null || string.IsNullOrEmpty(knjiga.Id))
            {
                return BadRequest("Podaci o knjizi nisu validni.");
            }

            try
            {
                await KonekcijaiRadsaBazom.AzurirajKnjigu(knjiga);
                return Ok("Knjiga je uspešno ažurirana.");
            }
            catch (Exception ex)
            {
                return BadRequest($"Greška: {ex.Message}");
            }
        }
    }
}

