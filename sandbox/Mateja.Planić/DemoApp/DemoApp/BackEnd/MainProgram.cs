using System;
using MongoDB.Driver;

namespace DemoApp.BackEnd
{
    public class MainProgram
    {
        static void Main(string[] args)
        {
            MongoClient klijent = KonekcijaBaze.PoveziSeSaBazom();

            var listabazi = klijent.ListDatabases().ToList();

            Console.WriteLine("Lista bazi ");
            foreach (var baza in listabazi)
            {
                Console.WriteLine(baza);
            }
        }
    }
}
