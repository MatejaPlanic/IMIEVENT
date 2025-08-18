using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;


namespace DTO.Usluga {

    public class Sesija
    {
        public string datum { get; set; }
        public string? vremePocetno { get; set; }
        public string? vremeKrajnje { get; set; }
    }

    public class Cena
    {
        public string? id { get; set; }
        public string? nazivUsluge { get; set; }
        public float? cenaUsluge { get; set; }
        public string? nacinNaplacivanja { get; set; }
    }
    public class Usluga
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? id { get; set; }
        public string? IdZaDogadjaj { get; set; }
        public string? KorisnikId { get; set; }
        public string? naziv { get; set; }
        public Sesija[]? nizSesija { get; set; }
        public string? lokacija { get; set; }
        public string? opis { get; set; }
        public Cena[]? nizCena { get; set; }
        public List<byte[]>? Slike { get; set; }
        [BsonIgnore]
        public List<string>? SlikeBase64 { get; set; }
        public List<string>? Kategorije { get; set; }
        public string? kategorija { get; set; }
        public List<Cena>? izabraniPaket { get; set; }
    }

}
