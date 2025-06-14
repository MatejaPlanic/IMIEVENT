import ListaFudbalera from "./ListaFudbalera";

interface Fudbaler {
  id: string;
  ime: string;
  prezime: string;
  tim: string;
  brGolova: number;
  brAsistencija: number;
}


function PrikazFudbalera({ fudbaleri }: { fudbaleri: Fudbaler[] })
{
    return (
        <div id="prikazFudbalera">
            <p id="fudbaleriNaslov">Spisak Fudbalera:</p>
            <ListaFudbalera fudbaleri={fudbaleri}></ListaFudbalera>

        </div>

    )
}

export default PrikazFudbalera