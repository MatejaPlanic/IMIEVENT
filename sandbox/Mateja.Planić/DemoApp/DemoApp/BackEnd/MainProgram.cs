using System;
using MongoDB.Driver;
using MongoDB.Bson;


namespace DemoApp.BackEnd
{
    public class MainProgram
    {
        static void Main(string[] args)
        {
            MongoClient klijent = KonekcijaiRadsaBazom.PoveziSeSaBazom();

                var listabazi = klijent.ListDatabases().ToList();

                Console.WriteLine("Lista bazi ");

                foreach (var item in listabazi)
                {
                    Console.WriteLine(item);
                }


            var baza = klijent.GetDatabase("Fudbaleri");

            var fudbaler = baza.GetCollection<BsonDocument>("Fudbaler");

            var sviFudbaleri = fudbaler.Find(new BsonDocument()).ToList();

            Console.WriteLine("Svi fudbaleri:");

            foreach (var igrac in sviFudbaleri)
            {
                Console.WriteLine(igrac);
            }

        }
    }
}
