SQL - instalacija i podešavanje

- potrebne stvari:
   1. SQL server (Microsoft SQL Server, MYSQL...)
        https://www.microsoft.com/en-us/sql-server/sql-server-downloads
        https://www.mysql.com/downloads/

        na linuksu u teminalu ukucajte sudo apt install ime-paketa  --- ime-paketa zamenite paketom sql servera koji želite


   2. Okruženje za rad sa SQL (zavisi za koji ste se SQL server opredelili, za Microsoft SQL Server možete skinuti SQL Server Management Studio, a ako ste se opredelili za MYSQL možete skinuti MySQL Workbench)
        https://learn.microsoft.com/en-us/ssms/install/install
        https://www.mysql.com/products/workbench/

         na linuksu u teminalu ukucajte sudo apt install ime-paketa  --- ime-paketa zamenite paketom sql okruženja koji želite

- početak sa radom u SQL-u
    1. Microsoft SQL server
        Uđite u cmd(Command Prompt) ako ste na windowsu, na linuksu u terminal, i ukucajte sledeće komande:

            sqllocaldb create ime-baze   --- ime-baze zamenite željenim imenom instance
            sqllocaldb start ime-baze  --- ovom komandom pokrecete instancu i možete krenuti sa radom i svom okruženju

    2. MySQL
        Za MySQL sve nameštate tokom instalacije. Tokom instalacije možete odabrati port rezervisan za MySQL, kao i sifru za pristup. Kada budete hteli da krenete sa radom u mysql-u, okruženje u kome budete radili će vas pitati za port kao i za šifru koju ste nameštali tokom instalacije, nakon toga možete da krenete sa radom.


