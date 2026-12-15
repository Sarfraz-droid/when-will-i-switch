import { NightCity } from "./NightCity";
const title = "When Will I Switch?";
const glyphs: Record<string,string> = {
  W:"10001 10001 10001 10101 10101 10101 01010",
  h:"1000 1000 1110 1001 1001 1001 1001",
  e:"0000 0000 0110 1001 1111 1000 0111",
  n:"0000 0000 1110 1001 1001 1001 1001",
  i:"1 0 1 1 1 1 1",
  l:"1 1 1 1 1 1 1",
  I:"111 010 010 010 010 010 111",
  S:"01111 10000 10000 01110 00001 00001 11110",
  w:"00000 00000 10001 10001 10101 10101 01010",
  t:"0100 0100 1111 0100 0100 0100 0011",
  c:"0000 0000 0111 1000 1000 1000 0111",
  "?":"01110 10001 00001 00010 00100 00000 00100",
  " ":"00",
};
const letters = [...title].map(char => glyphs[char]!);
let offset=0
const logo=letters.map(letter=>{
 const left=offset
 offset+=letter.split(" ")[0]!.length+1
 return letter.split(" ").map((row,y)=>[...row].map((bit,x)=>bit==="1" ? 'M'+(left+x)+' '+y+'h1v1h-1z':'').join('')).join('')
}).join('')
export function Arcade(){
 return <>
 <NightCity/>
 <header className="masthead"><h1 aria-label={title}><svg className="logo" viewBox={`-1 -1 ${offset+1} 10`} shapeRendering="crispEdges" aria-hidden="true"><path d={logo} stroke="#091422" strokeWidth="1.2" fill="#79fbd2" paintOrder="stroke"/></svg></h1>
 <p>Predict your next job switch and salary</p></header></>
}
