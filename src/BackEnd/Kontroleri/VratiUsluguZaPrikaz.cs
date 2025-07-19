using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.IO;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiUsluguZaPrikaz")]

    public class VratiUsluguZaPrikazKontroler : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> VratiUsluguprikaz()
        {
            var usluga = await KonekcijaiRadSaBazom.VratiUslugePrikaz();

            if (usluga == null)
                return NotFound();

            return Ok(usluga);
        }
    }
}
