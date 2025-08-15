
using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace BackEnd.Services;

public class KorisnikService
{
    private readonly IMongoCollection<Korisnik> _korisnici;

    public KorisnikService()
    {
        
        var client = new MongoClient("mongodb://localhost:27017");
        var database = client.GetDatabase("Organizacija");
        _korisnici = database.GetCollection<Korisnik>("Korisnik");
    }


    
    public async Task<bool> DodajOcenuAsync(string korisnikId, int ocena, CancellationToken ct = default)
    {
        var filter = Builders<Korisnik>.Filter.Eq(x => x.Id, korisnikId);

        // Update PIPELINE (Mongo 4.2+): koristi izraze u $set
        var pipelineUpdate = new[]
        {
            new BsonDocument("$set", new BsonDocument
            {
                { "SumaOcena",  new BsonDocument("$add", new BsonArray{ "$SumaOcena", ocena }) },
                { "BrojOcena",  new BsonDocument("$add", new BsonArray{ "$BrojOcena", 1 }) },
                { "SrednjaOcena",
                    new BsonDocument("$round", new BsonArray
                    {
                        new BsonDocument("$divide", new BsonArray
                        {
                            new BsonDocument("$add", new BsonArray{ "$SumaOcena", ocena }),
                            new BsonDocument("$add", new BsonArray{ "$BrojOcena", 1 })
                        }),
                        2 // zaokruži na 2 decimale (po želji)
                    })
                }
            })
        };

        var result = await _korisnici.UpdateOneAsync(filter, pipelineUpdate, cancellationToken: ct);
        return result.MatchedCount == 1;
    }

    public async Task<Korisnik?> GetByIdAsync(string id) =>
        await _korisnici.Find(x => x.Id == id).FirstOrDefaultAsync();
}
