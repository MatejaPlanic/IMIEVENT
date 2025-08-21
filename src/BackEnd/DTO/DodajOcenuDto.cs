using System.ComponentModel.DataAnnotations;

namespace BackEnd.DTO;

public class DodajOcenuDto
{
    [Range(1, 5, ErrorMessage = "Ocena mora biti između 1 i 5.")]
    public int Ocena { get; set; }
}
