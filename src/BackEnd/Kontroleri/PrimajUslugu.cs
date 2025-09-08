using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.IO;
using RadSaBazom;
using Newtonsoft.Json;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using BackEnd.DTO;
using MongoDB.Bson;

namespace BackEnd.Kontroleri
{
    [Authorize(Roles = "Organizator")]
    [ApiController]
    [Route("api/RegistrujUslugu")]

    public class RegistrujUslugu : ControllerBase
    {
        [HttpPost]
        public IActionResult Primaj([FromBody] Usluga usluga)
        {
            if (usluga == null)
            {
                return BadRequest("Nisu poslati podaci.");
            }
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            usluga.KorisnikId = userId;
            if (usluga.nizCena != null)
            {
                foreach (var cena in usluga.nizCena)
                {
                    cena.id = ObjectId.GenerateNewId().ToString();
                   
                }
            }
            if (usluga.SlikeBase64 != null && usluga.SlikeBase64.Count > 0)
            {
                usluga.Slike = new List<byte[]>();

                foreach (var base64 in usluga.SlikeBase64)
                {
                    try
                    {
                        var base64Clean = base64.Contains(",") ? base64.Split(',')[1] : base64;
                        var bytes = Convert.FromBase64String(base64Clean);
                        usluga.Slike.Add(bytes);
                    }
                    catch (Exception ex)
                    {
                        return BadRequest("Nevalidan base64 string: " + ex.Message);
                    }
                }
            }

            KonekcijaiRadSaBazom.RegistrujResurs(usluga);

            return Ok("Usluga uspesno sacuvana.");

        }
    }
}
