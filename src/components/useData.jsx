import { useEffect, useState } from "react";

const baseUrl = "https://pokeapi.co/api/v2/pokemon/";

export default function useData(poolSize) {
  const [data, setData] = useState([]);

  useEffect(() => {
    let ignore = false;
    const deck = Array.from({ length: poolSize }, (_, i) => i);

    Promise.all(
      deck.map((id) =>
        fetch(baseUrl + (id + 1))
          .then((response) => response.json())
          .then((json) => ({
            name: json.name,
            sprite: json.sprites.front_default,
          }))
      )
    ).then((data) => {
      if (!ignore) setData(data);
    });

    return () => {
      ignore = true;
    };
  }, [poolSize]);

  return data;
}
