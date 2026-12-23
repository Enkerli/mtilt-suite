// SPDX-License-Identifier: CC0-1.0
export type Event = {time:number, data:number[]}
export function phrase(mode=0):Event[] {
  const out:Event[]=[]
  const put=(time:number,...data:number[])=>out.push({time,data})
  function key(c:number,n:number,v:number,t:number,d:number) {
    put(t,144+c,n,v);put(t+d,128+c,n,45+v%50)
  }
  if(mode===0) {
    // Voicings in the middle register, leaving room for the bell to decay.
    const changes=[[38,53,60,64,69],[43,53,59,64,68],[36,52,59,62,67],[41,52,57,60,67]]
    changes.forEach((notes,i)=>{
      const t=i*2
      notes.forEach((n,j)=>key(1+j,n,[83,71,81,65,87][j]+(i===1?6:0),t+j*.011, j===0?1.53:1.27))
      key(6, [72,71,71,69][i],91,t+.786,.28)
      key(7, [76,74,74,72][i],106,t+1.17,.39)
      key(8, [69,68,67,64][i],69,t+1.59,.35)
      for(let j=0;j<=30;j++) put(t+.15+j*.03,181,74,64+Math.round(55*Math.sin(Math.PI*j/30)))
    })
  } else if(mode===1) {
    for(const [c,n] of [[1,48],[2,55],[3,64],[4,71]]) key(c,n,72,c*.035,7.34)
    for(let j=0;j<=360;j++) {
      const t=j*.02
      const bump=(center:number,width:number)=>Math.exp(-(((t-center)/width)**2))
      put(t,180,74,Math.round(64+62*bump(1.4,.55)-60*bump(3.3,.55)+52*bump(5.8,.8)))
      put(t,211,Math.round(120*bump(3,.67)))
      const pb=Math.round(8192+8192/48*(1.0*bump(4.2,.55)+.07*Math.sin(t*34)*bump(5,.54)))
      put(t,228,pb&127,pb>>7)
      put(t,176,2,Math.round(59+64*bump(6.05,.7)-55*bump(5.13,.49)))
    }
    put(7.7,176,2,64)
  } else {
    const lines=[[48,50,53,52,48],[55,57,59,57,55],[64,65,67,65,64],[71,72,74,72,71]]
    lines.forEach((line,c)=>line.forEach((n,i)=>key(c+1,n,85-c*3,i*1.5+c*.016,1.55)))
    for(let j=0;j<=360;j++) {
      const t=j*.02
      for(let c=1;c<=4;c++) put(t,208+c,Math.round(54-50*Math.cos(3.8*t+c*.65)))
    }
  }
  return out.sort((a,b)=>a.time-b.time)
}
