using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.IO;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiParcijalnoUsluge")]

    public class VratiParcijalno : ControllerBase
    {
        [HttpGet]
        public IActionResult VratiParcijalnoFunk()
        {

            var usluge = KonekcijaiRadSaBazom.VratiParcijalnoResurse();
            return Ok(usluge);
        }
    }
}
