using DTO.Usluga;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;


namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/DajUslugu")]

    public class PrimajUslugu : ControllerBase
    {
        [HttpPost]
        public void Primaj([FromForm] string usluga, [FromForm] List<IFormFile> slike)
        {

           

        }
    }
}
