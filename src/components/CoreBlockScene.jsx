// Small readable C visualizations. Main card text remains live HTML below.
const backgrounds = {
 pointer: ['#24365b','#394b79','#9cb8e7'],
 heap: ['#312943','#4d3b58','#f2bfde'],
 recursive: ['#274351','#3e6373','#c3e9d7'],
 array: ['#263f46','#426459','#bde1af'],
 terminal: ['#263749','#3a4f68','#a7ebd3'],
 fault: ['#382c47','#594056','#ffc7b5'],
 linked: ['#254552','#3b6473','#b9ecf3'],
};
const stair = 'M0 41h10v-3h9v-5h7v-5h9v4h7v7h8v4h14v-4h9v-6h7v-5h11v5h8v4h7v4h10v-4h12v27H0z';
function SmallText({ x, y, size = 6, fill = '#f6ecff', children }) {
  return <text x={x} y={y} fill={fill} fontFamily="monospace" fontSize={size} textAnchor="middle">{children}</text>;
}
function Cell({ x, y, width = 21, height = 19, label, value }) {
  return <>
    <rect x={x} y={y} width={width} height={height} rx="1" fill="#172539" stroke="#93acc2"/>
    {label && <SmallText x={x+width/2} y={y+7} size={5} fill="#b2cace">{label}</SmallText>}
    {value && <SmallText x={x+width/2} y={y+(label ? 15 : 13)}>{value}</SmallText>}
  </>;
}
function Motif({ kind, accent }) {
  switch(kind) {
    case 'pointer':
      return <>
        <Cell x={22} y={23} width={25} label="p" value="0x20"/>
        <Cell x={80} y={23} width={26} label="0x20" value="42"/>
        <path d="M47 33h30m-5-4 5 4-5 4" fill="none" stroke={accent} strokeWidth="2"/>
        <path className="block-art__travel" d="M52 32h5v2h-5z" fill="#fff2b9"/>
      </>;
    case 'heap':
      return <>
        <path d="M29 21h70v29H29z M25 19h78v4H25z" fill="#191b34"/>
        <path d="M33 25h62v22H33z" fill="#36405d" stroke="#b48caf"/>
        {[0,1,2,3,4].map((n)=><g key={n} transform={'translate('+(36+11*n)+' 30)'}>
          <rect width="8" height="12" fill="#213451" stroke="#8b759d"/>
          <rect className="block-art__allocate" x="1" y="1" width="6" height="10" fill={accent}
            style={{animationDelay:(n*.23)+'s'}}/>
        </g>)}
        <SmallText x={64} y={55} fill="#f6dbc8">HEAP</SmallText>
      </>;
    case 'recursive':
      return <>
        <path fill="#172b42" d="M24 52V28h6v-5h15v-5h38v5h15v5h6v24H94V33H34v19z"/>
        <path fill="#55768a" d="M39 50V31h6v-4h12v-4h14v4h12v4h6v19h-7V36H46v14z"/>
        <path fill="#94b3ad" d="M51 49V37h5v-4h16v4h5v12h-6v-9H57v9z"/>
        <path fill={accent} className="block-art__glimmer" d="M63 40h3v4h-3z M62 47h5v2h-5z M60 52h9v2h-9z"/>
      </>;
    case 'array':
      return <>
        {[4,9,2,7,5].map((n,i)=><g key={i} transform={'translate('+(13+21*i)+' 24)'}>
          <Cell x={0} y={0} width={18} label={'['+i+']'} value={String(n)}/>
          <path className="block-art__allocate" d="M1 17h16v2H1z" fill={accent}
            style={{animationDelay:(i*.28)+'s'}}/>
        </g>)}
      </>;
    case 'terminal':
      return <>
        <path fill="#596884" d="M29 18h70v29H29z M51 47h26v6H51z M45 52h38v3H45z"/>
        <rect x="33" y="21" width="62" height="23" fill="#151f33" stroke="#b4d2cd"/>
        <SmallText x={62} y={29} size={5} fill={accent}>printf</SmallText>
        <SmallText x={58} y={38} fill="#e2f2db">&gt; HELLO</SmallText>
        <path className="block-art__cursor" d="M75 35h3v4h-3z" fill={accent}/>
      </>;
    case 'fault':
      return <>
        <path d="M10 42h37v8H10z M80 42h38v8H80z" fill="#947b90"/>
        <path d="M13 42h34v2H13z M80 42h35v2H80z" fill="#d0a3ae"/>
        <path d="M51 49l6-7-3-3 7-4-2-4 5-4" fill="none" stroke="#ffaf9b" strokeWidth="2"/>
        <path className="block-art__fault" d="M72 27h4v3h-4z M70 37h4v4h-4z M61 41h3v3h-3z" fill="#ffb1a0"/>
        <rect x="82" y="28" width="25" height="11" fill="#562d40" stroke="#e39198"/>
        <SmallText x={94.5} y={35} size={5} fill="#ffe0d8">STOP</SmallText>
      </>;
    default:
      return <>
        {[23,59,95].map((x,i)=><g key={x}>
          <path d={'M'+(x-12)+' 27h4v-4h16v4h4v16h-24z'} fill="#426a7b" stroke="#afd1cf"/>
          <path d={`M${x - 2} 27v15`} stroke="#abd4ca" opacity=".75" />
          <SmallText x={x - 7} y={36} size={5}>{['A','B','C'][i]}</SmallText>
          <SmallText x={x + 5} y={36} size={4} fill="#d4eadb">{i === 2 ? 'NULL' : 'NEXT'}</SmallText>
          {i<2 && <path d={'M'+(x+12)+' 34h13m-3-3 3 3-3 3'} fill="none" stroke={accent} strokeWidth="1.5"/>}
        </g>)}
        <path className="block-art__travel" d="M38 33h3v2h-3z M74 33h3v2h-3z" fill="#f1eeb5"/>
      </>;
  }
}
export default function CoreBlockScene({ kind }) {
  const [sky,hills,accent] = backgrounds[kind] || backgrounds.linked;
  return (
    <span className="topic-banner topic-banner--illustrated core-block-scene" aria-hidden="true">
      <svg viewBox="0 0 128 64" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" focusable="false">
        <rect width="128" height="64" fill={sky}/>
        <path d="M0 8h128v13H0z" fill={hills} opacity=".6"/>
        <path d={stair} fill={hills}/>
        <path d="M0 54h22v-3h18v3h39v-3h25v3h24v10H0z" fill="#24354a"/>
        <path className="block-art__haze" d="M7 13h17v2H7z M88 15h22v2H88z" fill={accent} opacity=".45"/>
        <Motif kind={kind} accent={accent}/>
      </svg>
    </span>
  );
}
