using System;
using MongoDB.Driver;
using MongoDB.Bson;


namespace DemoApp.BackEnd
{
    public class MainProgram
    {
        static void Main(string[] args)
        {

            var sviFudbaleri = KonekcijaiRadsaBazom.DajMiSveFudbalere();  //zovemo staticku funkciju DajMiSveFudbalere kako bi dobili sva polja tabele Fudbaleri

            Console.WriteLine("Svi fudbaleri:");

            foreach (var igrac in sviFudbaleri)  // for petljom prolazimo kroz sve fudbalere i ispisujemo jedan po jedan
            {
                Console.WriteLine(igrac);  // rezultat ispisa ce biti json fajlovi zato sto mongodb tako cuva podatke
            }

            KonekcijaiRadsaBazom.DodajFudbalera(11,"Mateja", "Planic", "Barselona", 50, 20);

            sviFudbaleri = KonekcijaiRadsaBazom.DajMiSveFudbalere();

            foreach (var igrac in sviFudbaleri)  
            {
                Console.WriteLine(igrac); 
            }

            KonekcijaiRadsaBazom.ObrisiFudbalera("_id", 11);

            KonekcijaiRadsaBazom.AzurirajFudbalera("_id", 11, "br_golova", 30);


        }
    }
}
