using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using DemoApp.BackEnd;
using Microsoft.AspNetCore.Http.HttpResults;

namespace DemoApp.BackEnd.Controllers
{

    [ApiController]
    [Route("api/dajfudbalere")]
    public class FudbalController : ControllerBase
    {
        [HttpGet]
        public IActionResult GetFudbaleri()
        {
            var lista = KonekcijaiRadsaBazom.DajMiSveFudbalere();
            return Ok(lista);
        }
    }
}