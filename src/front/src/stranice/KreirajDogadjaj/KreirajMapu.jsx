import MapaDogadjaja from "./MapaDogadjaja";
import { useDogadjaj } from "./DogadjajContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function KreirajMapuStranica() {
  const { updateMapa } = useDogadjaj();
  const navigate = useNavigate();
  const location = useLocation();

  // default vrednosti ako nema state
  const defaultMapa = {
    centar: [44.0128, 20.9110],
    zoom: 16,
    zones: [],
    pins: [],
    pinTypes: [],
  };

  // Ako dolaziš iz dogadjaja, šalje ti state
  const initialMapa = location.state || defaultMapa;

  return (
    <MapaDogadjaja
      mapa={initialMapa}
      onSave={(mapa) => {
        updateMapa(mapa);
        navigate(-1);
      }}
    />
  );
}
