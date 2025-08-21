using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] 
    public class KorisnikOceneKontroler : ControllerBase
    {
        private readonly IMongoCollection<Korisnik> _korisnici;

        public KorisnikOceneKontroler()
        {
            
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var db = client.GetDatabase("Organizacija");
            _korisnici = db.GetCollection<Korisnik>("Korisnik");
        }

        
        [HttpPost("{korisnikId}")]
        public async Task<IActionResult> DodajOcenu(string korisnikId, [FromBody] DodajOcenuDto body)
        {
            if (!ModelState.IsValid) return ValidationProblem(ModelState);
            if (body.Ocena is < 1 or > 5) return BadRequest("Ocena mora biti 1–5.");

            var filter = Builders<Korisnik>.Filter.Eq(x => x.Id, korisnikId);

           
            var inc = Builders<Korisnik>.Update
                .Inc(x => x.SumaOcena, body.Ocena)
                .Inc(x => x.BrojOcena, 1);

            var res = await _korisnici.UpdateOneAsync(filter, inc);
            if (res.MatchedCount == 0) return NotFound("Korisnik nije pronađen.");

           
            var k = await _korisnici.Find(filter).FirstOrDefaultAsync();
            var prosek = (k?.BrojOcena ?? 0) > 0
                ? Math.Round((double)(k!.SumaOcena) / k.BrojOcena, 2)
                : 0.0;

            var setAvg = Builders<Korisnik>.Update.Set(x => x.SrednjaOcena, prosek);
            await _korisnici.UpdateOneAsync(filter, setAvg);

            return Ok(new { korisnikId, k?.BrojOcena, k?.SumaOcena, SrednjaOcena = prosek });
        }

        
        [HttpGet("{korisnikId}")]
        public async Task<IActionResult> Get(string korisnikId)
        {
            var k = await _korisnici.Find(x => x.Id == korisnikId).FirstOrDefaultAsync();
            return k is null ? NotFound() : Ok(new
            {
                k.Id,
                k.Username,
                k.Ime,
                k.Prezime,
                k.BrojOcena,
                k.SumaOcena,
                k.SrednjaOcena
            });
        }
    }
}
