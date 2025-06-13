using System;
using MongoDB.Driver;

namespace DemoApp.BackEnd
{
    public class KonekcijaiRadsaBazom
    {
        public static MongoClient PoveziSeSaBazom()
        {
            return new MongoClient("mongodb://localhost:27017/");
        }


    }
}
