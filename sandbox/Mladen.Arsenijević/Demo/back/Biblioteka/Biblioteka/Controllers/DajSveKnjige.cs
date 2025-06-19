using Biblioteka.KonekcijaSaBazom;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Biblioteka.Controllers
{
    [Route("api/DajSveKnjige")]
    [ApiController]
    public class DajSveKnjigeController : ControllerBase
    {

        [HttpGet]
        public IActionResult DajSveKnjige()
        {
            var SveKnjige = KonekcijaiRadsaBazom.DajSveKnjige();
            return Ok(SveKnjige);

        }
    }
}
