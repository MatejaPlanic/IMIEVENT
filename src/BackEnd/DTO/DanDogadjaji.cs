using BackEnd.DTO;
using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Bson;

namespace BackEnd.DTO
{
    public class DanDogadjaji
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public string Datum { get; set; } = string.Empty;

        public List<DogadjajPreview> Dogadjaji { get; set; } = new List<DogadjajPreview>();
    }

}
