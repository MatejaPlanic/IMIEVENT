namespace DTO.Karta
namespace DTO.Karta
{
    public class SesijaKarte
    {
        public string? datum { get; set; }
        public string? vremePocetka { get; set; }
        public string? vremeKraja { get; set; }
    }

    public class SesijaKarte
    {
        public string? datum { get; set; }
        public string? vremePocetka { get; set; }
        public string? vremeKraja { get; set; }
    }

    public class Karta
    {
        public string? naziv { get; set; }
        public string? cena { get; set; }
        public bool besplatna { get; set; }
        public List<SesijaKarte>? sesije { get; set; }
        public string? naziv { get; set; }
        public string? cena { get; set; }
        public bool besplatna { get; set; }
        public List<SesijaKarte>? sesije { get; set; }
    }


}
