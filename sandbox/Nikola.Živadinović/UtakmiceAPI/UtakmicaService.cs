using FootballResults.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace FootballResults.Services
{
    public class UtakmicaService
    {
        private readonly IMongoCollection<Utakmica> _matches;

        public UtakmicaService(IOptions<MongoDBSettings> settings)
        {
            var client = new MongoClient(settings.Value.ConnectionString);
            var database = client.GetDatabase(settings.Value.DatabaseName);
            _matches = database.GetCollection<Utakmica>(settings.Value.CollectionName);
        }

        public List<Utakmica> Get() => _matches.Find(match => true).ToList();

        public Utakmica Get(string id) => _matches.Find(match => match.Id == id).FirstOrDefault();

        public Utakmica Create(Utakmica match)
        {
            _matches.InsertOne(match);
            return match;
        }

        public void Update(string id, Utakmica updatedMatch) =>
            _matches.ReplaceOne(match => match.Id == id, updatedMatch);

        public void Delete(string id) =>
            _matches.DeleteOne(match => match.Id == id);
    }
}
