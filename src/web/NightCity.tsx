const colors = ["#28416b", "#152947", "#091628"];

function Skyline({layer}: {layer:number}) {
  const width = 13 + layer * 6;
  return <g fill={colors[layer]}>
    {Array.from({length:Math.ceil(480/width)}, (_,i) => {
      const x = i * width;
      const seed = (i*73 + layer*31 + i*i*17) % 101;
      const depth = Math.min(1,Math.abs(x-230)/156);
      const h = Math.round((54 + seed*.74 - layer*21)*(.34 + .66*depth));
      return <g key={i} transform={`translate(${x} ${176-h})`}>
        <rect width={width+1} height={h}/>
        <rect x="3" y="-4" width={width-8} height="4"/>
        {seed%3===0 && <>
          <rect x="6" y="-18" width="1" height="15"/>
          <rect className="beacon" x="5" y="-20" width="3" height="3" fill="#ff899c"/>
        </>}
        {Array.from({length:Math.floor((h-3)/6)*3},(_,j)=>{
          const light = (seed*7+j*31+j*j*3)%53;
          return light<26 ? null : <rect key={j} x={2+j%3*Math.floor(width/3)} y={4+Math.floor(j/3)*6}
            width={layer+2} height="2" fill={light>48?"#ffd8a3":light>41?"#70e8db":"#5285bd"}
            opacity={layer===0?.35:.85}/>
        })}
      </g>
    })}
  </g>
}

export function NightCity(){
  return <div aria-hidden="true" className="night">
    <svg width="100%" height="65%" shapeRendering="crispEdges">
      {Array.from({length:94},(_,i)=><path key={i}  fill={i%3?"#80abda":"#fff4cc"}
        d={i%7?"M0 0h2v2H0z":"M0 -5h2v4h4v2H2v4H0V1h-4v-2h4z"}
        style={{transform: `translate(${(i*137.3)%100}vw, ${(i*i*3.19+5)%60}vh)`}} />)}
    </svg>
    <svg className="moon" viewBox="0 0 64 54" shapeRendering="crispEdges">
      <path fill="#fff3cc" d="M25 2h14v3h6v4h5v6h3v14h-3v6h-5v4h-6v3H25v-3h-6v-4h-5v-6h-3V15h3V9h5V5h6Z"/>
      <path fill="#ffd69e" d="M14 22h3v6h4v4h6v3h15v-3h8v3h-5v4h-6v3H25v-3h-6v-4h-5zM36 9h6v4h-6zm-5 7h4v3h-4z"/>
      <path fill="#576097" d="M0 34h6v-4h8v-4h10v4h6v4h11v3H0zM37 45h8v-4h6v-4h8v4h5v6H37z"/>
      <path fill="#9392c9" d="M6 30h8v-4h10v2H16v4H6zM51 37h8v2h-8z"/>
    </svg>
    <svg className="city" viewBox="0 0 480 176" preserveAspectRatio="none" shapeRendering="crispEdges">
      {[0,1,2].map(layer=><Skyline key={layer} layer={layer}/>)}
      <g transform="translate(30 99)">
        <path stroke="#091628" strokeWidth="2" d="M4 14v63M20 14v63"/>
        <rect width="24" height="15" fill="#101830" stroke="#6bf7ce"/>
        <path className="neon" fill="none" stroke="#6bf7ce" strokeWidth="2" d="m5 4 4 4-4 4m6-1h8"/>
      </g>
    </svg>
  </div>
}
