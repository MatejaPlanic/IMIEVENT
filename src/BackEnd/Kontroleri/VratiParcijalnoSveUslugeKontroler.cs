using BackEnd.Services;
using DTO.Parcijalna;
using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.IO;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiParcijalnoUsluge")]

    public class VratiParcijalno : ControllerBase
    {
        [HttpPost]
public async Task<IActionResult> VratiParcijalnoFunk([FromBody] ParcijalnaUsluga filter)
{
            var userId = "";
            if (User.Identity?.IsAuthenticated == true)
            {
                userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            }

            filter.korisnikId = userId;


            var (usluge, hasNextPage) = await KonekcijaiRadSaBazom.VratiUslugePrikaz(filter);
            return Ok(new
            {
                usluge,
                hasNextPage
            });

        }
    }
}
