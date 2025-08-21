using BackEnd.DTO;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class IstaknutiDogadjajiController : ControllerBase
    {
        private readonly IMongoCollection<Dogadjaj> _dogadjaji;

        public IstaknutiDogadjajiController()
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");
        }

        [HttpGet]
        public async Task<IActionResult> VratiIstaknute()
        {
            var rezultat = await _dogadjaji.Find(_ => true)
                                           .Limit(10)
                                           .ToListAsync();

            return Ok(rezultat);
        }
        [HttpGet("Mobilna")]
        public async Task<IActionResult> VratiZaMobilnu()
        {
            var rezultat = await _dogadjaji.Find(_ => true)
                                        .Limit(40)   // ili koliko želiš
                                        .ToListAsync();

            return Ok(rezultat);
        }
    }
}
