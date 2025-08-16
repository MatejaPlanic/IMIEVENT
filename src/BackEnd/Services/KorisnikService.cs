
using BackEnd.Config;
using BackEnd.DTO;
using DTO.Korisnik;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace BackEnd.Services;

public class KorisnikService
{
    private readonly IMongoCollection<Korisnik> _korisnici;

    public KorisnikService(IOptions<MongoSettings> mongo)
    {
        var client = new MongoClient(mongo.Value.ConnectionString);
        var db = client.GetDatabase(mongo.Value.Database);
        _korisnici = db.GetCollection<Korisnik>("Korisnik");
    }

    /// <summary>
    /// Atomski u jednoj Mongo operaciji:
    ///  - uvećava sumu i broj ocena
    ///  - računa novu srednju kao (Suma + ocena) / (Broj + 1)
    /// </summary>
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
