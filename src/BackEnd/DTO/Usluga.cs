using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;


namespace DTO.Usluga {


    internal class Sesija
    {
        public string? datum { get; set; }
        public string? pocetnoVreme { get; set; }
        public string? krajnjeVreme { get; set; }
    }

    internal class Cena
    {
        public string? nazivUsluge { get; set; }
        public float? cenaUsluge { get; set; }
        public string? nacinNaplacivanja{ get; set; }
    }
    internal class Usluga
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? id { get; set; }
        public string? naziv { get; set; }
        public Sesija[]? nizSesija { get; set; }
        public string? lokacija { get; set; }
        public string? opis { get; set; }
        public Cena[]? nizCena{ get; set; }
        public List<byte[]>? Slike { get; set; }

    }

}