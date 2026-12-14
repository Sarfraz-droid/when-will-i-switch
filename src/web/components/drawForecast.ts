import type { Verdict } from "../../shared/types";

export function cardTheme(months: number) {
  if (months <= 3) return { title: "Exit speedrun", paper: "#ffad77", light: "#ffdf96", eyes: "stars" };
  if (months <= 9) return { title: "Interview mode", paper: "#ffe272", light: "#fff3be", eyes: "glasses" };
  return { title: "Playing the long game", paper: "#c5a6ff", light: "#eadcff", eyes: "sleep" };
}

export function drawForecast(ctx: CanvasRenderingContext2D, v: Verdict, salary: string) {
  const { title, paper, light, eyes } = cardTheme(v.monthsUntilSwitch);
  const ink = "#251b36";
  const cream = "#fff9df";
  const change = Math.round(100 * (v.packageLikely / v.currentPackage - 1));
  function box(x:number,y:number,w:number,h:number,color=ink) {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  }
  function text(value:string,x:number,y:number,size:number,width:number,color=ink) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px "Courier New", monospace`;
    ctx.fillText(value,x,y,width);
  }
  box(0,0,1200,675);
  box(10,10,1180,655,paper);
  box(10,10,1180,96,cream);
  box(10,106,1180,8);
  text(">_ When Will I Switch?",46,74,46,760);
  text(v.demo ? "DEMO" : "FORECAST",922,72,41,218);
  for(let i=0;i<8;i++) box(780+i*14,36,7,43);
  for(let x=752;x<1180;x+=18) {
    for(let y=128;y<477;y+=18) box(x,y,5,5,"#251b3626");
  }

  const tagWidth = Math.min(660, title.length*25+48);
  box(48,158,tagWidth,66);
  text(title.toUpperCase(),70,205,42,tagWidth-44,cream);
  text(v.switchDate,42,351,115,685);
  text(`Switch in ~${v.monthsUntilSwitch} ${v.monthsUntilSwitch===1?"month":"months"}`,50,434,45,678);

  // A pocket computer with a different expression for each forecast.
  function pixel(x:number,y:number,w:number,h:number,color=ink) {
    box(810+x*10,166+y*10,w*10,h*10,color);
  }
  function shine(x:number,y:number) {
    pixel(x+2,y,1,5);
    pixel(x,y+2,5,1);
    pixel(x+1,y+1,3,3);
    pixel(x+2,y+2,1,1,cream);
  }
  pixel(-1,29,34,2,"#251b363a");
  pixel(5,24,6,5);
  pixel(19,24,6,5);
  pixel(3,28,8,2);
  pixel(19,28,8,2);
  pixel(2,0,26,26);
  pixel(0,2,30,22);
  pixel(1,1,28,24);
  pixel(2,2,26,21,cream);
  pixel(3,23,24,1,light);
  pixel(26,2,2,21,light);
  pixel(4,4,21,15);
  pixel(3,5,23,13);
  pixel(5,5,19,1,"#514466");
  pixel(4,20,3,2,"#ff655c");
  pixel(8,20,3,2,paper);
  for(let i=0;i<4;i++) pixel(17+i*2,20,1,2);
  pixel(6,14,3,1,"#ff9584");
  pixel(20,14,3,1,"#ff9584");
  if (eyes==="stars") {
    for(const x of [7,17]){
      pixel(x,10,5,1,paper);
      pixel(x+1,9,3,3,paper);
      pixel(x+2,8,1,5,cream);
    }
    for(let i=0;i<3;i++) pixel(-6+i,8+i*4,5-i,1);
    shine(30,-2);
  } else if (eyes==="glasses") {
    pixel(5,8,19,1,paper);
    for(const x of [6,16]){
      pixel(x,9,7,3,paper);
      pixel(x+1,12,5,1,paper);
      pixel(x+1,10,1,1,ink);
      pixel(x+2,9,1,1,ink);
    }
    shine(-5,-2);
    shine(30,5);
  } else {
    for(const x of [7,17]){
      pixel(x,11,5,1,light);
      pixel(x+1,12,3,1,light);
    }
    text("z",1096,176,42,35);
    text("Z",1133,156,51,36);
  }
  pixel(12,14,1,1,cream);
  pixel(16,14,1,1,cream);
  pixel(13,15,3,1,cream);

  box(10,486,1180,179);
  box(16,656,1168,9,paper);
  text("LIKELY SALARY",48,546,36,560,cream);
  text(salary,45,626,74,640,paper);
  for(let i=0;i<7;i++) box(728,510+19*i,5,10,cream);
  text("PAY CHANGE",782,546,36,360,cream);
  text(`${change>0?"+":""}${change}%`,778,626,74,367,paper);
}
