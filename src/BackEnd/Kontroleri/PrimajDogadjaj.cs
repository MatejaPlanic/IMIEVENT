using BackEnd.DTO;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.IO;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/PrimajDogadjaj")]
    public class PrimajDogadjaj : ControllerBase
    {
        [HttpPost]
        public IActionResult KreirajDogadjaj([FromForm] string dogadjaj, [FromForm] List<IFormFile> slike)
        {
            if (string.IsNullOrWhiteSpace(dogadjaj))
                return BadRequest("Dogadjaj nije poslat.");

            Dogadjaj dogadjajObj;
            try
            {
                dogadjajObj = JsonConvert.DeserializeObject<Dogadjaj>(dogadjaj);
            }
            catch (JsonException)
            {
                return BadRequest("Neispravan JSON za dogadjaj.");
            }

            if (slike != null && slike.Count > 0)
            {
                dogadjajObj.Slike = new List<byte[]>();
                foreach (var slika in slike)
                {
                    using var ms = new MemoryStream();
                    slika.CopyTo(ms);
                    dogadjajObj.Slike.Add(ms.ToArray());
                }
            }

            KonekcijaiRadSaBazom.SacuvajDogadjaj(dogadjajObj);

            return Ok(new { poruka = "Događaj uspešno kreiran." });
        }
    }
}
