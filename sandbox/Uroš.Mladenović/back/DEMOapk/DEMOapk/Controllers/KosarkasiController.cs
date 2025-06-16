using DEMOapk.back;
using Microsoft.AspNetCore.Mvc;

namespace DEMOapk.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KosarkasiController : ControllerBase
    {
        private readonly KosarkasiService _servis;

        public KosarkasiController(KosarkasiService servis)
        {
            _servis = servis;
        }

        [HttpGet]
        public ActionResult<List<Kosarkasi>> VratiSve() => _servis.VratiSve();

        [HttpGet("{id}")]
        public ActionResult<Kosarkasi> VratiPoId(string id)
        {
            var igrac = _servis.VratiPoId(id);
            if (igrac == null) return NotFound();
            return igrac;
        }

        [HttpPost]
        public ActionResult<Kosarkasi> Dodaj(Kosarkasi novi)
        {
            _servis.Dodaj(novi);
            return CreatedAtAction(nameof(VratiPoId), new { id = novi.Id }, novi);
        }

        [HttpPut("{id}")]
        public IActionResult Izmeni(string id, Kosarkasi izmenjeni)
        {
            var igrac = _servis.VratiPoId(id);
            if (igrac == null) return NotFound();
            _servis.Izmeni(id, izmenjeni);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public IActionResult Obrisi(string id)
        {
            var igrac = _servis.VratiPoId(id);
            if (igrac == null) return NotFound();
            _servis.Obrisi(id);
            return NoContent();
        }
    }
}
