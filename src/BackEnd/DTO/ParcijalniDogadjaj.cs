using DTO.Usluga;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DTO.Karta;
namespace BackEnd.DTO
{
    public class DogadjajPreview
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        public string? Kategorija { get; set; }
        public string? Naziv { get; set; }
        public DogadjajSesija? Sesija { get; set; }
        public string? Lokacija { get; set; }
        public Karta? Karta { get; set; }
        public byte[]? Slika { get; set; }
        public string? KorisnikId { get; set; }
        
        [BsonRepresentation(BsonType.ObjectId)] 
        public string? IdKorisnika { get; set; }
    }
}