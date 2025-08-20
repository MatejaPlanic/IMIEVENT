using System.Collections.Generic;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using BackEnd.DTO;
namespace DTO.Karta
{
    using DTO.Usluga;

    public class Karta
    {
        public string? id { get; set; }
        public string? naziv { get; set; }
        public string? cena { get; set; }
        public bool besplatna { get; set; }
        public List<DogadjajSesija>? sesije { get; set; }
        public int? dostupneKarte { get; set; }
        public List<Usluga>? usluge { get; set; }
        
    }
}