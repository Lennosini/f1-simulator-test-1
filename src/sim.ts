export type Compound='SOFT'|'MEDIUM'|'HARD'; export type Weather='Dry'|'Changeable'|'Wet'; export interface Plan{compound:Compound;pitLap:number|null}
export const circuits=[{name:'Bahrain',laps:57,pitLoss:22.5,wear:1.04},{name:'Monaco',laps:78,pitLoss:19.2,wear:.74},{name:'Silverstone',laps:52,pitLoss:21,wear:1.16},{name:'Monza',laps:53,pitLoss:23,wear:.92},{name:'Suzuka',laps:53,pitLoss:21.5,wear:1.12},{name:'Spa',laps:44,pitLoss:22,wear:1.08},{name:'Miami',laps:57,pitLoss:21.2,wear:1.03},{name:'Singapore',laps:62,pitLoss:20,wear:1.2},{name:'Barcelona',laps:66,pitLoss:21.5,wear:1.06},{name:'Austria',laps:71,pitLoss:20.8,wear:1.02},{name:'Mexico',laps:71,pitLoss:21.8,wear:.9},{name:'Abu Dhabi',laps:58,pitLoss:22,wear:1.01}];
const paceBase:Record<Compound,number>={SOFT:0,MEDIUM:.28,HARD:.58},wearBase:Record<Compound,number>={SOFT:.085,MEDIUM:.062,HARD:.045};
export function simulate(circuit:string,plan:Plan[],weather:Weather,sc:boolean,seed=17,scLap?:number){
 const c=circuits.find(x=>x.name===circuit)||circuits[0];
 const validPlan=plan.length?plan:[{compound:'MEDIUM' as Compound,pitLap:null}];
 let total=0,stint=0,stintIndex=0,comp=validPlan[0].compound;
 const laps:{lap:number;time:number;total:number;compound:Compound;tyreAge:number}[]=[];
 let rng=seed;
 const rand=()=>{rng=(rng*9301+49297)%233280;return rng/233280;};
 let fuel=1;
 const safetyLap=scLap??Math.round(c.laps*.55);
 for(let lap=1;lap<=c.laps;lap++){
  if(validPlan[stintIndex]?.pitLap===lap&&stintIndex<validPlan.length-1){
   total+=c.pitLoss*(sc&&Math.abs(lap-safetyLap)<=2?.65:1);
   stintIndex++;
   stint=0;
   comp=validPlan[stintIndex].compound;
  }
  stint++;
  let pace=88+paceBase[comp]+Math.max(0,stint-1)*wearBase[comp]*c.wear;
  pace+=weather==='Wet'?1.15:weather==='Changeable'?(rand()>.72?.5:0):0;
  pace+=rand()*.16;
  pace+=fuel*.035;
  fuel=Math.max(0,fuel-1/c.laps);
  if(sc&&lap===safetyLap)pace-=1.1;
  total+=pace;
  laps.push({lap,time:pace,total,compound:comp,tyreAge:stint});
 }
 return {total,laps};
}
export function compareStrategies(circuit:string,weather:Weather,sc:boolean,scLap?:number){const n=circuits.find(x=>x.name===circuit)?.laps||57;const options:Plan[][]=[[{compound:'MEDIUM',pitLap:Math.round(n*.55)},{compound:'HARD',pitLap:null}],[{compound:'SOFT',pitLap:Math.round(n*.3)},{compound:'HARD',pitLap:null}],[{compound:'HARD',pitLap:Math.round(n*.65)},{compound:'SOFT',pitLap:null}],[{compound:'SOFT',pitLap:Math.round(n*.25)},{compound:'MEDIUM',pitLap:Math.round(n*.65)},{compound:'HARD',pitLap:null}],[{compound:'HARD',pitLap:Math.round(n*.4)},{compound:'MEDIUM',pitLap:null}],[{compound:'MEDIUM',pitLap:Math.round(n*.35)},{compound:'MEDIUM',pitLap:Math.round(n*.7)},{compound:'SOFT',pitLap:null}]];return options.map((plan,i)=>({name:['Medium → Hard','Soft → Hard','Hard → Soft','Soft → Medium → Hard','Hard → Medium','Medium → Medium → Soft'][i],plan,...simulate(circuit,plan,weather,sc,100+i,scLap)})).sort((a,b)=>a.total-b.total);}
