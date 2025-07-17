using DTO.Parcijalna;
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
        [HttpPost]
public async Task<IActionResult> VratiParcijalnoFunk([FromBody] ParcijalnaUsluga filter)
{
    var usluge = await KonekcijaiRadSaBazom.VratiUslugePrikaz(filter);
    return Ok(usluge);
}
    }
}
