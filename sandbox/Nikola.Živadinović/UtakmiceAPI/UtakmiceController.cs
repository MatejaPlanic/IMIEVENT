using Microsoft.AspNetCore.Mvc;
using FootballResults.Models;
using FootballResults.Services;

namespace FootballResults.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UtakmiceController : ControllerBase
    {
        private readonly UtakmicaService _service;

        public UtakmiceController(UtakmicaService service)
        {
            _service = service;
        }

        [HttpGet]
        public ActionResult<List<Utakmica>> Get() => _service.Get();

        [HttpGet("{id}")]
        public ActionResult<Utakmica> Get(string id)
        {
            var match = _service.Get(id);
            if (match == null) return NotFound();
            return match;
        }

        [HttpPost]
        public ActionResult<Utakmica> Create(Utakmica match)
        {
            _service.Create(match);
            return CreatedAtAction(nameof(Get), new { id = match.Id }, match);
        }

        [HttpPut("{id}")]
        public IActionResult Update(string id, Utakmica updatedMatch)
        {
            var existing = _service.Get(id);
            if (existing == null) return NotFound();

            updatedMatch.Id = existing.Id;
            _service.Update(id, updatedMatch);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(string id)
        {
            var match = _service.Get(id);
            if (match == null) return NotFound();
            _service.Delete(id);
            return NoContent();
        }
    }
}
