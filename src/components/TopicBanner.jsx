/* Original miniature locations for the C Learning Path. Artwork is decorative. */
const palettes = {
  cedar:  ['#79c7bf','#d7eab6','#557c70','#447762','#396950','#214c45','#f9dc97'],
  fork:   ['#a6bde5','#f1ddca','#657c9a','#708c83','#466d6e','#2a535a','#ffe1a2'],
  mill:   ['#83b8dc','#e4e5c6','#587a91','#547e94','#356c75','#214858','#f5d395'],
  orchard:['#8fc8b9','#e9edbe','#678b79','#639373','#4f805d','#305b4f','#ffd291'],
  beacon: ['#a3a3df','#ffe0c6','#776d9b','#656d93','#4c5c7b','#34445e','#fff0b8'],
  vault:  ['#7787c9','#e2b9d9','#686a99','#526a8a','#466379','#273e5c','#f2abd8'],
  archive:['#b6b2dc','#f5d0b4','#88768d','#8d8193','#6d7883','#435e65','#ffe0a4'],
  links:  ['#79bdd1','#d7e7dc','#55819a','#5f8d96','#487b86','#305463','#aeeff1'],
  steps:  ['#d7afab','#ffdfab','#9c7888','#89768c','#687386','#465e70','#f9e194'],
  lab:    ['#7783c1','#d2b6e2','#5d628a','#535d7f','#404f72','#293b59','#f7b6dc'],
  errors: ['#bf91ae','#f7c4ab','#8b688a','#7a6680','#615973','#443c5b','#ffb982'],
  recur:  ['#a4b4e0','#d9dbed','#6c7ea3','#5f829b','#466c88','#2b4f6e','#c4f0eb'],
};
const themes = {
  fundamentals: ['cedar','cabin'], flow: ['fork','fork'], functions: ['mill','mill'],
  arrays: ['orchard','orchard'], pointers: ['beacon','beacon'], memory: ['vault','vault'],
  files: ['archive','archive'], structures: ['links','bridges'], algorithms: ['steps','stairs'],
  advanced: ['lab','observatory'], errors: ['errors','repair'], recursion: ['recur','spiral'],
  reference: ['archive','library'], programs: ['mill','workshop'], debug: ['errors','lookout'],
};
const mountains = [
 'M0 37h10v-4h8v-6h7v-5h5v-7h6v6h7v4h8v7h13v-5h8v-9h7v-9h7v6h6v7h7v6h13v4h13v44H0z',
 'M0 44h10v-5h9v5h8v-4h8v-6h9v-5h8v-4h7v8h11v10h11v-6h6v-7h8v-5h6v-6h8v8h6v8h8v41H0z',
 'M0 48h13v-6h9v-7h8v-5h14v-9h8v-8h6v-4h5v8h6v7h7v7h10v9h9v-6h11v-9h8v7h11v44H0z',
];
const pine = 'M0 0h2v3h2v3H3v2h3v3H4v2h3v3H2v3H0v-3h-5v-3h3v-2h-2V8h3V6h-1V3h2z';
function Groves({ left = true, tint }) {
  const trees = left ? [[4,37,1.05],[15,42,.72],[24,45,.64],[116,36,1.2]] : [[5,40,.8],[102,44,.65],[113,36,1.1],[125,40,.8]];
  return trees.map(([x,y,size]) => (
    <g key={x} transform={'translate('+x+' '+y+') scale('+size+')'}>
      <path d={pine} fill={tint}/>
      <path d="M0 4h2v3H1v3h3v2H1v2h3v1H0z" fill="#e4edca" opacity=".22"/>
    </g>
  ));
}
function StoryObject({ kind, light }) {
  switch(kind) {
  case 'cabin':
    return <>
      <path fill="#73594e" d="M33 56h63v4H33z M44 35h41v21H44z M42 37h45v-4h-5v-4h-6v-4h-7v-5H59v5H53v4h-6v4h-5z"/>
      <path fill="#334855" d="M37 39h52v-4h-6v-4h-7v-5h-7v-6H59v4h-6v5h-7v5h-5v2h-4z"/>
      <path fill="#91a798" d="M43 33h8v-5h8v-4h9v4h7v4h7v3H43z"/>
      <path fill="#b68563" d="M47 40h35v3H47z M47 46h35v2H47z M47 52h35v2H47z"/>
      <path fill="#3f4650" d="M61 43h9v13h-9z M49 41h9v9h-9z M74 41h7v9h-7z"/>
      <path fill={light} className="topic-scene__glow" d="M51 43h5v5h-5z M75 43h5v5h-5z M65 48h1v2h-1z"/>
      <g className="topic-scene__drift" opacity=".65" fill="#edf0df"><path d="M77 15h6v2h-6z M80 11h8v2h-8z M87 8h6v2h-6z"/></g>
    </>;
  case 'fork':
    return <>
      <path fill="#c4a787" d="M47 64h17v-4h4v-4h-1v-5h7v-4h10v-4h11v-4h8v-3h-10v3H82v4H70v3h-8v-3h-8v-4h-9v-4h-8v-3h-9v3h10v4h8v4h8v4h4v5h-5v4h-4z"/>
      <path fill="#624e50" d="M58 39h3v14h-3z M50 40h21v3H50z M52 34h14v3H52z"/>
      <path fill="#f6e1af" d="M49 40h4v3h-4z M68 40h5v3h-5z M53 35h8v1h-8z"/>
      <path className="topic-scene__bead" fill={light} d="M59 51h3v3h-3z M64 48h2v2h-2z"/>
      <path fill="#71b6ae" opacity=".7" d="M3 53h13v-3h10v3h9v3H3z M97 51h14v-4h11v3h6v7H97z"/>
    </>;
  case 'workshop':
    return <>
      <path fill="#36596c" d="M29 36h60v24H29z M24 33h36v-9h15v7h22v9H24z"/>
      <path fill="#9b8b7d" d="M34 40h50v19H34z M31 58h61v4H31z"/>
      <path fill="#4d6078" d="M43 44h16v15H43z M65 44h14v11H65z"/>
      <path fill={light} className="topic-scene__glow" d="M67 46h10v6H67z M45 46h12v3H45z"/>
      <g className="topic-scene__drift" fill="#d0e2d2" opacity=".7"><path d="M71 19h9v2h-9z M78 15h7v2h-7z"/></g>
    </>;
  case 'mill':
    return <>
      <path fill="#61a5b4" d="M0 56h37v-5h55v-4h36v17H0z"/>
      <path fill="#a3c5c1" d="M8 56h19v1H8z M98 53h24v1H98z M74 61h18v1H74z"/>
      <path fill="#3a4a63" d="M37 31h34v-8H48v4H41v3h-4z M42 36h25v20H42z"/>
      <path fill="#a58473" d="M44 36h21v20H44z M45 43h19v2H45z M45 49h19v2H45z"/>
      <path fill="#4a5765" d="M51 40h8v16h-8z M75 37h17v18H75z"/>
      <path fill={light} className="topic-scene__glow" d="M53 42h4v5h-4z"/>
      <g className="topic-scene__wheel" fill="#e4ba8f">
        <path d="M78 37h11v3h4v12h-4v4H78v-4h-4V40h4z M80 41v11h7V41z" fillRule="evenodd"/>
        <path d="M82 38h3v17h-3z M75 45h17v3H75z"/>
      </g>
    </>;
  case 'orchard':
    return <>
      {[0,1,2,3].map((i)=><g key={i} transform={'translate('+ (31+i*18) +' '+ (35+(i%2)*3) +')'}>
        <path fill="#90745e" d="M-8 15h16v8H-8z M-8 16h2v6h-2z M6 16h2v6H6z"/>
        <path fill="#d4bd8a" d="M-9 15h18v2H-9z M-7 21h14v1H-7z"/>
        <path fill="#2e6752" d="M-2 15V8h-4V4h5v2h4V1h4v5H4v4H1v5z"/>
        <path fill={i%2 ? '#ffc69f' : '#f0e594'} className="topic-scene__glow" d="M-6 6h3v3h-3z M4 3h3v3H4z"/>
        <path fill="#574a4a" d={'M'+ (i-3) +' 19h3v2h-3z'}/>
      </g>)}
      <path fill="#d2c99a" d="M11 59h108v2H11z"/>
    </>;
  case 'beacon':
    return <>
      <path fill="#46576c" d="M14 51h34v11H14z M86 49h26v13H86z"/>
      <path fill="#bbc1b1" d="M22 36h11v15H22z M95 29h9v20h-9z"/>
      <path fill="#52566f" d="M20 34h15v3H20z M92 27h15v3H92z M92 46h15v3H92z"/>
      <path fill={light} className="topic-scene__beam" d="M32 36h35v-6l20 8-20 8v-6H32z"/>
      <path fill="#fbe0a3" className="topic-scene__glow" d="M25 39h4v6h-4z M98 34h4v8h-4z"/>
    </>;
  case 'vault':
    return <>
      <path fill="#303955" d="M36 50V34h8v-7h10v-7h19v5h10v6h9v19h8v12H29V50z"/>
      <path fill="#82909f" d="M45 33h9v-6h20v5h10v8H45z M41 44h47v12H41z"/>
      <path fill="#555a7d" d="M49 43h31v17H49z M53 46h23v11H53z"/>
      <path fill={light} className="topic-scene__glow" d="M56 48h5v6h-5z M64 48h4v6h-4z M71 48h3v6h-3z"/>
      <path fill="#9ba8b3" d="M32 60h65v3H32z"/>
    </>;
  case 'library':
    return <>
      <path fill="#595974" d="M39 35h46v26H39z M47 25h31v11H47z M55 20h16v6H55z"/>
      <path fill="#aaa1af" d="M47 35h31v4H47z M42 44h41v3H42z M43 58h38v3H43z"/>
      <path fill="#c3b6aa" d="M49 41h4v15h-4z M72 41h4v15h-4z M61 45h4v13h-4z"/>
      <path fill={light} className="topic-scene__glow" d="M57 29h11v3H57z M55 49h4v6h-4z M67 49h4v6h-4z"/>
      <path fill="#6b7a89" d="M34 58h57v4H34z"/>
    </>;
  case 'archive':
    return <>
      <path fill="#a3aaa3" d="M31 36h68v23H31z M38 29h54v7H38z"/>
      <path fill="#655775" d="M26 35h78v4H26z M36 29h56v4H36z M57 24h14v5H57z M26 58h77v4H26z"/>
      <path fill="#5a5c6c" d="M41 40h8v16h-8z M80 40h8v16h-8z M58 40h13v19H58z"/>
      <path fill="#d5c3a4" d="M33 40h4v17h-4z M92 40h4v17h-4z M51 40h4v17h-4z M74 40h4v17h-4z"/>
      <path fill={light} className="topic-scene__glow" d="M44 43h3v6h-3z M83 43h3v6h-3z M62 44h5v5h-5z"/>
    </>;
  case 'bridges':
    return <>
      <path fill="#7bb6c1" d="M0 51h128v13H0z M7 58h24v2H7z M76 57h31v1H76z"/>
      <path fill="#3e6676" d="M8 43h20v21H8z M55 39h20v25H55z M101 42h20v22h-20z"/>
      <path fill="#c6c5a5" d="M9 41h17v5H9z M55 37h20v5H55z M102 40h18v5h-18z M27 43h7v-3h12v-3h9v4h-8v3H27z M75 40h12v2h15v4H87v-2H75z"/>
      <path fill={light} className="topic-scene__bead" d="M33 39h3v3h-3z M46 35h3v3h-3z M86 40h3v3h-3z"/>
    </>;
  case 'stairs':
    return <>
      <path fill="#6b667f" d="M19 54h17v-5h15v-5h15v-5h15v-5h16v-5h14v35H19z"/>
      <path fill="#c9a996" d="M19 53h17v3H19z M36 48h15v3H36z M51 43h15v3H51z M66 38h15v3H66z M81 33h16v3H81z M97 28h14v3H97z"/>
      <path fill={light} className="topic-scene__bead" d="M74 33h3v3h-3z M91 28h2v2h-2z"/>
      <path fill="#f4d0a3" d="M101 19h2v10h-2z M103 19h8v4h-8z"/>
    </>;
  case 'observatory':
    return <>
      <path fill="#777a9e" d="M35 45h55v14H35z M40 40h43v5H40z M45 35h36v5H45z M49 30h28v5H49z M55 26h15v5H55z"/>
      <path fill="#b4a8bd" d="M47 41h35v3H47z M50 34h29v3H50z M40 47h49v2H40z"/>
      <path fill="#454c76" d="M58 45h15v14H58z M63 34h4v10h-4z"/>
      <path fill={light} className="topic-scene__beam" d="M63 27l16-15h4L68 28z"/>
      <path fill="#eacbe4" className="topic-scene__glow" d="M80 8h2v6h-2z M78 10h6v2h-6z M66 48h4v6h-4z"/>
    </>;
  case 'spiral':
    return <>
      <path fill="#49788c" d="M9 43h110v17H9z"/>
      <path fill="#80b3af" d="M37 41h54v19H37z M46 35h37v15H46z M53 29h23v13H53z M59 24h12v10H59z"/>
      <path fill="#c5d4b3" d="M37 42h54v2H37z M46 36h37v2H46z M53 30h23v2H53z M59 25h12v2H59z"/>
      <path fill="#385f76" d="M60 34h5v12h-5z M65 44h5v14h-5z"/>
      <path fill={light} className="topic-scene__bead" d="M63 29h3v3h-3z M58 36h3v3h-3z M65 44h3v3h-3z"/>
    </>;
  case 'lookout':
    return <>
      <path fill="#494459" d="M55 36h18v18H55z M51 53h26v7H51z M57 60h14v4H57z"/>
      <path fill="#ae8790" d="M52 29h24v5H52z M55 33h18v6H55z M49 57h30v3H49z"/>
      <path fill={light} className="topic-scene__beam" d="M70 33h13v-4l30 6v8l-30-4v-4H70z"/>
      <path fill={light} className="topic-scene__glow" d="M60 39h7v7h-7z"/>
    </>;
  default:
    return <>
      <path fill="#4b465e" d="M23 48h82v13H23z M40 31h51v23H40z M35 30h61v4H35z"/>
      <path fill="#ad887f" d="M43 35h46v16H43z M47 42h8v10h-8z M73 39h13v15H73z"/>
      <path fill="#64546b" d="M58 39h12v15H58z M20 59h87v4H20z"/>
      <path fill={light} className="topic-scene__glow" d="M76 42h7v5h-7z M60 42h3v6h-3z M64 42h2v6h-2z"/>
    </>;
  }
}
export default function TopicBanner({ theme }) {
  const [palette,kind] = themes[theme] || themes.fundamentals;
  const [sky,nearSky,peak,hills,ground,shade,light] = palettes[palette];
  const n = Object.keys(palettes).indexOf(palette);
  return (
    <span className="topic-banner topic-banner--illustrated" aria-hidden="true" >
      <svg viewBox="0 0 128 64" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" focusable="false">
        <path d="M0 0h128v64H0z" fill={sky}/>
        <path d="M0 17h128v35H0z" fill={nearSky} opacity=".17"/>
        <path d="M0 29h128v20H0z" fill={nearSky} opacity=".31"/>
        <g className="topic-scene__drift" fill={nearSky} opacity=".88">
          <path d="M5 13h6v-2h6V9h7v3h6v2h7v3H5z M93 10h8V8h4V6h7v2h6v3h9v3H93z"/>
        </g>
        <path d={mountains[n%3]} fill={peak}/>
        <path fill={hills} d="M0 49h12v-4h10v3h11v-4h15v3h15v-5h15v4h9v-2h10v4h14v-3h17v19H0z"/>
        <path fill={ground} d="M0 55h16v-3h12v3h17v-3h11v4h18v-4h17v4h12v-3h12v2h13v9H0z"/>
        <Groves left={n%2===0} tint={shade}/>
        <StoryObject kind={kind} light={light}/>
        <path fill={light} opacity=".6" d="M7 58h2v1H7z M17 60h3v1h-3z M29 55h2v1h-2z M101 57h2v1h-2z M119 61h2v1h-2z"/>
      </svg>
    </span>
  );
}
