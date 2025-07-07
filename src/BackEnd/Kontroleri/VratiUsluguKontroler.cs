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
        public IActionResult VratiUslugu(string id)
        {
            var usluga = KonekcijaiRadSaBazom.VratiUslugu(id);
            return Ok(usluga);
        }
    }
}
