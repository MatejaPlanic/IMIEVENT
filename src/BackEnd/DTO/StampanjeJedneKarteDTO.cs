using System;

namespace BackEnd.DTO
{
    public class StampanjeJedneKarteDTO
    {
        public string NazivDogadjaja { get; set; } = default!;
        public string Lokacija { get; set; } = default!;
        public DateTime DatumVreme { get; set; }
        public string Sediste { get; set; } = "";
        public decimal Cena { get; set; }
        public string? QrImageBase64 { get; set; } 
        public string? KartaId { get; set; } 
        public string? KupacId { get; set; }
        public string? DogadjajId { get; set; } 
    }
}
