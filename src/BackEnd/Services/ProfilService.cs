//using MongoDB.Driver;
//using RadSaBazom;

//namespace BackEnd.Services
//{
//    public class ProfilService
//    {
        
//            private readonly IMongoCollection<Profil> _profili;

//            public ProfilService()
//            {
//                var client = new MongoClient("mongodb+srv://arsenijevicmladengimkm:EVfjtL3CGQn9Nxmp@korisnik.73bmzey.mongodb.net/");
//                var database = client.GetDatabase("Organizacija");
//                _profili = database.GetCollection<Profil>("Profil");
//            }

//            public async Task<Profil?> VratiPoKorisnikId(string korisnikId)
//            {
//                return await _profili.Find(p => p.KorisnikId == korisnikId).FirstOrDefaultAsync();
//            }

//            public async Task KreirajProfil(Profil profil)
//            {
//                await _profili.InsertOneAsync(profil);
//            }

//            public async Task IzmeniProfil(string korisnikId, Profil noviProfil)
//            {
//                await _profili.ReplaceOneAsync(p => p.Id == korisnikId, noviProfil);
//            }

//            public async Task ObrisiProfil(string korisnikId)
//            {
//                await _profili.DeleteOneAsync(p => p.Id == korisnikId);
//            }
        
//    }
//}
