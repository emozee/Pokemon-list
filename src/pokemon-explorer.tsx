import { useEffect, useState } from "react";

// Types
type PokemonListItem = Readonly<{ name: string; url: string }>;
type PokemonDetail = Readonly<{ 
  id: number;
  name: string; height: number; weight: number; 
  sprites: { front_default: string }; 
  types: { type: { name: string } }[]; 
  stats: { base_stat: number; stat: { name: string } }[] 
}>;

// 22. Color Map - Translation for our CSS
const TYPE_COLORS: Record<string, string> = {
  fire: "bg-orange-500", water: "bg-blue-500", grass: "bg-green-500",
  electric: "bg-yellow-400", psychic: "bg-pink-500", ice: "bg-cyan-300",
  dragon: "bg-indigo-600", dark: "bg-gray-800", fairy: "bg-pink-300",
  normal: "bg-gray-400", fighting: "bg-red-700", flying: "bg-indigo-300",
  poison: "bg-purple-500", ground: "bg-amber-600", rock: "bg-stone-600",
  bug: "bg-lime-500", ghost: "bg-violet-700", steel: "bg-slate-500",
};

export function PokemonExplorer() {
  const [list, setList] = useState<PokemonListItem[]>([]);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [detail, setDetail] = useState<PokemonDetail | null>(null);
  
  // 19. Search & Loading States
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // 18. Fetching the original 151
  useEffect(() => {
    fetch("https://pokeapi.co/api/v2/pokemon?limit=151")
      .then(r => r.json())
      .then(data => setList(data.results));
  }, []);

  // 20. Fetch detail with Loading state
  useEffect(() => {
    if (!selectedName) return;
    setLoading(true); // Start Loading
    fetch(`https://pokeapi.co/api/v2/pokemon/${selectedName}`)
      .then(r => r.json())
      .then(data => {
        setDetail(data);
        setLoading(false); // Stop Loading
      });
  }, [selectedName]);

  // 21. Filter Logic
  const filteredList = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  // 24. Navigation Logic
  const handleNav = (direction: number) => {
    const currentIndex = list.findIndex(p => p.name === selectedName);
    const nextPokemon = list[currentIndex + direction];
    if (nextPokemon) setSelectedName(nextPokemon.name);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 max-w-6xl mx-auto h-[90vh]">
      
      {/* LEFT SIDE: List & Search */}
      <div className="md:w-1/3 flex flex-col bg-slate-50 rounded-3xl p-4 border border-slate-200 overflow-hidden">
        <input 
          type="text"
          placeholder="Search Kanto Pokedex..."
          className="p-4 mb-4 rounded-2xl border-none shadow-inner focus:ring-2 focus:ring-red-400 outline-none text-lg"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        <div className="overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {filteredList.map((p) => (
            <button
              key={p.name}
              onClick={() => setSelectedName(p.name)}
              className={`w-full p-4 rounded-2xl text-left capitalize font-bold transition-all
                ${selectedName === p.name ? "bg-red-500 text-white shadow-lg" : "bg-white hover:bg-red-50 text-slate-600"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT SIDE: Detail Panel */}
      <div className="md:w-2/3">
        {!selectedName ? (
          <div className="h-full flex items-center justify-center text-slate-300 text-2xl font-black uppercase italic">
            Select a Subject
          </div>
        ) : loading ? (
          <div className="h-full flex flex-col items-center justify-center animate-pulse">
            <div className="w-20 h-20 border-8 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-red-500 font-black uppercase tracking-widest">Accessing Database...</p>
          </div>
        ) : detail && (
          <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl h-full flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            
            {/* Card Header with Nav */}
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <button onClick={() => handleNav(-1)} className="hover:text-red-400 transition-colors">← PREV</button>
              <div className="text-center">
                <p className="text-xs text-slate-400 font-mono">#{detail.id.toString().padStart(3, '0')}</p>
                <h2 className="text-4xl font-black capitalize tracking-tight">{detail.name}</h2>
              </div>
              <button onClick={() => handleNav(1)} className="hover:text-red-400 transition-colors">NEXT →</button>
            </div>

            <div className="p-8 overflow-y-auto">
              <div className="flex flex-col md:flex-row gap-8 items-center mb-8">
                <div className="bg-slate-100 rounded-full p-6 shadow-inner">
                  <img src={detail.sprites.front_default} alt={detail.name} className="w-48 h-48 pixelated" />
                </div>
                
                <div className="flex-1 space-y-4">
                  {/* Color-coded Badges */}
                  <div className="flex gap-2">
                    {detail.types.map(t => (
                      <span key={t.type.name} className={`${TYPE_COLORS[t.type.name] || 'bg-gray-500'} text-white px-6 py-1 rounded-full text-xs font-black uppercase shadow-md`}>
                        {t.type.name}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-6 text-sm font-bold text-slate-400 italic">
                    <p>HT: {detail.height / 10}M</p>
                    <p>WT: {detail.weight / 10}KG</p>
                  </div>
                </div>
              </div>

              {/* 23. Stats with Progress Bars */}
              <div className="grid gap-4">
                {detail.stats.map(s => (
                  <div key={s.stat.name}>
                    <div className="flex justify-between text-xs font-black uppercase text-slate-500 mb-1">
                      <span>{s.stat.name}</span>
                      <span>{s.base_stat}</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div 
                        className={`h-full transition-all duration-700 ${TYPE_COLORS[detail.types[0].type.name]}`}
                        style={{ width: `${Math.min((s.base_stat / 200) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

//Bhuwan sir's code//

// import { useEffect, useState } from "react";

// type PokemonListItem = Readonly<{ name: string; url: string }>;
// type PokemonDetail = Readonly<{
//   name: string; height: number; weight: number;
//   sprites: { front_default: string };
//   types: { type: { name: string } }[];
//   stats: { base_stat: number; stat: { name: string } }[];
// }>;

// export function PokemonExplorer() {
//   const [list, setList] = useState<PokemonListItem[]>([]);
//   const [selectedName, setSelectedName] = useState<string | null>(null);
//   const [detail, setDetail] = useState<PokemonDetail | null>(null);

//   useEffect(() => {
//     fetch("https://pokeapi.co/api/v2/pokemon?limit=20")
//       .then(r => r.json()).then(data => setList(data.results));
//   }, []);

//   useEffect(() => {
//     if (!selectedName) return;
//     fetch(`https://pokeapi.co/api/v2/pokemon/${selectedName}`)
//       .then(r => r.json()).then(setDetail);
//   }, [selectedName]);

//   return (
//     <div className="flex gap-4 p-4">
//       <ul className="w-1/3 space-y-2">
//         {list.map(p => (
//           <li key={p.name}>
//             <button onClick={() => setSelectedName(p.name)}
//                     className="w-full rounded-md border border-gray-200 bg-white p-3 capitalize hover:bg-gray-50">
//               {p.name}
//             </button>
//           </li>
//         ))}
//       </ul>
//       <div className="flex-1">
//         {detail ? (
//           <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
//             <img src={detail.sprites.front_default} alt={detail.name}
//                  className="mx-auto h-40" />
//             <h2 className="text-2xl font-bold capitalize">{detail.name}</h2>
//             <div className="mt-2 flex justify-center gap-2">
//               {detail.types.map(t => (
//                 <span key={t.type.name}
//                       className="rounded-full bg-blue-100 px-3 py-1 text-sm capitalize">
//                   {t.type.name}
//                 </span>
//               ))}
//             </div>
//             <p className="mt-2 text-sm text-gray-500">
//               Height: {detail.height} · Weight: {detail.weight}
//             </p>
//             <ul className="mt-4 space-y-1 text-left max-w-xs mx-auto">
//               {detail.stats.map(s => (
//                 <li key={s.stat.name} className="capitalize">
//                   {s.stat.name}: {s.base_stat}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         ) : (
//           <p className="text-gray-500">Click a Pokémon to see details</p>
//         )}
//       </div>
//     </div>
//   );
// }
