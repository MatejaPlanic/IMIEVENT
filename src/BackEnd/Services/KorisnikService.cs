
using BackEnd.DTO; // <-- proveri da je tvoj model ovde
using DTO.Korisnik;
using MongoDB.Driver;
using System;
using System.Threading.Tasks;

public class KorisnikService
{
    private readonly IMongoCollection<Korisnik> _korisnici;

    public KorisnikService()
    {
        var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
        var db = client.GetDatabase("Organizacija");
        _korisnici = db.GetCollection<Korisnik>("Korisnik");
    }

    public async Task<bool> DodajOcenuAsync(string korisnikId, int ocena)
    {
        var filter = Builders<Korisnik>.Filter.Eq(x => x.Id, korisnikId);

        // 1) Uvećaj sumu i broj ocena
        var updateAgg = Builders<Korisnik>.Update
            .Inc(x => x.SumaOcena, ocena)
            .Inc(x => x.BrojOcena, 1);

        var result = await _korisnici.UpdateOneAsync(filter, updateAgg);
        if (result.MatchedCount == 0)
            return false;

        // 2) Pročitaj i postavi SrednjaOcena
        var k = await _korisnici.Find(filter).FirstOrDefaultAsync();
        if (k is null) return false;

        var prosek = k.BrojOcena > 0
            ? Math.Round((double)k.SumaOcena / k.BrojOcena, 2)
            : 0.0;

        var updateProsek = Builders<Korisnik>.Update.Set(x => x.SrednjaOcena, prosek);
        await _korisnici.UpdateOneAsync(filter, updateProsek);

        return true;
    }
}

