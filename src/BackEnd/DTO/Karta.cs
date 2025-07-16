
namespace DTO.Karta
{

    public class Karta
    {
        public string? naziv { get; set; }
        public string? cena { get; set; }
        public bool besplatna { get; set; }
        public List<SesijaKarte>? sesije { get; set; }
    }



}
