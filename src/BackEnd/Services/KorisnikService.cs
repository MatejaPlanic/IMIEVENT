using BackEnd.DTO;
using DTO.Korisnik;
using MongoDB.Driver;
using System.Linq;
using System.Threading.Tasks;

namespace BackEnd.Services
{
    public class KorisnikService
    {
        private readonly IMongoCollection<Korisnik> _korisnici;

        public KorisnikService()
        {
           
            var client = new MongoClient("mongodb://localhost:27017");
            var database = client.GetDatabase("Organizacija");
            _korisnici = database.GetCollection<Korisnik>("Korisnik");
        }

        public async Task DodajOcenuAsync(string korisnikId, int novaOcena)
        {
            var korisnik = await _korisnici.Find(k => k.Id == korisnikId).FirstOrDefaultAsync();
            if (korisnik == null) return;

            
            korisnik.Ocene.Add(novaOcena);

          
            korisnik.SrednjaOcena = korisnik.Ocene.Average();

            
            await _korisnici.ReplaceOneAsync(k => k.Id == korisnikId, korisnik);
        }
    }
}
