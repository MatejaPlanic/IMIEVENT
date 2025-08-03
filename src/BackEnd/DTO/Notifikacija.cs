using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

public class Notifikacija
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    public string Sadrzaj { get; set; }
    public string IdPrimaoca { get; set; }  
    public string IdKreatora { get; set; } 
    public string IdDogadjaja { get; set; }
    public DateTime Datum { get; set; } = DateTime.UtcNow;
    public bool Procitano { get; set; } = false;
}
