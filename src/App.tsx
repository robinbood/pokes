import "./index.css";
import React, { useState } from "react";
// interface for pokemon.you should probably  read the docummentation of the APO
interface Pokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string;
  };
  types: Array<{
    type: { name: string };
  }>;
  base_experience: number;
}
// well it explains  itself
interface PokemonTeam {
  [key: string]: Pokemon;
}

export function App() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [team, setTeam] = useState<PokemonTeam>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const searchPokemon = async () => {
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${searchTerm.toLowerCase()}`
      );
      if (!response.ok) {
        throw new Error("Pokemon not found");
      }
      const data: Pokemon = await response.json();
      setPokemon(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setPokemon(null);
    }
    setLoading(false);
  };

  const addToTeam = () => {
    if (!pokemon) return;

    if (Object.keys(team).length >= 6) {
      setError("Team can only have 6 Pokemon");
      return;
    }

    if (team[pokemon.name]) {
      setError("This Pokemon is already in your team");

      setTimeout(() => {
        setError("");
      }, 1000);
      return;
    }

    setTeam((prev) => ({ ...prev, [pokemon.name]: pokemon }));
  };

  const removeFromTeam = (name: string) => {
    setTeam((prev) => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      searchPokemon();
    }
  };

  return (
    <div className="app">
      <h1>Pokemon Lookup</h1>

      <div className="search-container">
        <input
          type="text"
          placeholder="Enter Pokemon name or ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyPress}
          className="search-input"
        />
        <button
          onClick={searchPokemon}
          className="search-button"
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {pokemon && (
        <div className="pokemon-card">
          <img src={pokemon.sprites.front_default} alt={pokemon.name} />
          <h3>
            {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
          </h3>
          <div className="types">
            {pokemon.types.map((t) => (
              <span key={t.type.name} className={`type type-${t.type.name}`}>
                {t.type.name}
              </span>
            ))}
          </div>
          <button onClick={addToTeam} className="add-button">
            Add to Team
          </button>
        </div>
      )}

      <div className="team-section">
        <h2>Your Team ({Object.keys(team).length}/6)</h2>
        {Object.keys(team).length > 0 && (
          <>
            <p>
              Types Covered:{" "}
              {
                // in a set map through all the types which can be done by flattening them and then iterating through them
                new Set(
                  Object.values(team).flatMap((pokemon) =>
                    pokemon.types.map((t) => t.type.name)
                  )
                ).size
              }
            </p>
          </>
        )}
        <div className="team-grid">
          {Object.values(team).map((p) => (
            <div key={p.name} className="team-card">
              <img src={p.sprites.front_default} alt={p.name} />
              <h4>{p.name.charAt(0).toUpperCase() + p.name.slice(1)}</h4>
              <div className="types">
                {p.types.map((t) => (
                  <span
                    key={t.type.name}
                    className={`type type-${t.type.name}`}
                  >
                    {t.type.name}
                  </span>
                ))}
              </div>
              <p>Base Experience: {p.base_experience}</p>
              <button
                onClick={() => removeFromTeam(p.name)}
                className="remove-button"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
