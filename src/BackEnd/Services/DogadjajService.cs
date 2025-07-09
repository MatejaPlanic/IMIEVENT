using BackEnd.DTO;
using MongoDB.Driver;
using RadSaBazom;

namespace BackEnd.Services
{
    public class DogadjajService
    {
        private readonly IMongoCollection<Dogadjaj> _dogadjaji;

        public DogadjajService()
        {
            var client = new MongoClient("mongodb+srv://arsenijevicmladengimkm:EVfjtL3CGQn9Nxmp@korisnik.73bmzey.mongodb.net/");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");
        }

        public async Task KreirajDogadjaj(Dogadjaj dogadjaj)
        {
            await _dogadjaji.InsertOneAsync(dogadjaj);
        }

        public async Task<List<Dogadjaj>> VratiSveDogadjaje()
        {
            return await _dogadjaji.Find(_ => true).ToListAsync();
        }
    }
}
