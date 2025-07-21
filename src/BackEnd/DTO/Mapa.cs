using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Collections.Generic;

namespace BackEnd.DTO
{
    public class EventMapDto
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string EventId { get; set; }

        public List<Zona> Zone { get; set; } = new List<Zona>();

        public List<Pin> Pinovi { get; set; } = new List<Pin>();

        public List<PinType> Tipovi { get; set; } = new List<PinType>();
    }

    public class Zona
    {
        public string Id { get; set; }
        public string Opis { get; set; }
        public string Boja { get; set; }
        public List<List<double>> Tacke { get; set; }
    }

    public class Pin
    {
        public string Id { get; set; }
        public string Opis { get; set; }
        public string TipId { get; set; }
        public List<double> Pzicija { get; set; }
        public string ZoneId { get; set; }
    }

    public class PinTip
    {
        public string Id { get; set; }
        public string Naziv { get; set; }
        public string Emoji { get; set; }
        public string Boja { get; set; }
    }
}