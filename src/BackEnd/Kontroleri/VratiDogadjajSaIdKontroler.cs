using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/VratiDogadjajId")]
    public class VratiDogadjajId : ControllerBase
    {
        [HttpGet("{id}")]
        public IActionResult VratiDogadjajIdFunc(string id)
        {
          
           var dogadjaj = KonekcijaiRadSaBazom.VratiDogadjajSaId(id);
            
            if (dogadjaj == null)
            {

                return NotFound();
            }

            return Ok(dogadjaj);
        }
    }
}