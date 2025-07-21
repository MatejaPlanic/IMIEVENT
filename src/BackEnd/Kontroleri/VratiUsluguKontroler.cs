using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.IO;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiUslugu")]

    public class VratiUsluguKontroler : ControllerBase
    {
        [HttpGet]
        public IActionResult VratiUslugu([FromQuery]string id)
        {
            var usluga = KonekcijaiRadSaBazom.VratiUslugu(id);

            if (usluga == null)
                return NotFound();

            if (usluga.Slike != null)
                usluga.SlikeBase64 = usluga.Slike.Select(s => Convert.ToBase64String(s)).ToList();

            return Ok(usluga);
        }
    }
}
