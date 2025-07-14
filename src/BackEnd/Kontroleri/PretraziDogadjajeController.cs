using BackEnd.DTO;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;
using RadSaBazom;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class PretraziDogadjajeController : ControllerBase
    {
        private readonly IMongoCollection<Dogadjaj> _dogadjaji;

        public PretraziDogadjajeController()
        {
            var client = new MongoClient("mongodb+srv://arsenijevicmladengimkm:EVfjtL3CGQn9Nxmp@korisnik.73bmzey.mongodb.net/");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");
        }

        [HttpGet]
        public async Task<IActionResult> Pretrazi([FromQuery] string termin)
        {
            var filter = Builders<Dogadjaj>.Filter.Regex("NazivDogadjaja", new BsonRegularExpression(termin, "i"));
            var rezultat = await _dogadjaji.Find(filter).ToListAsync();
            return Ok(rezultat);
        }
    }
}