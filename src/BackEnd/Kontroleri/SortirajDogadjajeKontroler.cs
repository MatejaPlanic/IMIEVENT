using BackEnd.DTO;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class SortirajDogadjajeKontroler : ControllerBase
    {
        private readonly IMongoCollection<Dogadjaj> _dogadjaji;

        public SortirajDogadjajeKontroler()
        {
            // isti pattern kao u PretraziDogadjajeController/IstaknutiDogadjajiController
            var client = new MongoClient("mongodb://localhost:27017/");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");
        }

        // GET /api/SortirajDogadjaje?po= ("" | "datum" | "cena")
        [HttpGet]
        public async Task<IActionResult> Vrati([FromQuery] string? po = "")
        {
            var pipeline = new List<BsonDocument>
            {
                // Izračunamo pomoćna polja iz niza Sesije i niza Karte
                new BsonDocument("$addFields", new BsonDocument
                {
                    // Najraniji datum iz Sesije[].datumPocetka (string -> date)
                    {
                        "NajranijiDatum",
                        new BsonDocument("$min",
                            new BsonDocument("$map", new BsonDocument
                            {
                                { "input", new BsonDocument("$ifNull", new BsonArray { "$Sesije", new BsonArray() }) },
                                { "as", "s" },
                                { "in", new BsonDocument("$toDate", "$$s.datumPocetka") }
                            })
                        )
                    },
                    // Minimalna cena: besplatna=0, inače konverzija string cene u broj
                    {
                        "MinimalnaCena",
                        new BsonDocument("$min",
                            new BsonDocument("$map", new BsonDocument
                            {
                                { "input", new BsonDocument("$ifNull", new BsonArray { "$Karte", new BsonArray() }) },
                                { "as", "k" },
                                { "in",
                                    new BsonDocument("$cond", new BsonArray
                                    {
                                        "$$k.besplatna",
                                        0,
                                        // $toDouble nad string cenom; uklanja razmake (ako ima)
                                        new BsonDocument("$toDouble",
                                            new BsonDocument("$replaceAll", new BsonDocument
                                            {
                                                { "input", new BsonDocument("$ifNull", new BsonArray { "$$k.cena", "0" }) },
                                                { "find", " " },
                                                { "replacement", "" }
                                            })
                                        )
                                    })
                                }
                            })
                        )
                    }
                })
            };

            if (string.Equals(po, "datum", StringComparison.OrdinalIgnoreCase))
            {
                // gurni null datume na kraj: zamenimo null dalekim datumom
                pipeline.Add(new BsonDocument("$addFields", new BsonDocument
                {
                    { "NajranijiDatumSort", new BsonDocument("$ifNull", new BsonArray { "$NajranijiDatum", new BsonDateTime(new DateTime(9999,12,31,0,0,0,DateTimeKind.Utc)) }) }
                }));
                pipeline.Add(new BsonDocument("$sort", new BsonDocument
                {
                    { "NajranijiDatumSort", 1 }
                }));
            }
            else if (string.Equals(po, "cena", StringComparison.OrdinalIgnoreCase))
            {
                // besplatni prvo (MinimalnaCena == 0), zatim rastuće po ceni; null cene na kraj
                pipeline.Add(new BsonDocument("$addFields", new BsonDocument
                {
                    { "JeBesplatno", new BsonDocument("$eq", new BsonArray { "$MinimalnaCena", 0 }) },
                    { "MinimalnaCenaSort", new BsonDocument("$ifNull", new BsonArray { "$MinimalnaCena", double.PositiveInfinity }) }
                }));
                pipeline.Add(new BsonDocument("$sort", new BsonDocument
                {
                    { "JeBesplatno", -1 },       // true (1) pre false (0)
                    { "MinimalnaCenaSort", 1 }   // rastuće
                }));
            }
            // ako je po prazan/nepoznat → bez sortiranja

            // skloni pomoćna polja iz izlaza
            pipeline.Add(new BsonDocument("$project", new BsonDocument
            {
                { "NajranijiDatum", 0 },
                { "NajranijiDatumSort", 0 },
                { "MinimalnaCena", 0 },
                { "MinimalnaCenaSort", 0 },
                { "JeBesplatno", 0 }
            }));

            var rezultat = await _dogadjaji.Aggregate<Dogadjaj>(pipeline).ToListAsync();
            return Ok(rezultat);
        }
    }
}
