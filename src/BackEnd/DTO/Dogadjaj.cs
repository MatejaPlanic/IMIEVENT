using DTO.Usluga;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DTO.Karta;
namespace BackEnd.DTO
{
    public class DogadjajSesija
    {
        public string? datumPocetka { get; set; }
        public string? datumKraja { get; set; }
        public string? vremePocetka { get; set; }
        public string? vremeKraja { get; set; }
    }

    public class DogadjajTvojaUsluga
    {
        public string? Id { get; set; }
        public string? Naziv { get; set; }
        public string? Opis { get; set; }
        public int? Kolicina { get; set; } = 0;
    }
    public class PodDogadjajSesija
    {
        public string? pocetanDatum { get; set; }
        public string? pocetnoVreme { get; set; }
        public string? krajnjiDatum { get; set; }
        public string? krajnjeVreme { get; set; }
    }
    public class DogadjajPodDogadjaj
    {
        public string? Id { get; set; }
        public string? Naziv { get; set; }
        public string? Opis { get; set; }
        public string? Slika { get; set; }
        public List<PodDogadjajSesija>? Sesije { get; set; }
    }
    public class Dogadjaj
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        public string? KorisnikId { get; set; }
        public List<string>? Kategorija { get; set; }
        public string? Naziv { get; set; }
        public List<DogadjajSesija>? Sesije { get; set; }
        public string? Lokacija { get; set; }
        public string? Opis { get; set; }

        public List<Usluga>? Usluge { get; set; }
        public List<Karta>? Karte { get; set; }

        public List<byte[]>? Slike { get; set; }
        public EventMapDto? Mapa { get; set; }

        public List<DogadjajTvojaUsluga>? TvojeUsluge { get; set; }
        public List<DogadjajPodDogadjaj>? PodDogadjaji { get; set; }
        public double CenaUsluga { get; set; } = 0;
    }
}