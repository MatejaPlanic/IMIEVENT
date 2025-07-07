using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson.IO;
using RadSaBazom;
using Newtonsoft.Json;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/RegistrujUslugu")]

    public class RegistrujUslugu : ControllerBase
    {
        [HttpPost]
        public IActionResult Primaj([FromForm] string usluga, [FromForm] List<IFormFile> slike)
        {
            if(usluga == null || slike == null)
            {
                return BadRequest("Nisu poslati podaci");
            }

            var uslugaObjekat = Newtonsoft.Json.JsonConvert.DeserializeObject<Usluga>(usluga);

            if (slike != null && slike.Count > 0)
            {
                uslugaObjekat.Slike = new List<byte[]>();

                foreach (var slika in slike)
                {
                    using (var ms = new MemoryStream())
                    {
                        slika.CopyTo(ms);
                        uslugaObjekat.Slike.Add(ms.ToArray());
                    }
                }
            }

            KonekcijaiRadSaBazom.RegistrujResurs(uslugaObjekat);

            return Ok();

        }
    }
}
