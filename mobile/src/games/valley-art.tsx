import { useEffect,useRef,useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { s, useMotion } from "../ui";
import { resident, flyingFriend,onBridge,discoveries,distance,approachSide, type Point } from "./outing";
import { finds } from "./shared";

const valley = [
  [40, 0, 355, 367],
  [470, 17, 264, 343],
  [800, 100, 450, 245],
  [20, 390, 410, 340],
  [465, 375, 325, 355],
  [855, 357, 370, 378],
  [103, 741, 230, 510],
  [497, 734, 252, 518],
  [895, 744, 274, 507],
] as const;

export function Portrait({ index, width, height }: { index: number; width: number; height: number }) {
  if (index < finds.length)
    return <Image source={finds[index]} style={{ width, height }} resizeMode="contain" />;
  const [x, y, w, h] = valley[index - finds.length];
  const scale = Math.min(width / w, height / h);
  return (
    <View style={[s.center, { width, height }]}>
      <View style={{ overflow: "hidden", width: w * scale, height: h * scale }}>
        <Image
          source={require("../../assets/games/whisperveil.png")}
          resizeMode="stretch"
          style={{
            position: "absolute",
            width: 1254 * scale,
            height: 1254 * scale,
            left: -x * scale,
            top: -y * scale,
          }}
        />
      </View>
    </View>
  );
}

// Each row uses Asha's 124 × 176 cell and the same boot baseline.
// Columns show the front and profile, first awake, then blinking.
export function GuideActor({
  row,
  height,
  facing = 0,
  active = false,
}: {
  row: number;
  height: number;
  facing?: number;
  active?: boolean;
}) {
  const [blink, setBlink] = useState(false);
  const motion = useMotion();
  useEffect(() => {
    if (!active || !motion) return;
    let end: ReturnType<typeof setTimeout>;
    const timer = setInterval(
      () => {
        setBlink(true);
        end = setTimeout(() => setBlink(false), 110);
      },
      3700 + row * 290,
    );
    return () => {
      clearInterval(timer);
      clearTimeout(end);
    };
  }, [active, motion, row]);
  const width = (height * 124) / 176;
  const column = Number(facing !== 0) + (active && motion && blink ? 2 : 0);
  return (
    <View style={{ width, height, overflow: "hidden", transform: [{ scaleX: facing < 0 ? -1 : 1 }] }}>
      <Image
        source={require("../../assets/games/guides.png")}
        fadeDuration={0}
        resizeMode="stretch"
        style={{
          position: "absolute",
          width: 4 * width,
          height: 3 * height,
          left: -column * width,
          top: -row * height,
        }}
      />
    </View>
  );
}

// Orthographic renders of the same jointed animals used by the web walk.
// Each frame spans ten world units. The anchor is four units above the bottom.
const animals: Record<number, number> = {
  0: require("../../assets/games/animal0.png"),
  2: require("../../assets/games/animal2.png"),
  3: require("../../assets/games/animal3.png"),
  5: require("../../assets/games/animal5.png"),
  6: require("../../assets/games/animal6.png"),
  7: require("../../assets/games/animal7.png"),
  8: require("../../assets/games/animal8.png"),
  9: require("../../assets/games/animal9.png"),
};
const encounters: Record<number, number> = {
  0: require("../../assets/games/near0.png"),
  2: require("../../assets/games/near2.png"),
  3: require("../../assets/games/near3.png"),
  5: require("../../assets/games/near5.png"),
  6: require("../../assets/games/near6.png"),
  7: require("../../assets/games/near7.png"),
  8: require("../../assets/games/near8.png"),
  9: require("../../assets/games/near9.png"),
};
export function ValleySubject({
  player,
  index,
  x,
  y,
  k,
  active,
}: {
  player: Point;
  index: number;
  x: number;
  y: number;
  k: number;
  active: boolean;
}) {
  const motion = useMotion();
  const [frame, set] = useState(0);
  const [prior, face] = useState(0);
  const side = motion && animals[index] ? approachSide(index, player, prior) : 0;
  useEffect(() => {
    face(side);
    set(0);
  }, [side]);
  const count = side ? 160 : 120;
  const animal = side ? encounters[index] : animals[index];
  useEffect(() => {
    if (!active || !motion || !animal) return;
    const id = setInterval(() => set((f) => (f + 1 < count ? f + 1 : side ? 40 : 0)), 100);
    return () => clearInterval(id);
  }, [active, motion, animal, count, side]);
  const style = { position: "absolute", overflow: "hidden" } as const;
  if (animal) {
    const size = 10 * k;
    const f = motion ? (prior === side ? frame : 0) : 40;
    return (
      <View
        pointerEvents="none"
        style={[
          style,
          {
            transform: [{ scaleX: side < 0 ? -1 : 1 }],
            left: x - 5 * k,
            top: y - 6 * k,
            width: size,
            height: size,
          },
        ]}
      >
        <Image
          source={animal}
          resizeMode="stretch"
          fadeDuration={0}
          style={[
            StyleSheet.absoluteFill,
            {
              width: size * 10,
              height: (size * count) / 10,
              left: -(f % 10) * size,
              top: -Math.floor(f / 10) * size,
            },
          ]}
        />
      </View>
    );
  }
  const size = k * (index === 11 ? 4.2 : index === 4 ? 1.98 : 1.54);
  return (
    <View pointerEvents="none" style={[style, { left: x - size / 2, top: y - size }]}>
      <Portrait index={index} width={size} height={size} />
    </View>
  );
}

const wings:Record<number,number>={
 0:require("../../assets/games/wing0.png"),
 3:require("../../assets/games/wing3.png"),
 6:require("../../assets/games/wing6.png"),
 7:require("../../assets/games/wing7.png"),
};

export function TrailLife({neighbours,active,player,heading,companion,k,x,y,width,height}:{
 neighbours:ReturnType<typeof resident>[];active:boolean;player:Point;heading:number;companion:number|null;
 k:number;x:(p:Point)=>number;y:(p:Point)=>number;width:number;height:number;
}){
 const motion=useMotion();
 const [fly]=useState(flyingFriend);
 const latest=useRef({player,heading});
 useEffect(()=>{latest.current={player,heading}},[player,heading]);
 const [frame,update]=useState(()=>({time:0,actors:neighbours.map(move=>move(0,player)),friend:fly(player,heading,0,0)}));
 useEffect(()=>{
   if(!active||!motion)return;
   let time=0,previous=performance.now();
   const timer=setInterval(()=>{
     const now=performance.now(),dt=Math.min((now-previous)/1000,0.15);
     time+=dt;
     previous=now;
     const {player,heading}=latest.current;
     update({time,actors:neighbours.map(move=>move(dt,player)),friend:fly(player,heading,time,dt)});
   },60);
   return ()=>clearInterval(timer);
 },[active,motion,fly,neighbours]);
 const h=2.24*k,w=h*124/176;
 const bird=companion!==null && distance(player,discoveries[companion].point)>5.4;
 const wing=motion?frame.friend.point:[player[0]+1.85,player[1]-1] as Point;
 return <>
 {frame.actors.map(({pos,step,working,dx,dz},i)=>{
   const sx=x(pos),sy=y(pos)-(onBridge(...pos)?k*0.173:0);
   if(sx<-w||sx>width+w||sy<0||sy>height+h)return null;
   const row=i*4+(working?3:Math.abs(dx)>0.58?2:dz<-.45?1:0);
   const cell=Math.floor((working?frame.time*3:step)*4/Math.PI)%8;
   return <View key={i} pointerEvents="none" style={{position:"absolute",left:sx-w/2,top:sy-h*170/176,width:w,height:h,zIndex:pos[1]>player[1]?2:0}}>
     <View style={{position:"absolute",bottom:0,left:w*.16,width:w*.68,height:w*.23,borderRadius:w,backgroundColor:"#281e1744"}}/>
     <View style={{overflow:"hidden",width:w,height:h,transform:[{scaleX:dx<0?-1:1}]}}>
       <Image source={require("../../assets/games/residents.png")} fadeDuration={0} resizeMode="stretch" style={{position:"absolute",width:8*w,height:12*h,left:-cell*w,top:-row*h}}/>
     </View>
   </View>
 })}
 {bird && <View pointerEvents="none" testID="trail-companion" style={{position:"absolute",left:x(wing)-1.5*k,top:y(wing)-3.69*k,width:3*k,height:3*k,zIndex:2,overflow:"hidden",transform:[{scaleX:frame.friend.facing}]}}>
    <Image source={wings[companion]} fadeDuration={0} resizeMode="stretch" style={{position:"absolute",width:30*k,height:3*k,left:-(Math.floor(frame.time*20)%10)*3*k}}/>
 </View>}
 </>
}
