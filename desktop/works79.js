// Eight Red Mesa GTs. All panel coordinates in the sprung frame.
// Each nose has its own longitudinal section, planform and optical pattern.
function fleetpack75(hero,rec){
 const d=hero.userData;if(d.pack75)return;
 const {pristine,variant:id,paint,parts}=d.damage31,{body}=d.rig;
 // model, reach, rake, shoulder sweep, track flare, lip height, fender rise, roof shift/lift/taper, skirt, light
 const specs=[
 ['Kestrel S1',   .096,.115,.075,.051,.437,-.02,    0,    0,    0,.094,0xc4efff],
 ['Tidal Manta',  .192,.178,.104,.038,.367, .03,-.089,-.012,-.127,.120,0x64dfff],
 ['Helio Sol',    .045,.052,.073,.096,.475, .06, .072,    0, .048,.043,0xffcf68],
 ['Verdant R9',   .167,.099,.210,.033,.408, .08,-.059, .039,-.075,.066,0xffedb2],
 ['Anvil 440',   -.053,-.052,.022,.109,.546,-.03, .087, .068, .072,.092,0xffac54],
 ['Vesper Arrow', .233,.231,.067,.064,.382, .02,-.117,-.026,-.162,.117,0xdccaff],
 ['Caldera LS',   .032,.062,.091,.063,.503, .09, .012,    0, .096,.058,0xffdd95],
 ['Mistral GP',   .141,.112,.040,.111,.427,-.01, .113, .048,-.08,.041,0xacffea]
 ];
 const [model,reach,rake,sweep,flare,lip,rise,slide,lift,taper,skirt,tint]=specs[id];
 d.pack75={id,model};
 const T=THREE,pi=Math.PI,ss=smoothstep69,abs=Math.abs,env=F68.env||S.envMap;
 const [red,ivory,ink]=paint;
 const mat=(color,metalness,roughness,opt={})=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:env,...opt});
 const charcoal=mat(0x11141b,.42,.31),matte=mat(0x090b10,.18,.84),chrome=mat(0x6a7181,.87,.23);
 const lamp=mat(0xdaf2ff,.3,.19,{emissive:tint,emissiveIntensity:4}),amber=mat(0xe96809,.2,.26,{emissive:0xff6200,emissiveIntensity:1.05});
 const W=x=>.928-.075*Math.pow(Math.max(0,(x-1.35)/.56),2);
 const old=(x,v)=>.765-.259*(x-.54)-.022*(x-.54)**2-.022*v*v+
   (.226*Math.exp(-(((x-1.09)/.404)**2))+.062*Math.exp(-(((x-1.45)/.35)**2)))*ss(.49,.81,v)-.08*v**18;

 function top(x,v){
   const shape=.036*v**18+rise*ss(.46,.81,v)*Math.exp(-(((x-1.22)/.466)**2));
   const trim=lip-.022*v**16+([0,.035,-.019,.012,-.018,.024,-.011,.008][id])*v*v;
   return old(x,v)+ss(.57,1.16,x)*shape*(1-ss(1.48,1.89,x))+ss(1.31,1.89,x)*(trim-old(1.89,v))
 }
 function shift(x,v){
    const l=ss(1.42,1.89,x);
    return [x+l*(reach-rake*v*v-sweep*v**16),v*(W(x)+flare*l)]
 }
 function hood(x,z,h=0){
   const v=z/W(x),q=shift(x,v);return [q[0],top(x,abs(v))+h,q[1]]
 }
 const list=new Map();
 function add(m,g){
  if(!list.has(m))list.set(m,[]);
  list.get(m).push(g)
 }
 function sheet(m,n,k,pt,flip=false){
   const p=[],uv=[],ix=[];
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/k;
    p.push(...pt(u,v));uv.push(u,v);
    if(i*j){const a=j*(n+1)+i,b=a-1,c=b-n-1,e=c+1;
    ix.push(...(flip?[c,b,e,b,a,e]:[c,e,b,b,e,a]))}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(m,g)
 }
 function line(m,pt,r,n=22){
   const points=Array.from({length:n+1},(_,i)=>new T.Vector3(...pt(i/n)));
   add(m,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,6))
 }

 function block(m,x,y,z,w,h,l,angle=0,r=.007){
   const g=r?new Round69(w,h,l,1,r):new T.BoxGeometry(w,h,l);
   add(m,g.rotateZ(angle).translate(x,y,z))
 }
 function disk(m,x,y,z,r,t){
   add(m,new T.CylinderGeometry(r,r,t,24).rotateZ(pi/2).translate(x,y,z))
 }
 function ring(m,x,y,z,r,t){
   add(m,new T.TorusGeometry(r,t,6,32).rotateY(pi/2).translate(x,y,z))
 }
 function finish(target){
 for(const [m,group] of list){
   const g=new T.BufferGeometry(),ix=[];
   for(const key of ['position','normal','uv']){
     const items=[],size=key==='uv'?2:3;
     for(const shell of group){
       if(key==='position'){
        const offset=items.length/3;
        if(shell.index){for(const a of shell.index.array)ix.push(offset+a)}else for(let j=0;j<shell.attributes.position.count;j++)ix.push(offset+j)
       }
       items.push(...shell.attributes[key].array)
     }
     g.setAttribute(key,new T.Float32BufferAttribute(items,size))
   }
   for(const shell of group)shell.dispose();
   g.setIndex(ix);g.computeBoundingSphere();
   const obj=new T.Mesh(g,m);obj.castShadow=!m.transparent;obj.receiveShadow=true;obj.name=model+' / GT75';target.add(obj)
 }

  list.clear()
 }
 if(id!==0){
 // The legacy geometry is batched. Strip its separate light boxes and
 // radiator, moving original livery vertices with the new body envelope.
 for(const obj of [...pristine.children,...body.children]){
   if(!obj.isMesh)continue;
   const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal,ix=g.index,keep=[];
   const front=obj.parent===pristine;
   const hull=obj.material===red;
   const num=ix?.count??p.count;
   if(front)for(let j=0;j<num;j+=3){
     const a=ix?ix.getX(j):j,b=ix?ix.getX(j+1):j+1,c=ix?ix.getX(j+2):j+2;
     const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
     if(x>1.89||(x>1.813&&hull&&j>=52*44*6)||(x>1.34&&!hull&&y<.399&&!obj.material.map)||(x>1.78&&!hull&&y<.34))continue;
     keep.push(a,b,c)
   }
   if(front){
     if(!keep.length){obj.visible=false;continue}
     g.setIndex(keep)
   }
   // Weighted normal transform (inverse transpose of the local warp)
   // retains highlights across welded and split seams.
   const map=(x,y,z)=>{
      if(x<.84&&x>-.987&&y>.803&&abs(z)<.778){
       const f=ss(-.978,-.60,x)*ss(.835,.503,x)*ss(.805,1.128,y)*ss(.770,.681,abs(z));
       return [x+slide*f,y+lift*f,z*(1+taper*f)]
      }
      const v=z/W(x),a=abs(v);
      if(x<=.57||x>1.9||(!front&&x<1.426&&a<.9))return [x,y,z];
      const rail=!front||a>1.005;
      if(!front&&x>1.42&&a<.8)return [x,y,z];
      const q=shift(x,rail?Math.sign(v):v);
      const blend=rail?ss(1.55,1.89,x):0;
      const up=rail?clamp((y-.17)/(old(x,1)-.17),0,1):1;
      const height=rail?1:a;
      const edgeX=blend*(.006-.021*ss(.29,.155,y));
      return [q[0]+edgeX,y+up*(top(x,height)-old(x,height))-.032*blend*(1-up),rail?(z-Math.sign(v)*W(x))*(1-blend)+q[1]:q[1]]
   };
   const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),base=new T.Vector3();
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if((x<.57&&y<=.803)||x>1.9)continue;
    const q=map(x,y,z);p.setXYZ(i,...q);
    base.fromArray(q);
    a.fromArray(map(x+.00008,y,z)).sub(base);b.fromArray(map(x,y+.00008,z)).sub(base);c.fromArray(map(x,y,z+.00008)).sub(base);
    u.crossVectors(b,c).multiplyScalar(n.getX(i));v.crossVectors(c,a).multiplyScalar(n.getY(i));w.crossVectors(a,b).multiplyScalar(n.getZ(i));
    const r=u.add(v).add(w).normalize();if(r.lengthSq()>.1)n.setXYZ(i,r.x,r.y,r.z)
   }
   g.computeBoundingSphere();
 }
 const wide=W(1.89)+flare;
 function face(z,y,dz=0){
   const u=abs(z)/wide;
   return [1.896+reach-rake*u*u-sweep*u**16-.021*ss(.29,.155,y)+dz,y,z]
 }
 sheet(red,106,9,(u,v)=>{
   const a=2*u-1,z=a*wide,h=top(1.89,abs(a)),q=face(z,h);
   return [q[0]-.006*(1-v)**3,h-.034*v*v,z]
 });
 sheet(red,106,24,(u,v)=>{
   const a=2*u-1,z=a*wide,h=top(1.89,abs(a))-.034;
   return face(z,h+(.142-h)*v)
 });
 // Parametric rounded apertures. The same position function is used for
 // every layer of each reflector, gasket, optic and carbon cooling duct.
 function pod(m,z,y,w,h,r,depth,taper=0){
   sheet(m,w>.5?36:14,10,(u,v)=>{
    const b=(.5-.5*Math.cos(v*pi))*h-h/2;
    const yoff=Math.max(0,abs(b)-h/2+r),shrink=r-Math.sqrt(Math.max(0,r*r-yoff*yoff));
    const x=(.5-u)*(w-2*shrink)+b*taper;
    return face(z+x,y+b,depth-.002*(b*2/h)**2)
   })
 }

 // Flush-fit, slotted radiator. The centre blades and vane shrouds
 // vary independently from the headlight carrier.
 const gw=[0,.74,.79,.67,.91,.63,.71,.87][id],gh=lip-.226;
 pod(charcoal,0,.163+gh/2,gw+.07,gh+.027,.025,.009);
 pod(matte,0,.163+gh/2,gw,gh,.019,.016);
 for(let j=-12;j<=12;j++)sheet(charcoal,1,1,(u,v)=>face(j*gw/26+.005*u,.172+(gh-.017)*v,.021),true);
 for(let j=0;j<gh/.026-1;j++)
   sheet(chrome,14,2,(u,v)=>face((u-.5)*(gw-.031),.179+j*.026+.004*v,.022+v*.006),true);
 for(const s of [-1,1]){
  if(id===3||id===7||id===2)pod(id===2?ivory:red,s*.025,.167+gh/2,.055,gh+.014,.01,.034,s*(id===3?.96:-.13));
  const z=s*(.45+gw*.25),w=wide-.087-gw*.5;
  const y=lip-.126,sl=s*[0,.41,-.12,.29,0,.55,.24,-.28][id];
  const lens=(m,offset,v,a,b,r,t)=>pod(m,z+s*offset+sl*v,y+v,a,b,r,t,sl);
  lens(charcoal,0,0,w,.169,.042,.009);
  lens(chrome,0,0,w-.015,.153,.034,.014);
  lens(matte,0,0,w-.028,.139,.031,.018);
  switch(id){
   case 1: // staggered light sabres
    for(let j=0;j<3;j++)lens(lamp,.035*(j-1),.038*(j-1),w-.144,.013,.006,.029);
    break;
   case 2: // twin solar rings
   case 6: // rally triplets
    for(let j=0,n=id===2?2:3;j<n;j++){
     const q=(j-(n-1)*.5)*(w-.06)/n,r=id===2?.062:.055;
     lens(chrome,q,0,r*2,r*2,r,.029);
     lens(lamp,q,0,r*1.76,r*1.76,r*.88,.035);
     lens(charcoal,q,0,r*1.34,r*1.34,r*.67,.039);
     lens(id===2?lamp:amber,q,0,.038,.038,.019,.043)
    }break;
   case 3: // twin spears
    for(const q of [-.088,.088]){
     lens(lamp,q,0,.126,.076,.037,.025);
     lens(charcoal,q-.016,0,.112,.05,.025,.031);
     lens(amber,q-.018,0,.082,.011,.005,.034)
    }break;
   case 4: // truck grille
    for(let j=-2;j<=2;j++)lens(j===2?amber:lamp,j*.074,0,.048,.103,.012,.028);
    break;
   case 5: // arrowheads
    for(let j=-1;j<=1;j++)for(const t of [-1,1])pod(lamp,z+s*j*.099,y+.027*t,.035,.056,.006,.029,-t*s*.75);
    break;
   case 7: // matrix
    for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++)lens(j===3?amber:lamp,j*.052,.036*k,.037,.018,.007,.029);
    break;
  }
  if(y>.35){
    pod(matte,z,.212,w-.02,.09,.021,.017);
    for(const k of [-1,0,1])pod(chrome,z,.212+k*.022,w-.058,.008,.003,.023)
  }
  line(matte,u=>hood(.84+.94*u,s*(.424-.143*u*u),.007),.004);
  for(let j=0;j<(id%3)+2;j++){
    const a=1.422+j*.057;
    sheet(j===0&&id%2?ivory:charcoal,12,3,(u,v)=>hood(a+.034*v+(.16-.03*id)*u,s*(.608+.193*u),.009+.009*v),s>0)
  }
 }
 // Swept carbon splitter with upturned outer ends and ivory piping.
 function edge(z,y,offset=0){
   const v=abs(z)/1.024;return [2.005+reach-rake*v*v-(.177+sweep)*v**14+offset,y+.04*v**12,z]
 }
 sheet(charcoal,100,6,(u,v)=>{
   const z=(2*u-1)*1.024,q=edge(z,.15);return [q[0]+(1.463-q[0])*v,q[1]-.012*v,z]
 },true);
 sheet(charcoal,100,3,(u,v)=>edge((2*u-1)*1.024,.15-.048*v));
 sheet(ink,100,3,(u,v)=>edge((2*u-1)*1.024,.103-.015*v,-.008));
 for(const s of [-1,1]){
   sheet(ivory,28,1,(u,v)=>edge(s*(.435+.56*u),.135-.008*v,.002),s<0);
   sheet(charcoal,11,4,(u,v)=>[1.463+(.365+reach-rake-sweep)*u,.128+.04*u-.048*v,s*1.024],s>0)
 }

 finish(pristine)
 }
 const stop=d.apex74.stop;
 // Wheel eyebrows, venturi sidepods and individual illuminated tail signatures.
 for(const s of [-1,1]){
   const radius=[.454,.442,.471,.436,.465,.455,.456,.465][id];
   for(const x of [-1.06,1.01]){
     const band=(u,r,dz=0)=>{
       const a=.078+(pi-.156)*u;
       return [x+Math.cos(a)*r,.333+Math.sin(a)*r,s*(.965+dz+.022*Math.sin(pi*(r-.4)/(radius-.4)))]
     };
     sheet(id===4||id===6?charcoal:red,48,7,(u,v)=>band(u,.402+(radius-.402)*v),s>0);
     sheet(charcoal,48,3,(u,v)=>band(u,radius,-.091*v),s<0);
     for(let j=0;j<8;j++)add(chrome,new T.SphereGeometry(.007,6,4).translate(...band(.04+j*.13,.42,.005)));
     line(id===6||id===5||id===0?ivory:charcoal,u=>band(.05+.9*u,.413,.003),.005)
   }
   const scoop=(u,v,w=0)=>[-.627+1.195*u,.167+v*(.082+skirt*(1-u)**3),s*(.935+w+.132*(1-v)+skirt*Math.sin(u*pi))];
   sheet(red,18,6,(u,v)=>scoop(u,v),s<0);
   sheet(ivory,18,2,(u,v)=>scoop(u,.086+.086*v,.003),s<0);
   sheet(charcoal,18,2,(u,v)=>scoop(u,0,-.167*v),s>0);
   sheet(charcoal,3,4,(u,v)=>scoop(0,u,-.155*v),s<0);
   sheet(charcoal,3,4,(u,v)=>scoop(1,u,-.155*v),s>0);
   if(id!==7){
     const mouth=(u,v,r)=>[-.442+(.299+v*.062)*(u-.5)-.032*(v-.5),.262+.401*v,s*(1.007+r+.014*Math.sin(pi*v))];
     sheet(matte,6,7,(u,v)=>mouth(u,v,0),s<0);
     for(const t of [0,1]){
       line(red,u=>mouth(t,u,0),.022);
       line(red,u=>mouth(u,t,0),.017)
     }
     for(let j=0,n=[4,3,6,5,8,3,4][id];j<n;j++)sheet(id===4?chrome:id===0?ivory:charcoal,9,2,(u,v)=>{
       const p=(j+.2+.45*v)/n;
       return mouth(id%2?p:.04+.92*u,id%2?.05+.9*u:p,.005+.025*v)
     },id%2?s>0:s<0);
   }
   block(red,-1.959,.673,s*.769,.072,.212,.415,0,.014);
   block(matte,-1.999,.674,s*.769,.021,.165,.391);
   const bar=(m,z,y,w,h,a=0)=>{
     const g=new T.BoxGeometry(.012,h,w);
     add(m,g.rotateX(a*s).translate(-2.016,y,z*s))
   };
   switch(id){
    case 0:for(const y of [.656,.696])bar(stop,.77,y,.339,.018);break;
    case 1:for(let j=0;j<4;j++)bar(stop,.656+.077*j,.675,.027,.123,-.49);break;
    case 2:for(const z of [.692,.84])ring(stop,-2.014,.675,z*s,.055,.012);break;
    case 3:bar(stop,.77,.696,.334,.023);bar(stop,.913,.67,.028,.085);break;
    case 4:for(let k=0;k<7;k++)bar(stop,.625+k*.048,.674,.031,.094);break;
    case 5:for(const k of [-1,1])for(let j=0;j<3;j++)bar(stop,.65+.103*j,.674+.03*k,.016,.086,.81*k);break;
    case 6:for(const z of [.66,.77,.88])disk(stop,-2.013,.675,z*s,.043,.014);break;
    case 7:bar(stop,.77,.67,.345,.026);for(const z of [.63,.91])bar(stop,z,.67,.031,.113);break;
   }
   for(let k=0;k<3;k++)block(charcoal,-1.975,.355+.055*k,s*.789,.104,.026,.314,-.28);
   if(id===0||id===4||id===6){
     // Rear winglets rise from the outer haunches. Return faces are
     // closed to keep the carbon underside visible on trackside shots.
     const wing=(u,v,h=0)=>[-1.28-.632*u,.814+(.137+.036*id)*u*u-.036*v+h,s*(.9-.184*v+.023*u)];
     sheet(red,15,5,(u,v)=>wing(u,v),s>0);
     sheet(charcoal,15,5,(u,v)=>wing(u,v,-.022),s<0);
     for(const side of [0,1])sheet(red,15,2,(u,v)=>wing(u,side,-.022*v),side?s<0:s>0);
     sheet(charcoal,5,2,(u,v)=>wing(1,u,-.022*v),s>0);
     line(ivory,u=>wing(u,0,.001),.009);
     for(let j=1;j<=2;j++){
       const a=wing(.28*j,.18);
       block(charcoal,a[0],.5*(a[1]+.765),a[2],.066,a[1]-.765,.043,0)
     }
   }
 }
 finish(body);
 // Pivoting aerodynamic surfaces share each team's breakaway mounts.
 const leaf=(points,z,width,m)=>{
   const g=new T.ExtrudeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))),{depth:width,bevelThickness:.007,bevelSize:.007,bevelSegments:2});
   add(m,g.translate(0,0,z-width*.5))
 };
 for(const {mount,pivot} of parts){
   const s=Math.sign(pivot[2]),node=mount.children[0];
   switch(mount.name){
     case 'Sprint wing':
     case 'Delta deck':
     case 'Upper foil':
       for(const t of [-1,1]){
         const h=id===5?1.32:pivot[1],z=t*[1.041,0,1.071,0,0,1.061][id];
         leaf([[-1.894,h+.141],[-1.786,h+.18],[-1.365,h+.03],[-1.451,h-.108],[-1.828,h-.148]],z,.021,charcoal);
         block(ivory,-1.645,h+.05,z+t*.021,.418,.025,.013,-.282);
         for(let k=0;k<3;k++)block(red,-1.777+k*.058,h-.037,z+t*.021,.03,.084,.013,-.35)
       }
       break;
     case 'Shark spine':
       for(const t of [-1,1]){
         for(let j=0;j<3;j++)block(red,-1.27,1.451-j*.075,t*.037,.464,.046,.015,-.615);
         block(charcoal,-1.39,1.039,t*.033,.28,.059,.012)
       }
       break;
     case 'Dorsal blade':
       leaf([[-1.714,1.56],[-1.51,1.55],[-.601,.814],[-1.228,.933],[-1.766,1.355]],s*.759+.028,.077,red);
       for(let j=0;j<3;j++)block(ivory,-1.452,1.38-j*.062,s*.806+.027,.441,.025,.018,-.659);
       break;
     case 'Nose fence':
       // Lift the legacy strake clear of the tyre.
       node.children.forEach(c=>c.visible=false);
       leaf([[.672,.766],[1.084,.897],[1.537,.694],[1.746,.44],[1.413,.537],[1.182,.755],[.891,.748]],s*.882,.073,red);
       line(ivory,u=>[.733+.965*u,.781+.172*Math.sin(pi*u)-.276*u,s*.924],.009);
       break;
     case 'Ram turbine':
       disk(matte,-.416,1.025,s*.56,.176,.024);
       ring(chrome,-.398,1.025,s*.56,.178,.009);
       disk(chrome,-.374,1.025,s*.56,.047,.066);
       for(let k=0;k<20;k++){
         const a=2*pi*k/20;
         add(chrome,new T.BoxGeometry(.036,.021,.118).rotateZ(.47).translate(0,0,.108).rotateX(a).translate(-.384,1.025,s*.56))
       }
       disk(matte,-1.81,1.025,s*.56,.225,.064);
       ring(stop,-1.85,1.025,s*.56,.17,.011);
       ring(chrome,-1.843,1.025,s*.56,.212,.014);
       break;
     case 'Velocity stacks':
       for(let k=0;k<4;k++){
         const x=-1.5+.2*k,y=.173+.03*k;
         for(const [m,r,h] of [[charcoal,.082,y],[chrome,.084,y+.015],[matte,.067,y+.024]])
           add(m,new T.CylinderGeometry(r,r,.016,22).translate(0,h,0).rotateZ(.3).translate(x,1,s*.49))
       }
       block(matte,-.224,1.263,s*.29,.022,.156,.328,.346);
       break;
     case 'Roof ram':
       block(matte,.063,1.263,0,.022,.156,.412,.346);
       break;
     case 'Outrigger':
       leaf([[-.6,.24],[-.52,.59],[.584,.664],[.396,.359]],s*1.058,.087,red);
       for(let k=0;k<5;k++)block(charcoal,-.486+k*.046,.406,s*1.111,.024,.19,.04,-.25);
       for(const mesh of body.children){
         if(mesh.material?.map?.image?.width!==640)continue;
         const plate=new T.PlaneGeometry(.532,.332).rotateY(s<0?pi:0).translate(.04,.51,s*1.126);
         add(mesh.material,plate);mesh.visible=false
       }break
   }
   finish(node)
 }
 let tris=0,draws=0;
 hero.traverseVisible(obj=>{if(obj.isMesh){tris+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3;draws++}});
 d.modelStats={triangles:tris,drawCalls:draws}
}

// REDLINE / pit unit 75. One set of dynamic instance buffers services the
// currently parked car. Pose is a function of the director's clock only.
function crewpack75(root){
 if(!TABLE.track)return;
 const T=THREE,V=T.Vector3,Q=T.Quaternion,pi=Math.PI,{sin}=Math;
 const pit=new T.Group();pit.name='RED MESA / pneumatic team';pit.visible=false;root.add(pit);
 const env=F68.env||S.envMap;
 const satin=new T.MeshStandardMaterial({metalness:.13,roughness:.65,envMap:env,envMapIntensity:.46});
 const shell=new T.MeshStandardMaterial({metalness:.36,roughness:.21,envMap:env,envMapIntensity:.88});
 const shiny=new T.MeshStandardMaterial({metalness:.78,roughness:.25,envMap:env,envMapIntensity:1.12});
 const hot=new T.MeshBasicMaterial();
 const map=(w,h,fn)=>{
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  fn(cv.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 };
 const patch=map(256,128,(c,w,h)=>{
   c.fillStyle='#101622';c.fillRect(0,0,w,h);
   c.strokeStyle='#f2e0c2';c.lineWidth=6;c.strokeRect(2,2,w-4,h-4);
   c.transform(1,0,-.17,1,13,0);
   c.fillStyle='#ffedc5';c.font='900 54px Arial';c.fillText('REDLINE',12,59,219);
   c.fillStyle='#ffaf21';c.fillRect(14,69,226,43);
   c.fillStyle='#131214';c.font='900 35px Arial';c.fillText('PIT  /  CREW',24,103,207)
 });
 const shadow=map(96,96,(c,w,h)=>{
   let g=c.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,'rgba(4,6,12,.86)');g.addColorStop(.5,'rgba(7,4,10,.38)');g.addColorStop(1,'rgba(10,6,14,0)');
   c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const all=[],temp=new T.Object3D(),up=new V(0,1,0),white=0xfff2d8,night=0x151b28,black=0x0a1019,yellow=0xffc122,steel=0x9ca6ae,hose=0xe5561a;
 const palette=new Map(),col=value=>{
  if(value?.isColor)return value;
  let c=palette.get(value);if(!c){c=new T.Color(value).convertSRGBToLinear();palette.set(value,c)}
  return c
 };
 const draw=(name,g,m,n,cast=true)=>{
   const o=new T.InstancedMesh(g,m,n);o.name='Pit unit / '+name;o.frustumCulled=false;
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;
   o.castShadow=cast;o.receiveShadow=m!==hot&&cast;
   o.setColorAt(0,col(white));o.instanceColor.setUsage(T.DynamicDrawUsage);
   pit.add(o);all.push(o);
   return (pos,sizes,color,rotation)=>{
     const k=o.count++;
     temp.position.copy(pos);temp.scale.set(...sizes);
     if(rotation?.isQuaternion)temp.quaternion.copy(rotation);
     else if(rotation)temp.rotation.set(...rotation,'YXZ');else temp.quaternion.identity();
     temp.updateMatrix();o.setMatrixAt(k,temp.matrix);o.setColorAt(k,col(color))
   }
 };
 const rnd=(a=12,b=8)=>new T.SphereGeometry(1,a,b);
 const shaft=(r=1,k=10)=>new T.CylinderGeometry(r,1,1,k);
 const cube=()=>new Round69(1,1,1,1,.092);
 const suit=draw('nomex padding',rnd(),satin,180);
 const hat=draw('enamel',rnd(24,16),shell,32);
 const dome=draw('tinted gold visor',new T.SphereGeometry(1,28,10,pi-.18,pi+.36,1.11,.82),shiny,16);
 const part=draw('equipment',cube(),satin,128);
 const hardware=draw('jacks',cube(),shiny,92);
 const pipe=draw('air lines',shaft(1,8),satin,370);
 const arm=draw('tapered suit',shaft(.78,14),satin,128);
 const metal=draw('valves',shaft(1,12),shiny,145);
 const lamp=draw('indicators',cube(),hot,64,false);
 const pad=draw('contact',new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-2}),30,false);
 const badge=draw('printed patches',new T.PlaneGeometry(),new T.MeshStandardMaterial({map:patch,roughness:.78,side:T.DoubleSide}),12,false);
 const breast=draw('jacket',new T.LatheGeometry([[.87,-.5],[1,-.43],[.88,-.29],[.93,.04],[1.11,.28],[1.09,.39],[.77,.49],[.53,.5]].map(([a,b])=>new T.Vector2(a,b)),18),satin,12);
 const v=(x,y,z)=>new V(x,y,z);
 const rot=(x=0,y=0,z=0)=>new Q().setFromEuler(new T.Euler(x,y,z,'YXZ'));
 const rod=(fn,a,b,r,c)=>{
  const vec=b.clone().sub(a),h=vec.length();if(h<.0001)return;
  fn(a.clone().lerp(b,.5),[r,h,r],c,new Q().setFromUnitVectors(up,vec.normalize()))
 };
 const between=(a,b,k)=>a.clone().lerp(b,k);
 const line=(a,b,r,c)=>rod(pipe,a,b,r,c);
 const bar=(a,b,r,c)=>rod(metal,a,b,r,c);
 const ss=(a,b,k)=>{const t=Math.max(0,Math.min(1,(k-a)/(b-a)));return t*t*(3-2*t)};
 const mix=(a,b,k)=>a+(b-a)*k;
 const bright=new T.Color(3.8,2.56,.66),cyan=new T.Color(.22,3.5,2.4),green=new T.Color(.9,3.9,1.65);
 function umbilical(pt,x,s,y=0){
   // One flexible hose from the gun to a low service port, plus crimp rings.
   const to=v(x,.027,s*2.18);
   const curve=new T.CatmullRomCurve3([pt,pt.clone().add(v(.045,-.112,s*.04)),v(x+.17,.014,s*1.47),v(x+.26,.023,s*1.72),v(x+.095,.012,s*1.99),to]);
   let a=pt;
   for(let j=1;j<=18;j++){const b=curve.getPoint(j/18);line(a,b,y?.021:.013,j===1?steel:y?night:hose);a=b}
   part(to,[.19,.063,.18],night);part(to.clone().add(v(0,.037,0)),[.14,.018,.13],yellow)
 }
 let team=col(0xe2452c),team2=col(white);
 function suitUp(x,s,dx,h,z,lean,turn,nod,style,feet,targets){
   const yaw=(s<0?pi:0)+turn,torso=rot(-lean,yaw,dx*.3);
   const pelvis=v(x+dx,h,z*s);
   const body=(i,j,k)=>v(i,j,k).applyQuaternion(torso).add(pelvis);
   const bib=style===1?yellow:style===2?white:team;
   const stripe=style?night:team2,upper=style===1?night:bib;
   // A textured back panel, reflective tape, suit seams, belt and radio.
   suit(pelvis,[.18,.13,.144],night,torso);
   breast(body(0,.245,0),[.19,.477,.135],night,torso);
   breast(body(0,.354,0),[.198,.217,.142],bib,torso);
   part(body(0,.285,.077),[.347,.291,.132],night,torso);
   for(let side of [-1,1]){
    part(body(side*.158,.26,.128),[.025,.32,.034],stripe,torso);
    part(body(side*.138,.307,-.104),[.025,.244,.055],stripe,torso)
   }
   badge(body(0,.307,.149),[.29,.148,1],0xffffff,torso);
   badge(body(.086,.328,-.146),[.107,.056,1],0xffffff,torso.clone().multiply(rot(0,pi,0)));
   part(body(0,.153,.141),[.334,.027,.016],white,torso);
   part(body(.137,.103,.142),[.093,.154,.049],black,torso);
   bar(body(.166,.18,.157),body(.171,.293,.186),.004,black);
   lamp(body(.144,.148,.169),[.038,.009,.006],green,torso);
   rod(pipe,body(0,.024,0),body(0,.084,0),.181,black);
   part(body(0,.062,-.177),[.105,.05,.018],steel,torso);
   line(body(0,.114,-.128),body(0,.444,-.151),.009,black);
   // Helmet sits on a separate cervical joint and looks toward the wheel.
   rod(pipe,body(0,.419,0),body(0,.532,-.02),.103,black);
   const head=body(0,.596,-.039),qh=rot(-nod,yaw+turn*.45,dx*.37);
   const cap=(i,j,k)=>v(i,j,k).applyQuaternion(qh).add(head);
   hat(head,[.155,.165,.177],bib,qh);
   hat(cap(0,.004,0),[.038,.168,.178],stripe,qh);
   hat(cap(0,-.071,-.089),[.128,.077,.119],bib,qh);
   dome(cap(0,-.003,-.013),[.158,.164,.187],black,qh);
   dome(cap(0,-.001,-.018),[.159,.124,.189],0x283945,qh);
   part(cap(0,.061,-.177),[.21,.013,.057],night,qh);
   part(cap(0,-.081,-.203),[.116,.024,.012],black,qh);
   for(let sign of [-1,1]){
     bar(cap(sign*.147,0,0),cap(sign*.169,0,0),.043,night);
     bar(cap(sign*.166,0,0),cap(sign*.174,0,0),.032,steel);
     bar(cap(sign*.173,0,0),cap(sign*.179,0,0),.018,black);
   }
   part(cap(0,-.017,.168),[.127,.035,.025],stripe,qh);
   // Knees and feet have independent motion; the hands stay locked to tools.
   for(let u=0;u<2;u++){
    const j=u?1:-1,sign=s*j;
    const [knee,boot]=feet[u],hip=body(j*.108,0,0);
    rod(arm,hip,knee,.103,night);
    rod(arm,knee,boot,.085,night);
    suit(knee,[.097,.101,.101],black);
    rod(pipe,between(hip,knee,.49),between(hip,knee,.61),.097,bib);
    rod(pipe,between(knee,boot,.59),between(knee,boot,.65),.082,white);
    const bootR=rot(0,yaw-j*.13,0);
    part(boot.clone().add(v(0,-.015,-s*.073)),[.147,.122,.282],black,bootR);
    part(boot.clone().add(v(0,-.062,-s*.072)),[.157,.055,.29],night,bootR);
    part(boot.clone().add(v(0,-.025,-s*.138)),[.157,.057,.031],bib,bootR);
    pad(boot.clone().setY(.011),[.34,.61,1],0xffffff,[-pi/2,0,0]);
    const wrist=targets[u],should=body(j*.203,.361,0);
    const aim=wrist.clone().sub(should),dist=aim.length(),pole=v(sign*.93,-.95,s*.57);
    aim.normalize();pole.addScaledVector(aim,-pole.dot(aim)).normalize();
    const elbow=between(should,wrist,.49).addScaledVector(pole,Math.sqrt(Math.max(.001,.305**2-.25*dist*dist)));
    suit(should,[.092,.104,.098],upper,torso);
    rod(arm,should,elbow,.087,upper);
    rod(pipe,between(should,elbow,.43),between(should,elbow,.542),.082,white);
    rod(pipe,between(should,elbow,.55),between(should,elbow,.68),.079,night);
    suit(elbow,[.074,.079,.076],night);
    rod(arm,elbow,wrist,.074,bib);
    rod(pipe,between(elbow,wrist,.7),between(elbow,wrist,.85),.068,night);
    suit(wrist,[.063,.058,.074],black);
    suit(wrist.clone().add(v(sign*.028,.036,0)),[.031,.023,.058],yellow)
   }
   pad(pelvis.clone().setY(.012),[.92,1.16,1],0xffffff,[-pi/2,0,0])
 }
 const signal=new T.Color(3.2,2.4,1.2);
 function boots(x,s,z,k,kick){
   return [-1,1].map(j=>{
     const raised=(j===1),stride=j*kick;
     return [v(x+j*s*(.17+.03*k),mix(.51,raised?.36:.112,k)+Math.max(0,stride)*.062,s*(z+stride-.049-k*(raised?.275:.142))),
             v(x+j*s*.18,.094+Math.max(0,stride)*.14,s*(z+stride+k*(raised?-.198:.234)))];
   })
 }
 function wheelman(i,t,wheel,lift){
   const s=i%2?1:-1,x=i<2?-1.06:1.01,y=(i<2?.349:.335)+lift;
   t-=.012*sin(i*2);
   const f=t*2*pi,work=ss(.01,.215,t)-ss(.77,.984,t),pull=ss(.36,.46,t)-ss(.513,.62,t);
   const live=t>.225&&t<.352||t>.62&&t<.76;
   const shake=live?.006*sin(t*374):0;
   const h=.911-.508*work+.016*sin(f*3),z=2.08-.34*work+.119*pull;
   const dx=.026*sin(f*2+i)+.104*pull*(i<2?-1:1);
   const lean=.15+.51*work-.24*pull+.03*sin(f*5);
   if(wheel)wheel.position.z=s*.208*pull;
   const gun=(a,b,c)=>v(x+dx*(1-work)+a,y+(.554*(1-work))+b+shake,s*(1.191+.483*(1-work)+.208*pull+c));
   bar(gun(0,0,-.203),gun(0,0,.115),.029,steel);
   bar(gun(0,0,-.129),gun(0,0,-.048),.046,black);
   bar(gun(0,0,-.065),gun(0,0,.103),.077,yellow);
   bar(gun(0,0,.076),gun(0,0,.115),.069,night);
   lamp(gun(0,.072,.001),[.039,.012,.062],live?bright:cyan);
   line(gun(0,0,.054),gun(0,-.172,.102),.03,night);
   line(gun(-.114*s,.006,-.014),gun(.009*s,0,-.014),.026,black);
   umbilical(gun(0,-.156,.098),x+.362,s);
   suitUp(x,s,dx,h,z,lean,.045*sin(f*2+i),.358+.285*work-.21*pull,0,boots(x,s,z,work,.163*sin(3*f+i)*(1-work)),[gun(-.078*s,.004,-.018),gun(.009*s,-.087,.096)])
 }
 function chief(s,t,lift){
   const starter=s<0;
   const w=ss(.013,.228,t)-ss(.72,.951,t);
   const a=ss(.17,.283,t)-ss(.663,.77,t);
   const z=1.835-.331*w,h=.927-.127*w+.014*sin(t*24);
   const x=starter?.11:-.114,dx=.063*sin(t*10),turn=(starter?.52:-.18)+dx;
   const reach=starter?.3:.475,lean=.12+w*reach;
   let hands;
   if(starter){
     // Pit lollipop swings out of the driver's line of sight on release.
     const free=ss(.711,.89,t);
     const base=v(x+.232+dx,h+.104+.265*free,s*(z-.327-w*.097));
     const tip=base.clone().add(v(.31-.53*free,.598+.094*free,.585-.65*free));
     const mid=tip.clone().add(v(.022,.185,-.017));
     bar(base,tip,.019,steel);
     bar(between(base,tip,.063),between(base,tip,.387),.031,night);
     hands=[between(base,tip,.265),between(base,tip,.073)];
     const face=(u,vv,zz)=>mid.clone().add(v(u-.39*zz,vv,.39*u+zz));
     bar(face(-.032,0,0),face(.032,0,0),.222,night);
     for(let j of [-1,1]){
       rod(pipe,face(j*.032,0,0),face(j*.052,0,0),.195,free>.18?0x0dbc63:0xbc2011);
       if(free<=.18)lamp(face(j*.062,0,0),[.014,.059,.265],signal,[0,-.372,0]);
       else{
         lamp(face(j*.062,.011,j*.039),[.014,.046,.221],green,[-j*.925,-.372,0]);
         lamp(face(j*.062,-.039,-j*.072),[.014,.046,.127],green,[j*.735,-.372,0])
       }
     }
   }else{
     const tool=(u,b,zz)=>v(x+u+dx*.39,.948-.166*a+b+lift,z-.382-.237*a+zz);
     hands=[tool(-.093,.025,.057),tool(.096,.028,.055)];
     bar(tool(0,0,-.114),tool(0,0,.116),.055,steel);
     bar(tool(0,0,.007),tool(0,0,.086),.089,night);
     bar(tool(-.143,0,.033),tool(.143,0,.033),.024,yellow);
     lamp(tool(0,.088,.032),[.089,.012,.044],a>.93?cyan:bright);
     umbilical(tool(0,-.055,.086),x-.325,s,1)
   }
   suitUp(x,s,dx,h,z,lean,turn,.176+w*(starter?.144:.52),starter?1:2,boots(x,s,z,w*.22,.114*sin(18*t)*(1-w)),hands)
 }
 function dampers(lift,t){
   const deploy=ss(.012,.123,t)-ss(.863,.983,t);
   for(let s of [-1,1])for(let i of [-1,1]){
     const p=y=>v(i*.483,y,s*(.841+(1-deploy)*.287));
     const stop=.099+lift+.053*deploy;
     hardware(p(.021),[.221,.045,.155],black);
     bar(p(.038),p(.082),.067,steel);
     line(p(.049),p(.087),.061,yellow);
     bar(p(.084),p(stop),.035,steel);
     hardware(p(stop),[.16,.03,.134],night);
     pad(p(.009),[.415,.354,1],0xffffff,[-pi/2,0,0])
   }
 }
 let prev=null;
 root.userData.crew75=(rec,phase=0)=>{
   const hero=rec?.group&&GT.cars.get(rec.group)?.hero;
   if(prev&&hero!==prev){
     for(const wh of prev.userData.rig.wheels)wh.position.z=0;
     prev.position.y=0;
   }
   prev=hero;
   pit.visible=!!rec?.group;
   if(!pit.visible)return;
   const g=rec.group,liv=g.userData.livery;
   if(liv){team=col('#'+liv.body);team2=col('#'+liv.stripe)}
   pit.position.copy(g.position);pit.quaternion.copy(g.quaternion);pit.scale.copy(g.scale);
   for(const o of all)o.count=0;
   // Height is local to the high-detail render proxy. The board car's
   // position, suspension state, and turn resolution remain untouched.
   const lift=hero?.082*(ss(.124,.218,phase)-ss(.765,.862,phase)):0;
   if(hero)hero.position.y=lift;
   dampers(lift,phase);
   for(let i=0;i<4;i++)wheelman(i,phase,hero?.userData.rig.wheels[i],lift);
   chief(1,phase,lift);chief(-1,phase,lift);
   for(const o of all){o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true}
 }
}

// Red Mesa // wet tyre contact. One instanced draw for the whole grid,
// including the short ballistic fans and the lingering, wind-bent vapour.
function spraypack75(root){
 const T=THREE,cap=6144;
 let seed=7548103;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,2,3,0]);g.instanceCount=0;
 const channels=['centre75','drift75','water75'].map(name=>{
   const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage);
   g.setAttribute(name,a);return a
 });
 const [pos,vel,film]=channels;
 // Periodic turbulence map. Coarse water suspended close to the wheel
 // gradually resolves into a fine, broken edge as the spray disperses.
 let mist=null;
 function texture(){
  const n=128,buf=new Float32Array(n*n),data=new Uint8Array(n*n);
  for(let m=4;m<=n;m*=2){
   const layer=Float32Array.from({length:m*m},rnd),f=m/n;
   const mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
   for(let z=0;z<n;z++)for(let x=0;x<n;x++){
    const j=z*f|0,k=x*f|0,l=(k+1)%m,top=j*m,bot=((j+1)%m)*m;
    buf[z*n+x]+=Math.pow(m/4,-.55)*mix(
      mix(layer[top+k],layer[top+l],x*f-k),mix(layer[bot+k],layer[bot+l],x*f-k),z*f-j)
   }
  }
  for(let i=0;i<data.length;i++)data[i]=clamp(128+(buf[i]-1.425)*195,4,254);
  const t=new T.DataTexture(data,n,n,T.RedFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t
 }
 const m=new T.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,
  uniforms:{swirl75:{value:null},light75:{value:new T.Vector3()},haze75:{value:1},rainfall75:{value:0}},
  vertexShader:`
   attribute vec4 centre75,drift75,water75;
   uniform vec3 light75;
   uniform float haze75,rainfall75;
   varying vec4 field75;
   varying vec3 scattering75;
   varying vec2 q75;
   void main(){
    vec4 eye=modelViewMatrix*vec4(centre75.xyz,1.);
    float depth=max(.001,-eye.z);
    float life=water75.x,puff=water75.w,sz=centre75.w;
    vec3 dir=(modelViewMatrix*vec4(drift75.xyz,0.)).xyz;
    // The projected droplet direction includes perspective contraction.
    vec2 motion=dir.xy+eye.xy*dir.z/depth;
    float speed=length(motion);
    vec2 axis=motion/max(.0001,speed);
    float phase=water75.z*6.283185+(water75.z-.5)*life*1.77;
    if(puff>.5||speed<.0001)axis=vec2(cos(phase),sin(phase));
    vec2 other=vec2(-axis.y,axis.x);
    float radius=puff>.5?sz:max(sz,depth*.00063);
    float stretch=puff>.5?1.16:1.+min(12.,speed*.012/radius);
    eye.xy+=radius*(axis*position.x*stretch+other*position.y*drift75.w);
    gl_Position=projectionMatrix*eye;
    q75=position.xy;
    float rim=max(0.,dot(normalize(centre75.xyz-cameraPosition),light75));
    float glint=pow(rim,5.);
    float fade=smoothstep(puff>.5?1.55:.35,puff>.5?4.75:1.45,depth)*(1.-smoothstep(46.,92.,depth));
    field75=vec4(life,water75.y*fade*haze75,water75.z,puff);
    scattering75=mix(vec3(.91,1.02,1.15),vec3(.53,.655,.78),puff)*(1.+glint*1.4-.19*rainfall75);
    scattering75+=vec3(.72,.79,.87)*(1.-puff)*water75.z;
   }`,
  fragmentShader:`
   uniform sampler2D swirl75;
   varying vec4 field75;
   varying vec3 scattering75;
   varying vec2 q75;
   void main(){
    float rr=dot(q75,q75);
    if(rr>1.||field75.y<.0003)discard;
    float a=field75.y*(1.-smoothstep(.025,1.,rr));
    vec3 light=scattering75;
    if(field75.w>.5){
     vec2 drift=vec2(field75.z,field75.z*.43+field75.x*.091);
     float vapor=texture2D(swirl75,q75*.43+drift).r;
     float cloud=smoothstep(.06,.94,vapor*.79+.32*(1.-rr));
     a*=cloud*(1.04-.47*rr);
     light*=.87+.21*vapor;
    }else{
     a*=1.-.47*q75.x;
    }
    gl_FragColor=vec4(light,clamp(a,0.,1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 m.addEventListener('dispose',()=>{mist?.dispose();mist=null});
 const plume=new T.Mesh(g,m);
 plume.name='Red Mesa / wet wake';plume.visible=false;plume.frustumCulled=false;plume.renderOrder=5;
 plume.userData.softwareSkip=true;root.add(plume);
 const grid=new Map(),pool=[];
 let count=0,last=-1;
 function flush(){
  grid.clear();count=0;last=-1;g.instanceCount=0;plume.visible=false
 }
 root.userData.flushSpray75=flush;
 function emit(k,x,y,z,c,s,front,side,load,force,slide,storm,power,puff){
   if(count>=cap)return;
   const f=pool[count]??(pool[count]={});count++;
   const outward=.89+(rnd()-.5)*.20,axle=front?.86:-1.31;
   const hz=outward*side;
   f.x=x+k*(axle*c+hz*s);f.z=z+k*(hz*c-axle*s);
   f.floor=y;f.y=y+k*(.024+.06*rnd());
   const rear=front?.49:1,spin=slide*.65;
   const throwBack=(puff?1.6+rnd()*2.8:2.35+rnd()*8.45)*force*(.67+.33*rear);
   const across=(.32+1.97*rnd()+spin+storm*.21)*(front?1.28:1)*side*(.7+.4*force);
   f.vx=k*(-c*throwBack+s*across);f.vz=k*(s*throwBack+c*across);
   f.vy=k*(puff?.6+rnd()*1.44:.48+rnd()*3.06)*(.34+.57*rear+.19*storm+spin*.46)*(.77+.37*force);
   f.life=f.total=(puff?.47+rnd()*.48:.16+rnd()*.30)*(.64+.36*rear)*(.71+.32*force+.16*storm);
   f.puff=puff;f.k=k;f.seed=rnd();
   f.start=k*(puff?.10+rnd()*.16:.004+rnd()*.011);
   f.growth=k*(.56+rnd()*.89)*(.55+.48*rear)*(.8+.23*force);
   f.opacity=(puff?.068+.109*rnd():.34+.51*rnd())*power*(.75+.25*load)*(.6+rear*.4);
   f.width=puff?.76+rnd()*.3:1.
 }
 root.userData.spray75=(dt,time,wet,storm,replay78=null)=>{
   if(!wet||USAP.prefs.reduced||(!TABLE.preview&&usaMode()==='instant')||INK.skipMove){
     if(count||grid.size)flush();return
   }
   const y=S.camera.position.y;
   if(y>57||!Number.isFinite(time)){
     if(count||grid.size)flush();return
   }
   if(last>=0&&(time<last||time-last>.25))flush();
   const h=last<0?Math.max(.0,Math.min(.06,dt||0)):Math.max(.0,Math.min(.08,time-last));
   last=time;
   if(!h)return;
   const rain=+!!storm,density=1-smoothstep69(12,57,y);
   const cut=INK.cut,duel=cut&&(cut.kind==='overtake'||cut.kind==='slip');
   if(!mist){mist=texture();m.uniforms.swirl75.value=mist}
   for(let i=0;i<count;){
    const f=pool[i];
    f.life-=h;
    if(f.life<=0||f.y<f.floor-.015){
     pool[i]=pool[--count];pool[count]=f;continue
    }
    const drag=Math.exp(-h*(f.puff?1.87:.94));
    f.vx*=drag;f.vz*=drag;f.vy=f.vy*drag-h*f.k*(f.puff?.49:9.8);
    if(f.puff){
     f.vx+=h*.7*f.k;f.vz+=h*.39*Math.sin(f.seed*40+time*8)*f.k;
    }
    f.x+=f.vx*h;f.y+=f.vy*h;f.z+=f.vz*h;i++
   }
   for(const r of S.cars.values()){
    const obj=r.group,k=obj.scale.x,p=obj.position,theta=obj.rotation.y;
    if(!obj.visible||!(k>0)||(replay78?replay78.car!==obj:r.parked||r.player?.removedFromTrack)){grid.delete(obj);continue}
    const d=dyn74.get(obj.userData.rig);
    const boost=replay78?(replay78.boost?1:.56):duel?(cut.pl===r.player?1:cut.rival===r.player?.73:0):0;
    let prev=grid.get(obj);
    if(!prev){prev={x:p.x,z:p.z,a:theta,tank:new Float32Array(8)};grid.set(obj,prev)}
    const dx=p.x-prev.x,dz=p.z-prev.z,travel=Math.hypot(dx,dz)/k;
    const speed=travel/h,spin=(replay78?replay78.spin:r.spinning)?1:0,slip=clamp(Math.max(spin,d?.slip||0),0,1);
    const motion=clamp(Math.max(speed/19,r.motion||0,r.spray32||0,boost,spin*.88),0,1);
    const dist=p.distanceTo(S.camera.position),level=density*(1-smoothstep69(39,87,dist));
    const pressure=motion*(1+.46*boost+.27*slip+.24*rain);
    if(level>.025&&motion>.046&&travel<Math.max(2.2,h*174)){
      const da=Math.atan2(Math.sin(theta-prev.a),Math.cos(theta-prev.a));
      const rate=h*(.44+.56*motion)*(.38+level*.62)*(1+.24*rain+.27*boost);
      for(let i=0;i<4;i++){
       const front=i>1,side=i%2?1:-1;
       const load=clamp(d?.wheels[i].load||1,.15,2);
       const power=pressure*(.51+.49*level);
       const volume=rate*(.67+.33*load)*(front?.51:1);
       for(let puff=0;puff<2;puff++){
        const slot=2*i+puff;prev.tank[slot]+=volume*(puff?69:225);
        const n=Math.floor(prev.tank[slot]);prev.tank[slot]-=n;
        for(let j=0;j<n;j++){
         const t=(j+rnd())/n,a=prev.a+t*da;
         emit(k,prev.x+t*dx,p.y,prev.z+t*dz,Math.cos(a),Math.sin(a),front,side,load,motion,slip,rain,power,puff);
        }
       }
      }
    }
    prev.x=p.x;prev.z=p.z;prev.a=theta
   }
   plume.visible=count>0;g.instanceCount=count;
   if(!count)return;
   m.uniforms.light75.value.copy(F68.sun);
   m.uniforms.haze75.value=density;m.uniforms.rainfall75.value=rain;
   for(let i=0;i<count;i++){
    const f=pool[i],life=1-f.life/f.total,expansion=f.puff?life*f.growth:0;
    const dim=1-smoothstep69(.10,1,life);
    pos.setXYZW(i,f.x,f.y,f.z,f.start+expansion);
    vel.setXYZW(i,f.vx,f.vy,f.vz,f.width);
    film.setXYZW(i,life,f.opacity*dim,f.seed,f.puff)
   }
   for(const a of channels){
    a.clearUpdateRanges?.();a.addUpdateRange?.(0,count*4);a.needsUpdate=true
   }
 }
}

// A single reverse frustum feeds the main display and two outboard crops.
// The viewer looks down +X. Mirror display right is car +Z.
function glassPack75(hero){
 const T=THREE,panels=[];
 for(const side of [-1,1]){
   const mat=new T.ShaderMaterial({
    uniforms:{rear:{value:null},shift:{value:side}},
    vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 coord;uniform sampler2D rear;uniform float shift;void main(){gl_FragColor=vec4(texture2D(rear,vec2(.5-shift*.266-(coord.x-.5)*.39,.48+(coord.y-.5)*.86)).rgb*.85,1.);}'
   });
   const panel=new T.Mesh(new T.PlaneGeometry(.130,.071),mat);
   panel.rotation.y=-Math.PI/2;panel.position.set(.295,.874,side*.966);
   panel.visible=false;hero.userData.rig.body.add(panel);panels.push(panel)
 }
 hero.userData.panels75=panels
}
function rearPack75(){
 const T=THREE,cam=new T.PerspectiveCamera(35,4.4,.16,1150);
 const texture=new T.WebGLRenderTarget(touch79?440:880,touch79?100:200,{type:target79(S.renderer)});
 const stage=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={rear:{value:texture.texture},aspect:{value:1},exposure:{value:1}};
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 p;uniform sampler2D rear;uniform float aspect,exposure;
 void main(){
   float width=clamp(.87/aspect,.255,.61),ht=width*aspect/4.65;
   vec2 uv=vec2((p.x-.5)/width+.5,1.+(p.y-.949)/ht);
   vec2 q=abs(uv-.5);
   float edge=max((q.x-.5)*4.65,q.y-.5);
   edge=max(edge,(q.x-.475)*4.65+q.y-.5);
   if(edge>.078)discard;
   vec3 rgb;
   if(edge>0.){
     rgb=vec3(.007,.009,.011);
     if(edge>.055)rgb=vec3(.079,.079,.081)*(.41+.6*uv.y);
     if(edge<.009)rgb=vec3(.25,.226,.212);
     if(uv.y<-.047&&q.x<.062)rgb=vec3(.99,.146,.023);
   }else{
     vec3 col=texture2D(rear,vec2(.5-(uv.x-.5)*.874,.495+(uv.y-.5)*.82)).rgb*exposure;
     col=clamp(col*(2.51*col+.03)/(col*(2.43*col+.59)+.14),0.,1.);
     rgb=col*vec3(.90,.953,1.)*(1.-.38*dot(q,q));
     rgb+=.032*smoothstep(.83,.88,uv.y-.12*uv.x);
     if(q.x>.352&&q.x<.357&&uv.y<.1)rgb=vec3(.94,.7,.33);
   }
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat);mesh.frustumCulled=false;stage.add(mesh);
 let hud=false;
 function prepare(r,c){
   hud=false;
   for(const k of GT.cars.values())for(const w of k.hero.userData.panels75||[])w.visible=false;
   const driver=run75?.kind==='mirror'||(!TABLE.preview&&!reel72&&!USA.shot&&!INK.cut&&!reeling36&&S.cam.mode==='cockpit');
   const car=driver?(run75?.list[0].r.group||camFollowCar()?.group):GT.focus;
   if(!car?.visible||c.position.y>=48||reel72)return;
   const wings=GT.cars.get(car)?.hero.userData.panels75;
   if(!wings&&!driver)return;
   const point=car.worldToLocal(c.position.clone());
   if(!driver&&(point.x>.35||point.y>3.6||point.lengthSq()>92))return;
   cam.position.copy(car.localToWorld(new T.Vector3(-1.57,1.17,0)));
   cam.lookAt(car.localToWorld(new T.Vector3(-14,.46,0)));
   const target=r.getRenderTarget(),auto=r.shadowMap.autoUpdate,needed=r.shadowMap.needsUpdate;
   try{
     car.visible=false;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;
     r.setRenderTarget(texture);r.render(S.scene,cam);
   }finally{r.setRenderTarget(target);car.visible=true;r.shadowMap.autoUpdate=auto;r.shadowMap.needsUpdate=needed}
   if(wings)for(const w of wings){w.visible=true;w.material.uniforms.rear.value=texture.texture}
   hud=driver;uniforms.aspect.value=r.domElement.width/r.domElement.height;uniforms.exposure.value=F68.grey?1.11:.91;
 }
 function present(r){
   if(!hud)return;
   const auto=r.autoClear;
   try{r.autoClear=false;r.render(stage,flat)}finally{r.autoClear=auto}
 }
 return {prepare,present,texture,dispose(){mat.dispose();mesh.geometry.dispose();texture.dispose()}}
}

function dress74(root){
 const T=THREE,V=T.Vector3, pi=Math.PI,tau=pi*2, sin=Math.sin,cos=Math.cos,pow=Math.pow;
 let seed=902417;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const main=S.curve.getSpacedPoints(680),path=S.line40?main.concat(S.line40.getSpacedPoints(135)):main;
 const half=S.roadHalf,height=S.usa.heightAt;
 const avoid=[[24,5,13],[44,25,7],[23,18,9],[-62,-37,8],[-74,-33,6],[104,-16,4]];
 for(const [u,d,r] of [[.975,-17,21],[.035,-17,18],[.025,-9,10]]){
  const p=S.curve.getPointAt(u),t=S.curve.getTangentAt(u);
  avoid.push([p.x-t.z*d,p.z+t.x*d,r])
 }
 if(S.line40){const p=S.line40.getPointAt(.5);avoid.push([p.x,p.z,17])}
 function free(x,z,r){
  if(Math.abs(x)>161-r||Math.abs(z)>125-r)return false;
  const a=(half+.88+r)**2;
  for(const p of path)if((x-p.x)**2+(z-p.z)**2<a)return false;
  for(const p of avoid)if((x-p[0])**2+(z-p[1])**2<(p[2]+r)**2)return false;
  return true
 }
 const pos=[],col=[],ix=[];
 function geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  pos.length=col.length=ix.length=0;return g
 }
 function mount(o,name,shadow=true){o.name=name;o.castShadow=shadow;o.receiveShadow=true;root.add(o);return o}
 function bridge(i,n,j){
  const a=i+j,b=i+(j+1)%n;
  ix.push(a,a+n,b,b,a+n,b+n)
 }
 // The basal apron, resistant ledges, recessed cap and eroded crown are
 // separate rings. Long fracture columns cut through them vertically.
 const strata=[[0,1.08],[.11,.83],[.21,.67],[.236,.64],[.249,.61],[.257,.66],[.277,.66],[.31,.59],[.365,.52],[.38,.5],[.396,.49],[.406,.53],[.42,.53],[.47,.505],[.58,.49],[.65,.49],[.72,.47],[.79,.463],[.86,.47],[.9,.455],[.915,.43],[.93,.475],[.962,.471],[.976,.457],[.99,.427],[1,.38],[1.001,.33]];
 const pinnacles=[[0,1.08],[.18,.73],[.27,.62],[.288,.595],[.295,.655],[.329,.64],[.37,.52],[.48,.48],[.7,.44],[.87,.432],[.91,.395],[.939,.445],[.966,.445],[1,.358]];
 function cliff(x,z,r,h,d,angle,detail=1,slant=0){
  const n=detail===2?84:detail?36:21,start=pos.length/3, rings=detail===2?strata:pinnacles;
  const phase=R()*tau,bias=.8+R()*.26,bend=(R()-.5)*.16;
  const cols=Array.from({length:detail===2?21:9},()=>R());
  const fingers=Array.from({length:n},(_,i)=>{
   const a=i*tau/n,ax=cos(a),az=sin(a),s=pow(pow(Math.abs(ax),4)+pow(Math.abs(az),4),-.25);
   const notch=cols[Math.floor(i*cols.length/n)];
   const fissure=(1-pow(Math.abs(sin(7*a+phase)),.3))*(.65+.35*R());
   const erosion=.059*sin(5*a+phase)+.04*cos(13*a)+(.1-.17*notch)-fissure*.2;
   const y=.018*sin(3*a+phase)+.022*cos(5*a)+.012*R()-.049*notch-.028*fissure;
   return [s*ax,s*az,erosion,y,1-fissure*.55-notch*.09]
  });
  for(let j=0;j<rings.length;j++){
   const [v,k]=rings[j],ledge=rings[j+1]&&k<rings[j+1][1]?.59:1;
   for(let i=0;i<n;i++){
    const [a,b,erosion,fault,occ]=fingers[i];
    const rj=r*k*(1+erosion*(v<.36?1.38:1)+(.053*R()-.027)+.03*sin(13*v+i*1.79));
    const u=a*rj+r*bend*v,w=b*rj*d;
    const rise=h*(v+fault*pow(v,4)+slant*v*a*.05+sin(i*.54+v*34)*.006);
    pos.push(x+u*cos(angle)-w*sin(angle),rise-.52,z+u*sin(angle)+w*cos(angle));
    const oc=bias*(.72+.28*occ)*ledge*(.94+R()*.08);
    const sand=v<.22?1-(v/.22):0;
    col.push((.405+.086*sand)*oc,(.106+.094*sand)*oc,(.041+.047*sand)*oc);
    if(j)bridge(start+(j-1)*n,n,i)
   }
  }
  // Blend rim fractures into a broad sloping cap rather than a pinwheel fan.
  const rim=pos.length/3-n,xx=x+r*bend*cos(angle),zz=z+r*bend*sin(angle);
  for(const k of (detail===2?[.79,.5,.21]:[.63,.27])){
   const row=pos.length/3;
   for(let i=0;i<n;i++){
    const j=(rim+i)*3,u=(pos[j]-xx)*k,w=(pos[j+2]-zz)*k;
    const cap=h*(1+.012*sin(u*.6+phase)+.009*sin(w*.74)+.011*k);
    pos.push(xx+u,cap-.52+(pos[j+1]+.52-cap)*pow(k,5),zz+w);
    col.push(.5*bias,.201*bias,.094*bias);bridge(row-n,n,i)
   }
  }
  const mid=pos.length/3;
  pos.push(xx,h*(1+.012*sin(phase))-.52,zz);col.push(.55*bias,.217*bias,.101*bias);
  for(let i=0;i<n;i++)ix.push(mid,mid-n+(i+1)%n,mid-n+i)
 }
 // Distinct skyline from each approach: staggered stacks overlaid on the
 // radio plateau; two needles at the end of the launch straight; a broken
 // sandstone ridge behind the service road; the twin hand formations.
 const outcrops=[
  [-133,-89,29,20,.64,.55],[-90,-104,31,27,.54,.04],[-39,-111,33,18,.55,.12],
  [6,-107,19,22,.72,-.4],[30,-115,10,30,.85,.5],[80,-113,33,18,.44,.04],
  [125,-88,26,21,.63,.64],[126,-49,22,21,.87,.25],[142,-42,10,29,.84,-.2],
  [144,7,13,17,1,0],[146,76,19,12,.64,1.28],
  [84,112,24,10,.45,-.2],[34,105,26,23,.56,.23],[7,103,10,16,.72,-.39],
  [-36,111,31,15,.64,.15],[-98,109,15,23,.92,-.13],[-132,83,22,12,.73,-.15],
  [-144,20,23,31,.71,.06],[-117,-5,12,8,.72,.42],[67,39,15,9,.67,-.18],
  [-56,-67,15,10,.67,-.18],[50,-20,12,8,.56,-.15],[-96,12,11,5,.64,-.5]
 ];
 for(const [x,z,r,h,d,ang] of outcrops){
  cliff(x,z,r,h,d,ang,2,R()-.5);
  for(let i=0;i<6;i++){
   const a=(i/6+R()*.075)*tau,l=(.52+R()*.27)*r,u=cos(a)*l,w=sin(a)*l*d;
   const cx=x+cos(ang)*u-sin(ang)*w,cz=z+sin(ang)*u+cos(ang)*w,rad=r*(.12+R()*.21);
   if(!free(cx,cz,rad*1.32)&&Math.abs(z)<85&&Math.abs(x)<117)continue;
   const thumb=i===2||i===5;
   cliff(cx,cz,rad,h*(thumb?.66+R()*.32:.13+R()*.43),.62+R()*.37,ang+.29*R(),thumb?1:0,R()*2-1)
  }
 }
 for(let i=0;i<37;i++){
  const a=(i+R()*.25)*tau/37;
  cliff(204*cos(a),167*sin(a),28+R()*25,10+pow(R(),2)*35,.56+R()*.29,a+pi*.5,0,R())
 }
 // Continue the bounded terrain beyond the sand tile under the outer peaks.
 for(let k=0;k<4;k++){
  const row=pos.length/3;
  for(let i=0;i<128;i++){
   const a=-tau*i/128,rr=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)));
   const t=k/3;
   pos.push((156*rr+56*t)*cos(a),-.33+t*(.66+.26*sin(a*15)),(120*rr+57*t)*sin(a));
   col.push(.54,.24,.1);if(k)bridge(row-128,128,i)
  }
 }
 const rock=new T.MeshStandardMaterial({roughness:.92,vertexColors:true});
 rock.customProgramCacheKey=()=>'Navajo74';
 rock.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 bed74;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbed74=position;');
  sh.fragmentShader=noise68+'varying vec3 bed74;\n'+sh.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q74=bed74.xz;
    float z74=bed74.y;
    float s74=z74+.72*n68(q74*.06)+.17*n68(q74*.52)+.045*n68(q74*2.4)+.08*sin(q74.x*.17);
    float h74=n68(vec2(s74*.78,q74.y*.02));
    float l74=n68(vec2(6.23*s74,q74.x*.2));
    float iron74=n68(q74*.86+.1*n68(q74*4.+z74)+.006*z74);
    float calcite74=smoothstep(.58,.72,h74+.12*l74);
    float wall74=smoothstep(.12,.51,iron74+(.065*h74));
    float mark74=1.-smoothstep(.022,.092,abs(fract(s74*.49+.23*h74)-.36));
    float wear74=n68(q74*11.+vec2(z74*8.,s74*5.1))-.5;
    float fiss74=smoothstep(.2,.38,n68(q74*2.4+.06*s74));
    diffuseColor.rgb*=mix(vec3(.79,.65,.61),vec3(1.35,1.92,2.39),calcite74);
    diffuseColor.rgb*=(.58+.42*wall74)*(.88+.12*fiss74)*(.85+.27*l74+.19*wear74);
    diffuseColor.rgb*=1.-.33*mark74;
    diffuseColor.rgb+=vec3(.091,.048,.026)*(1.-smoothstep(.0,4.,z74))*(.35+h74);
        vec2 cl75=vec2(q74.x*.7+q74.y*.77,z74);
    vec2 rd75=vec2(q74.y*.7-q74.x*.77,z74);
    float slip75=n68(cl75*.21)+.48*n68(rd75*.81)+.17*n68(cl75*2.6);
    vec2 seam75=cl75+vec2(.48*slip75,.36*slip75+.062*wear74+.045*cl75.x);
    float silt75=n68(seam75*vec2(.33,1.39))*.46+n68(rd75*vec2(.96,3.36))*.27+n68(seam75*vec2(2.1,7.2))*.16+n68(rd75*vec2(6.96,16.33))*.11;
    float wash75=smoothstep(.29,.71,.16*silt75+.38*n68(rd75*.19)+.46*n68(cl75*.36));
    float joint75=1.-smoothstep(.006,.064,abs(n68(seam75*vec2(.53,.12))-.54));
    float mineral75=smoothstep(.42,.64,silt75-.081*joint75);
    float band75=1.-smoothstep(.024,.096,abs(fract(.36*seam75.y+.27*slip75)-.35));
    float rough74=.45*silt75+.31*mineral75-.152*joint75+.12*wear74-.05*band75;
    diffuseColor.rgb=mix(diffuseColor.rgb, vColor.rgb*vec3(.98,1.15,1.22),.57);
    diffuseColor.rgb*=mix(vec3(.48,.39,.36),vec3(1.15,1.38,1.58),mineral75)*(.72+.55*wash75);
    diffuseColor.rgb+=vec3(.027,.024,.022)*(.45+wash75);
    diffuseColor.rgb*=(1.-.26*joint75)*(1.-.23*band75);

    `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+vec3(-dFdx(rough74),-dFdy(rough74),0.)*.37);
    `)
 };
 mount(new T.Mesh(geometry(),rock),'Kayenta / iron beds');

 // Low wind-carved sandstone fragments in sorted scree fans. The surface
 // is shallow near the sand and worn on top; do not cast thousands of tiny shadows.
 const pebbles=[],medium=[],clusters=[];
 function debris(x,z,r,hh,theta,warm=1){
  const y=height(x,z),big=r>.28;
  const a=big?medium:pebbles;
  const t=.41+R()*.61;
  a.push([x,y-.08*r,z,r,hh,r*(.42+.48*R()),theta,
   .43*t*warm,.168*t*(1.32-.32*warm),.075*t]);
 }
 for(let i=0;i<805;i++){
  const u=R(),p=S.curve.getPointAt(u),t=S.curve.getTangentAt(u),side=R()<.5?-1:1;
  let l=half+1.32+pow(R(),2.7)*34;
  const x=p.x-t.z*l*side,z=p.z+t.x*l*side;
  const r=Math.min(.64*(l-half-1.09),.18+1.14*R()**3);
  if(!free(x,z,r*1.6))continue;
  clusters.push([x,z,r]);
  const a=R()*tau;
  for(let j=0;j<6;j++){
   const b=a+R()*1.1,h=j===0?0:r*(.15+R()*2.4),k=j===0?r:r*(.09+R()*.43),xx=x+h*cos(b),zz=z+h*sin(b);
   if(j&&h>r&& !free(xx,zz,k*1.1))continue;
   debris(xx,zz,k,k*(.44+.67*R()),a+R(),.82+R()*.4)
  }
 }
 // Windrows along the shoulder, running *with* the track instead of
 // placing a uniform confetti of noise across the scene.
 for(let i=0;i<283;i++){
  const u=R(),p=S.curve.getPointAt(u),t=S.curve.getTangentAt(u),side=R()<.5?-1:1;
  for(let j=0;j<6;j++){
   const l=(half+1.1+R()**2*1.65)*side,d=R()*3.7;
   const x=p.x-t.z*l+t.x*d,z=p.z+t.x*l+t.z*d;
   const r=.048+.139*R()**2;
   if(free(x,z,r))debris(x,z,r,r*(.68+.46*R()),R()*tau,1.11)
  }
 }
 function flake(items,n,small){
  const rings=small?[[1,-.32],[.65,.81]]:[[.92,-.37],[1,.31],[.85,.47],[.76,.75],[.57,.85]];
  for(let j=0;j<rings.length;j++){
   const [r,h]=rings[j];
   for(let k=0;k<n;k++){
    const a=k*tau/n,b=r*(.85+R()*.27),shade=.37+j/rings.length*.98;
    pos.push(cos(a)*b,h+.28*cos(a)+.1*R(),sin(a)*b);
    col.push(shade,shade,shade*.95);
    if(j)bridge((j-1)*n,n,k)
   }
  }
  const mid=pos.length/3;
  pos.push(0,.86,0);col.push(1.42,1.56,1.69);
  for(let i=0;i<n;i++)ix.push(mid,mid-n+(i+1)%n,mid-n+i);
  const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.96});
  const mesh=mount(new T.InstancedMesh(geometry(),mat,items.length),small?'Ferric shale / chips':'Ferric shale / fans',!small);
  const obj=new T.Object3D(),c=new T.Color();
  items.forEach(([x,y,z,w,h,d,a,r,g,b],i)=>{
   obj.position.set(x,y,z);obj.scale.set(w,h,d);
   obj.rotation.set(.58*R()-.29,a,.4*R()-.23);obj.updateMatrix();
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,c.setRGB(r,g,b))
  })
 }
 flake(pebbles,5,true);flake(medium,8,false);
 // Crooked lance leaves on yucca rosettes, ochre grass and slender seed
 // spikes. Each rosette shares its own gust, weighted toward the tips.
 const bends=[];
 function vertex(x,y,z,c,k,b){
  pos.push(x,y,z);col.push(c[0]*k,c[1]*k,c[2]*k);bends.push(b)
 }
 function yucca(x,z,s,large=false){
  const y=height(x,z)-.069*s;
  const green=R()<.64;
  const live=green?[.19,.251,.128]:[.58,.34,.095],dead=[.322,.181,.053],dust=[.76,.56,.196];
  const n=large?19:11,spread=R()*tau;
  for(let i=0;i<n;i++){
   const u=i/n,a=i*2.39996+spread,dx=cos(a),dz=sin(a),k=pos.length/3;
   const w=(large?.048:.031)*s*(.55+.74*R()),l=s*(.18+.78*u)*(.8+.45*R()),h=s*(.38+.64*(1-u))*(.62+.4*R());
   const c=u>.77?dead:live,tone=.72+R()*.54;
   vertex(x-w*dz,y,z+w*dx,c,.11,0);
   vertex(x+w*dz,y,z-w*dx,c,.16,0);
   if(large){
    vertex(x+dx*l*.37-dz*w*1.14,y+h*.68,z+dz*l*.37+dx*w*1.14,c,.64*tone,.018*s);
    vertex(x+dx*l*.37+dz*w*1.14,y+h*.68,z+dz*l*.37-dx*w*1.14,c,.94*tone,.018*s);
    vertex(x+dx*l,y+h,z+dz*l,i%5===0?dust:c,1.46*tone,.055*s);
    ix.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
   }else{
    vertex(x+dx*l*.69,y+h,z+dz*l*.69,i%4===0?dust:c,1.26*tone,.072*s);
    ix.push(k,k+1,k+2)
   }
  }
  if(large&&R()<.34){
   const a=R()*tau,dx=cos(a),dz=sin(a),w=.022*s,bend=.16*s,top=s*(1.38+R()*.68),k=pos.length/3;
   vertex(x-w*dz,y,z+w*dx,dead,.29,0);vertex(x+w*dz,y,z-w*dx,dead,.52,0);vertex(x+bend*dx,y+top,z+bend*dz,dust,1,.097*s);ix.push(k,k+1,k+2);
   const flower=R()<.56?[.94,.51,.068]:[.69,.175,.042];
   for(let i=0;i<10;i++){
    const v=1-i*.034,b=2.399*i,l=(.066+.094*i/9)*s,bx=x+dx*bend*v,bz=z+dz*bend*v,k=pos.length/3;
    vertex(bx,y+v*top,bz,dead,.5,.097*s*v);
    vertex(bx+l*cos(b),y+v*top+s*.035,bz+l*sin(b),flower,.73,.106*s*v);
    vertex(bx+l*cos(b+.4),y+v*top+s*.102,bz+l*sin(b+.4),flower,1.7,.113*s*v);
    ix.push(k,k+1,k+2)
   }
  }
 }
 for(const [x,z,r] of clusters){
  const s=.28+R()**1.32*.96,dir=R()*tau;
  for(let j=0;j<4;j++){
   const l=r+s*(.18+R()*2.8),a=dir+R()*1.57;
   const xx=x+l*cos(a),zz=z+l*sin(a),ss=j===0?s:s*(.21+R()*.44);
   if(free(xx,zz,ss))yucca(xx,zz,ss,j===0&&s>.5)
  }
 }
 const g=geometry();g.setAttribute('flex74',new T.Float32BufferAttribute(bends,1));
 const leaves=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.91});
 const grass=mount(new T.Mesh(g,leaves),'Needlegrass / desert spoons');
 const wind={value:0};
 grass.onBeforeRender=()=>{wind.value=usaMode()==='instant'?0:USA.time};
 leaves.customProgramCacheKey=()=>'Sage74';
 leaves.onBeforeCompile=sh=>{
  sh.uniforms.wind74=wind;
  sh.vertexShader='uniform float wind74;attribute float flex74;\n'+sh.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    float sway74=sin(position.x*.48+position.z*.31+wind74*2.74);
    transformed.xz+=vec2(1.,-.34)*flex74*(.85*sway74+.46*sin(wind74*4.8+position.z*1.47));`)
 };
}


// GT Apex | The spline owns the car centre. Only the axles and sprung mass
// move relative to it. X is forward, Z is right, distances are car-local metres.
// Rigs and contact traces stay outside player records, snapshots and RNG logic.

function chassis74(rig,rec,model,time){
 const n=teamIndex(rec.player),style=STYLES[n];
 const damaged=[9,6,12,5,10,7,13,14][n];
 const wheels=rig.wheels.map((wheel,i)=>{
  const hub=wheel.parent,{x,y,z}=hub.position;
  return {wheel,hub,x,z,radius:y,wear:!!(damaged & (1<<i)),phase:wheel.rotation.z,
   // Spring parameters, sprung displacement and velocity relative to static ride height.
   freq:Math.sqrt((x>0?41000:45000)/(228+32*style[5]))*(1.06-.82*style[4]),
   damping:.67-.4*style[4],stroke:0,v:0,load:1,lift:0,x0:0,z0:0,draw:false}
 });
 return {wheels,n,t:time,x:model.position.x,z:model.position.z,yaw:model.rotation.y,
  vx:0,vz:0,ax:0,az:0,k:0,slip:0,heat:0,roll:0,pitch:0,miles:0,
  spin:false,stage:rec.wear||0,charge:0,tyre:0,drive:0,sway:.89+style[4]*1.4,dive:.88+style[5]*2.3}
}
// USA ribbons alternate every 1/552 lap; they extend 13 tiles either side
// of each timing line. Wheel travel at the lip depends on tread overlap.
function curb74(rec,w,scale,relative){
 if(rec.move40||rec.player?.pit40?.step)return 0;
 const c=Math.cos(relative),s=Math.sin(relative);
 const lateral=-rec.laneVal+scale*(w.z*c-w.x*s);
 const overlap=clamp((Math.abs(lateral)-S.roadHalf)/(.24*scale)+.72,0,1);
 if(!overlap)return 0;
 const track=TABLE.track,u=rec.u+(w.x*c+w.z*s)*scale/(track.spacesCount*8.6);
 for(let j=0;j<track.corners.length;j++){
  if((j===2?-1:1)*lateral<0)continue;
  const a=(frac(u-track.corners[j].cornerLineIndex/track.spacesCount+.5)-.5)*552;
  if(Math.abs(a)<13)return overlap*(.063+.016*Math.cos(Math.PI*2*a))/scale
 }
 return 0
}
function physics74(rec,dt,time){
 const model=rec.group,rig=model.userData.rig,scale=model.scale.x;
 if(!rig||rig.wheels.length!==4||!(dt>0)||!Number.isFinite(time)||!(scale>.01))return;
 const p=model.position,yaw=model.rotation.y;
 let d=dyn74.get(rig);
 const advance=!!d&&time!==d.t;
 const step=Math.min(.08,dt);
 if(!d){d=chassis74(rig,rec,model,time);dyn74.set(rig,d)}
 const parked=!model.visible||rec.parked;
 // Do not differentiate teleports, setup-camera cuts, or the end of a skip.
 let dx=(p.x-d.x)/scale,dz=(p.z-d.z)/scale;
 const jump=parked||dt>.2||time<d.t||time-d.t>.25||Math.hypot(dx,dz)>Math.max(2,step*174);
 let da=Math.atan2(Math.sin(yaw-d.yaw),Math.cos(yaw-d.yaw));
 d.t=time;d.x=p.x;d.z=p.z;d.yaw=yaw;
 if(jump){
  d.vx=d.vz=d.ax=d.az=d.slip=d.k=0;dx=dz=da=0;
  d.wheels.forEach(w=>{w.draw=false;w.v=w.stroke=w.lift=0});
 }
 if(debris74)debris74.tick(time,step);
 const spin=!!rec.spinning&&!jump,stage=model.userData.damage31?.level||0;
 const moving=advance&&!jump&&Math.abs(dx)+Math.abs(dz)>1e-7;
 const wet=INK.pave32?.wet,brake=clamp(+rec.braking||0,0,1);
 const ch=Math.cos(yaw-da*.5),sh=Math.sin(yaw-da*.5),mid=dx*ch-dz*sh,side=dx*sh+dz*ch;
 const rawX=dx/step,rawZ=dz/step,velocity=Math.hypot(rawX,rawZ);
 const speed=clamp(velocity/18,0,1),slipAngle=Math.atan2(side,Math.abs(mid)+2*step);
 // Printed track coordinates are piecewise linear. Filter world velocity
 // before differentiating, so a tangent seam is not a one-frame collision.
 const sample=1-Math.exp(-step*16);
 const ax=(rawX-d.vx)*sample/step,az=(rawZ-d.vz)*sample/step;
 // The board animator compresses travel time. Limit transferred loads by the
 // combined tyre friction circle, especially on standing water.
 const traction=(wet?1.02:1.62)+.38*speed*speed;
 const gain=Math.min(.102,traction/Math.max(.001,Math.hypot(ax,az)));
 const alpha=1-Math.exp(-step*24),smooth=1-Math.exp(-step*18);
 d.ax+=((ax*ch-az*sh)*gain-d.ax)*alpha;
 d.az+=((ax*sh+az*ch)*gain-d.az)*alpha;
 d.vx+=ax*step;d.vz+=az*step;
 const grip=Math.hypot(d.ax,d.az)/traction;
 const slide=spin?1:clamp((Math.abs(slipAngle)-.09)*1.65*speed+Math.max(0,grip-.84)*.82,0,1);
 d.slip+=(slide-d.slip)*alpha;
 const braking=Math.max(brake,clamp(-d.ax/traction,0,1)*speed);
 d.heat=clamp(d.heat*Math.exp(-step*.53)+step*braking*(.2+speed*2.7),0,1);
 rig.tail.emissiveIntensity=.38+braking*2.3+.22*d.heat;
 // Ackermann steering with a countersteer term for lateral velocity. A short
 // phase lead from the track tangent keeps the front wheels turning into bends.
 const curve=da/(Math.sign(mid||1)*Math.max(.05,Math.abs(mid),step*4));
 const pre=rec.move40?0:-(rec.turn||0)*.105*speed;
 const lock=spin?-.21*Math.sign(da||1):.83*curve+pre-.29*slipAngle+.13*(rec.steerFX||0);
 d.k+=(clamp(lock,-.244,.244)-d.k)*smooth;
 const torque=Math.max(0,d.ax)*speed,loadYaw=rec.signature?.bank||0;
 d.drive+=(torque-d.drive)*smooth;
 const wheelspin=clamp(d.drive*(wet?.24:.12),0,.36);
 const lockup=spin?.83:clamp(braking*braking*(wet?.31:.14),0,.42);
 d.miles+=Math.hypot(dx,dz);
 let sum=0,lateral=0,longitudinal=0,hit=0;
 const steps=Math.ceil(step*180),h=step/steps;
 for(const w of d.wheels){
  const front=w.x>0,sz=Math.sign(w.z),sx=front?1:-1;
  const steering=front?Math.atan(2.07*d.k/(1+w.z*d.k)):0;
  const travel=(mid+da*w.z)*Math.cos(steering)-(side-da*w.x)*Math.sin(steering);
  w.phase=(w.phase-travel*(1-lockup+(front?0:wheelspin))/w.radius)%(2*Math.PI);
  w.wheel.rotation.z=w.phase;
  const fault=stage===2&&w.wear;
  // Wheel load relative to mg/4: 46 cm CG height, 2.07 m wheelbase,
  // 1.58 m track. Downforce rises with velocity squared.
  const load=clamp(1+.24*speed*speed-.46*sx*d.ax-.58*sz*d.az+.16*sx*brake,.08,2.6);
  w.load=load;
  const warp=fault?-.018+.014*Math.sin(w.phase):0;
  const edge=curb74(rec,w,scale,(rec.yawFX||0)+(rec.spin||0));
  const rough=.0045*speed*(Math.sin(d.miles*4.18+w.x*4.18+w.z)+Math.sin(d.miles*7.6+w.x*7.6-w.z));
  const lift=edge+warp+rough-.011*(load-1);
  hit=Math.max(hit,edge-w.lift);
  const old=w.lift;w.lift=lift;
  const target=.067*(1-load)-.028*sz*loadYaw;
  // Independent damped quarter-car suspension, semi-implicit Euler, <=1/180 s.
  // Velocity damper sees the rising wheel; cap kerb impulses and travel stops.
  for(let j=1;j<=steps;j++){
   const stroke=old+(lift-old)*j/steps+target-w.stroke;
   const compression=clamp((lift-old)/step,-.86,.86)-w.v;
   const a=w.freq*w.freq*stroke+2*w.damping*w.freq*compression;
   w.v+=h*a;w.stroke=clamp(w.stroke+h*w.v,-.103,.104)
  }
  w.hub.position.y=w.radius+lift;
  w.hub.scale.y=clamp(1-.027*(load-1)+warp*.6,.944,1.023);
  w.hub.rotation.y=steering;
  w.hub.rotation.x=-sz*clamp((load-1)*.032,-.02,.048)+(fault?.015*Math.sin(2*w.phase):0);
  sum+=w.stroke;lateral-=sz*w.stroke;longitudinal+=sx*w.stroke
 }
 d.roll=clamp(lateral/3.16*d.sway+loadYaw*.27,-.099,.099);
 d.pitch=clamp(longitudinal/4.14*d.dive,-.058,.058);
 // Clip combined corner travel at the low nose; the aero splitter may kiss
 // the road, but it must not bury itself in it under simultaneous roll + dive.
 const heave=Math.max(sum*.25,Math.abs(d.roll)*.91+Math.abs(d.pitch)*2.02-.114);
 rig.body.position.y=rig.baseBodyY+heave+.003*Math.sin(time*44+rig.seed)*speed;
 rig.body.rotation.x=d.roll;rig.body.rotation.z=d.pitch;
 rig.wheelPhase=d.wheels[0].phase;
 const damage=stage>d.stage,burst=spin&&!d.spin;
 d.spin=spin;d.stage=stage;
 const show=!TABLE.preview&&!parked&&!jump&&(spin||damage||d.slip>.23||hit>.032||wheelspin>.12);
 if(show){
  if(!debris74)debris74=trackFX74();
  debris74.emit(d,rec,step,damage,burst,wet,hit)
 }else for(const w of d.wheels)w.draw=false;
}

// A single shared, bounded pool for contact scuffs and the spray of hot
// fragments. Vertices are world-space, so a spin leaves a trail on the road.
function trackFX74(){
 const M=188,N=112,T=THREE,group=new T.Group(),slots=Array.from({length:N},()=>({life:0}));
 const rng={seed:7319},rand=()=>((rng.seed=Math.imul(rng.seed,1664525)+1013904223>>>0)/4294967296);
 const track=new Float32Array(M*18),colors=new Float32Array(M*24);
 const line=new Float32Array(N*6),flash=new Float32Array(N*6);
 const steps=Array.from({length:M},()=>({life:0}));
 let next=0,cursor=0,count=0,drawn=0,last=-1;
 const mat=new T.MeshBasicMaterial({color:0x191513,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const arc=new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false});
 function layer(type,mat,pos,c,dim){
  const g=new T.BufferGeometry();g.setDrawRange(0,0);
  for(const [name,array,width] of [['position',pos,3],['color',c,dim]])g.setAttribute(name,new T.BufferAttribute(array,width).setUsage(T.DynamicDrawUsage));
  const o=new type(g,mat);
  o.frustumCulled=false;o.renderOrder=3;o.visible=false;group.add(o);return o
 }
 const skid=layer(T.Mesh,mat,track,colors,4),spark=layer(T.LineSegments,arc,line,flash,3);
 group.name='Rubber & incandescent shrapnel';S.scene.add(group);
 function update(o,n){
  o.visible=n>0;if(!n)return;
  o.geometry.setDrawRange(0,n);o.geometry.attributes.position.needsUpdate=o.geometry.attributes.color.needsUpdate=true
 }
 function tick(time,h){
  if(last===time)return;last=time;
  let active=false;
  if(count){
   for(let j=0;j<count;j++){
    const s=steps[j];
    if(s.life<=0)continue;
    s.life=Math.max(0,s.life-h);
    const a=s.ink*Math.min(1,s.life*.58);
    for(let k=3;k<24;k+=4)colors[j*24+k]=a;
    if(s.life>0)active=true
   }
   if(!active)count=next=0;
   update(skid,count*6)
  }
  if(!drawn)return;
  let n=0;
  for(let j=0;j<drawn;j++){
   const s=slots[j];if(s.life<=0)continue;
   s.life-=h;s.vy-=h*18;
   s.x+=h*s.vx;s.y+=h*s.vy;s.z+=h*s.vz;
   if(s.y<s.ground){s.y=s.ground;s.vy=Math.abs(s.vy)*.44;s.vx*=.72;s.vz*=.72}
   const a=Math.max(0,s.life/s.total),i=n*6;
   line[i]=s.x;line[i+1]=s.y;line[i+2]=s.z;
   line[i+3]=s.x-s.vx*.024;line[i+4]=s.y-s.vy*.024;line[i+5]=s.z-s.vz*.024;
   flash[i]=6*a;flash[i+1]=2.2*a*a;flash[i+2]=.34*a*a;
   flash[i+3]=1.5*a;flash[i+4]=.23*a;flash[i+5]=.02*a;
   n++
  }
  if(!n)drawn=cursor=0;
  update(spark,n*2)
 }
 function emit(d,rec,h,damage,burst,wet,hit){
  const m=rec.group,scale=m.scale.x,a=m.rotation.y,c=Math.cos(a),s=Math.sin(a),p=m.position;
  const y=(rec.move40||rec.player?.pit40?.step) ? .138 : .072;
  for(const w of d.wheels){
   if(w.x>0&&!d.spin)continue;
   const x=p.x+scale*(c*w.x+s*w.z),z=p.z+scale*(c*w.z-s*w.x);
   const dx=x-w.x0,dz=z-w.z0,len=Math.hypot(dx,dz);
   if(w.draw&&!wet&&len>.022*scale&&len<3.8*scale){
    const i=next*18,u=.099*scale*dz/len,v=-.099*scale*dx/len;
    track.set([w.x0-u,y,w.z0-v,w.x0+u,y,w.z0+v,x+u,y,z+v,w.x0-u,y,w.z0-v,x+u,y,z+v,x-u,y,z-v],i);
    const slot=steps[next];slot.life=5;slot.ink=d.spin?.71:.18+.42*d.slip;
    for(let k=0;k<24;k+=4){const j=next*24+k;colors[j]=colors[j+1]=colors[j+2]=1;colors[j+3]=slot.ink}
    next=(next+1)%M;count=Math.min(M,count+1);update(skid,count*6)
   }
   w.x0=x;w.z0=z;w.draw=true
  }
  if(!damage&&!burst&&!d.spin&&hit<.036)return;
  d.charge+=damage?36:burst?22:d.spin?h*(wet?34:90):5;
  for(;d.charge>=1;d.charge--){
   const b=slots[cursor],z=(rand()>.5?1:-1)*.79;
   b.x=p.x+scale*(z*s-1.18*c);b.z=p.z+scale*(z*c+1.18*s);
   b.ground=y+.012;b.y=b.ground+.066;
   const kick=rand()*9+2;
   b.vx=d.vx*.12-kick*c+(rand()-.5)*9;b.vz=d.vz*.12+kick*s+(rand()-.5)*9;
   b.vy=1+rand()*(damage?6:3);b.life=b.total=.2+rand()*.5;
   drawn=Math.min(N,drawn+1);cursor=(cursor+1)%N
  }
 }
 return {emit,tick,dispose(){
  group.removeFromParent();
  for(const o of group.children){o.geometry.dispose();o.material.dispose()}
 }}
}

// APEX / homologation kit. Local coordinates, in metres. Permanent, hinged and
// breakaway parts are batched separately so the existing wear rig remains authoritative.
function tuneCar74(hero,rec){
 const root=hero.userData;if(root.apex74)return;
 const T=THREE,{body,wheels,driver}=root.rig,{pristine,variant,parts}=root.damage31;
 const number=String(root.livery.number).padStart(2,'0'),paint='#'+root.livery.body;
 const team=TEAMS[variant][0].toUpperCase(),stripe='#'+root.livery.stripe;
 const pi=Math.PI,tau=2*pi,V=T.Vector3,env=F68.env||S.envMap;
 const rgb=color=>new T.Color(color).convertSRGBToLinear();
 const batch=new Map();
 // Pack static subparts into one metallic/roughness draw per moving node.
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,envMap:env,envMapIntensity:.94});
 GT.materials.push(metal);
 metal.customProgramCacheKey=()=>'car74_MR';
 metal.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 surface74;varying vec2 m74;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nm74=surface74;');
  s.fragmentShader='varying vec2 m74;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=m74.x;roughnessFactor=m74.y;')
 };
 function put(group,mat,g,xyz,rot){
  if(xyz){
    if(rot?.isQuaternion)g.applyQuaternion(rot);
    else if(rot)g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)));
    g.translate(...xyz)
  }
  if(!mat.map&&!mat.emissive.getHex()){
   const n=g.attributes.position.count,color=new Float32Array(n*3),mr=new Float32Array(n*2);
   for(let i=0;i<n;i++){
    mat.color.toArray(color,i*3);
    mr[i*2]=mat.metalness;mr[i*2+1]=mat.roughness
   }
   g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('surface74',new T.BufferAttribute(mr,2));mat=metal
  }
  let b=batch.get(group);if(!b)batch.set(group,b=new Map());
  if(!b.has(mat))b.set(mat,[]);
  b.get(mat).push(g)
 }
 const box=(p,m,c,d,r,bevel=0)=>put(p,m,bevel?new Round69(...d,1,bevel):new T.BoxGeometry(...d),c,r);
 const ball=(p,m,c,d)=>put(p,m,new T.SphereGeometry(1,28,16).scale(...d),c);
 const tube=(p,m,a,b,h,n=8)=>{const start=new V(...a),end=new V(...b),v=end.clone().sub(start);put(p,m,new T.CylinderGeometry(h,h,v.length(),n),end.lerp(start,.5).toArray(),new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()))};
 const line=(p,m,pts,r,n=32)=>put(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(o=>new V(...o))),n,r,6));
 const ring=(p,m,a,r,h,axis=0,n=40)=>put(p,m,new T.TorusGeometry(r,h,6,n),a,[axis===2?pi/2:0,axis===1?pi/2:0,0]);
 function skin(group,mat,n,k,map,rev=false){
   const pos=[],uv=[],idx=[];
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    pos.push(...map(i/n,j/k));uv.push(i/n,j/k);
    if(i*j){const a=j*(n+1)+i,b=a-1,c=b-n-1,d=c+1;idx.push(...(rev?[c,b,d,b,a,d]:[c,d,b,b,d,a]))}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();put(group,mat,g)
 }
 function flush(){
   for(const [node,groups] of batch)for(const [mat,list] of groups){
    const g=new T.BufferGeometry(),idx=[];
    const attrs=[['position',3],['normal',3],['uv',2]];
    if(mat===metal)attrs.push(['color',3],['surface74',2]);
    for(const [key,n] of attrs){
     const total=list.reduce((a,x)=>a+x.attributes.position.count,0);
     const data=new Float32Array(total*n);let count=0;
     for(const c of list){
      if(c.attributes[key])data.set(c.attributes[key].array,count*n);
      if(key==='position')for(let i=0;i<(c.index?.count??c.attributes.position.count);i++)idx.push(count+(c.index?c.index.getX(i):i));
      count+=c.attributes.position.count
     }
     g.setAttribute(key,new T.BufferAttribute(data,n))
    }
    g.setIndex(idx);g.computeBoundingSphere();
    const o=new T.Mesh(g,mat);o.castShadow=!mat.transparent&&!mat.map;o.receiveShadow=true;node.add(o);
    for(const c of list)c.dispose()
   }
 }
 const alloy=(color,metalness=.6,roughness=.29,opt={})=>{
   const m=new T.MeshStandardMaterial({color:rgb(color),metalness,roughness,envMap:env,envMapIntensity:.94,...opt});
   if(m.map||m.emissive.getHex())GT.materials.push(m);return m
 };
 const graphite=alloy(0x20222a,.44,.29),black=alloy(0x080a0e,.13,.8),silver=alloy(0xc2cbd1,.92,.175),tit=alloy(0x827769,.85,.31),brass=alloy(0xffaf48,.88,.27);
 const racing=alloy(paint,.38,.21),ivory=alloy(0xf1e7cf,.22,.28),orange=alloy(0xfe4420,.26,.28);
 const lamp=alloy(0xffd394,.1,.24,{emissive:rgb(0xffd49d),emissiveIntensity:6});
 const stop=alloy(0xdb2608,.44,.21,{emissive:rgb(0xfe2104),emissiveIntensity:.9});
 function image(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
 }
 const sticker=tex=>alloy(0xffffff,.14,.39,{map:tex,side:T.DoubleSide,alphaTest:.46,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const type=(ctx,text,font,x,y,w,hue,angle=.19)=>{
  ctx.save();ctx.translate(x,y);ctx.transform(1,0,-angle,1,0,0);
  ctx.textAlign='center';ctx.fillStyle=hue;ctx.font=font;ctx.fillText(text,0,0,w);ctx.restore()
 };
 const emblem=(c,x,y,size,col)=>{
   c.fillStyle=col;c.beginPath();
   for(const [u,v] of insignia(variant))c.lineTo(x+u*size,y+v*size);
   c.closePath();c.fill()
 };

 const baseColor=variant===4||variant===2?'#0a1222':'#fff2cd',dark='#11171c',cream='#fff1d2';
 const angleTag=sticker(image(1024,224,(c,w,h)=>{
   c.fillStyle=dark;c.fillRect(0,0,w,h);
   for(let i=0;i<3;i++){c.fillStyle=[paint,stripe,'#ffa32e'][i];c.beginPath();const u=6+i*50;c.moveTo(u,215);c.lineTo(u+67,5);c.lineTo(u+103,5);c.lineTo(u+36,215);c.fill()}
   type(c,'V E C T O R', '900 156px Arial',534,158,642,cream);
   emblem(c,927,108,92,stripe)
 }));
 const racingLogo=sticker(image(1024,120,(c,w,h)=>{
   c.fillStyle=dark;c.fillRect(0,0,w,h);
   type(c,team+'   /   MOTORSPORT','900 92px Arial',514,90,800,cream);
   for(const x of [54,973])emblem(c,x,61,54,paint)
 }));
 const gtx=sticker(image(512,236,(c,w,h)=>{
   c.fillStyle='#151618';c.fillRect(0,0,w,h);
   type(c,'AXIS', '900 170px Arial',226,152,425,cream);
   type(c,'F U E L   •   S Y S T E M S','bold 42px Arial',251,213,430,'#ffaa36')
 }));
 const plate=image(640,416,(c,w,h)=>{
   c.fillStyle=cream;c.fillRect(0,0,w,h);c.fillStyle=dark;c.fillRect(0,0,w,79);
   c.strokeStyle=dark;c.lineWidth=16;c.strokeRect(0,0,w,h);
   type(c,team,'900 68px Arial',227,63,351,cream);
   type(c,'GT-1','900 65px Arial',524,62,125,'#ffaa30');emblem(c,423,42,29,paint);
   type(c,number,'800 414px "Barlow Condensed",Arial',312,384,506,'#14171d')
 });
 const hoodPin=(x,z,a=0)=>{
   const w=.928-.075*Math.pow(Math.max(0,(x-1.35)/.56),2),v=Math.abs(z)/w;
   const ridge=.226*Math.exp(-Math.pow((x-1.09)/.404,2))+.062*Math.exp(-Math.pow((x-1.45)/.35,2));
   return [x,.765-.259*(x-.54)-.022*(x-.54)**2-.022*v*v+ridge*smoothstep69(.49,.81,v)-.08*Math.pow(v,18)+a,z]
 };
 const paintMat=root.paint;
 paintMat.roughness=.205;paintMat.clearcoatRoughness=.074;paintMat.metalness=.385;
 const panel=sticker(image(1024,280,(c,w,h)=>{
    c.fillStyle=dark;c.fillRect(0,66,w,h);
    for(const [color,offset,width] of [[stripe,0,22],[cream,29,9],[stripe,45,12]]){
      c.fillStyle=color;c.fillRect(0,offset,w,width)
    }
    type(c,team,'900 172px Arial',330,236,507,cream);
    type(c,'E / 86','900 134px Arial',753,230,248,stripe);
    emblem(c,932,178,70,cream)
 }));
 const topLabel=sticker(image(512,320,(c,w,h)=>{
   type(c,team,'900 172px Arial',226,146,432,dark);
   type(c,'R A C I N G', '900 86px Arial',240,238,373,dark);
   c.fillStyle=paint;c.fillRect(186,266,92,12)
 }));
 const d=sticker(image(512,256,(c,w,h)=>{
   type(c,'F A C T O R Y   /   8 6','900 59px Arial',247,70,474,baseColor);
   type(c,'KOYO','900 188px Arial',239,229,452,baseColor)
 }));
 const visor=alloy(0x102e3b,.87,.135,{envMapIntensity:1.26});
 const cockpit=alloy(0x282426,.06,.76);
 const seen=new Set();
 hero.traverse(o=>{
  const m=o.material;if(!m||seen.has(m))return;seen.add(m);
  if(m.name==='smoked'){
   m.transparent=true;m.opacity=.49;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;
   m.envMapIntensity=.82;m.metalness=.56;m.roughness=.138;m.clearcoat=.63;m.color.setRGB(.01,.038,.045)
  }
  if(m.map&&m.map.image.width===512&&m.map.image.height===320)m.map=plate;
  if(m.name==='tyre68'){m.roughness=.85;m.color.setRGB(.014,.015,.016)}
  if(m.emissiveIntensity===5)m.emissiveIntensity=3.6
 });
 // Cut a recess in the fully sealed HD deck just inside the window seals.
 const hull=body.children.find(o=>o.material===paintMat);
 if(hull){
   const g=hull.geometry,p=g.attributes.position,keep=[];
   for(let i=0;i<p.count;i+=3){
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,
      y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,
      z=Math.abs((p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3);
    if(y>.7&&x>-.79&&x<.46&&z<.585)continue;
    keep.push(i,i+1,i+2)
   }
   g.setIndex(keep)
 }
 const head=new T.Group();head.position.set(-.132,.929,.174);driver.add(head);
 box(driver,cockpit,[-.32,.762,.174],[.138,.599,.43],[0,0,.14],.031);
 ball(driver,cockpit,[-.10,.678,.174],[.20,.22,.258]);
 ball(head,ivory,[0,0,0],[.175,.176,.151]);
 ball(head,visor,[.046,.014,0],[.15,.081,.155]);
 ball(head,racing,[0,.137,0],[.12,.053,.104]);
 ball(head,racing,[.064,-.064,0],[.133,.05,.127]);
 for(const s of [-1,1]){
  tube(head,brass,[.017,.025,s*.144],[.017,.025,s*.164],.023,14);
  tube(driver,racing,[-.054,.773,.174+s*.174],[.23,.822,.174+s*.116],.044,12);
  ball(driver,ivory,[.22,.836,.174+s*.115],[.056,.059,.045]);
  tube(driver,silver,[-.63,.664,s*.48],[-.54,1.094,s*.498],.024);
  tube(driver,graphite,[-.54,1.094,s*.498],[-.05,1.079,s*.496],.024);
  tube(driver,tit,[-.54,1.09,s*.492],[.47,.685,s*.49],.017);
  tube(driver,black,[-.52,1.075,s*.50],[-.62,.69,-s*.5],.025);
  box(driver,graphite,[-.08,.665,s*.57],[1.1,.21,.054]);
 }
 box(driver,graphite,[-.565,.779,0],[.131,.425,1.04],[0,0,-.21]);
 box(driver,cockpit,[.428,.71,0],[.32,.192,1.11],[0,0,-.14],.023);
 ring(driver,graphite,[.239,.799,.174],.132,.018,1);
 for(let i=0;i<13;i++)box(driver,i<8?lamp:stop,[.283,.849,.085+.016*i],[.018,.014,.011]);
 box(body,graphite,[-.784,.84,0],[.312,.137,1.0],[0,0,.42]);
 const chin=sticker(image(768,110,(c,w,h)=>{
    type(c,team+'   /   2086','900 104px Arial',379,91,711,cream)
 }));
 skin(pristine,angleTag,28,5,(u,v)=>hoodPin(1.836-v*.172,.421-u*.842,.008));
 skin(pristine,topLabel,9,7,(u,v)=>hoodPin(1.421-v*.237,-.236-.241*u,.011));
 skin(pristine,chin,20,2,(u,v)=>[1.928,.116+.04*v,.352-u*.704]);
 for(const s of [-1,1]){
   const xAt=(u,a,b)=>s>0?a+(b-a)*u:b+(a-b)*u;
   skin(body,panel,18,5,(u,v)=>[xAt(u,-.282,.584),.19+.127*v,s*(.919+.026*v)]);
   skin(body,d,10,6,(u,v)=>[xAt(u,-1.788,-1.504),.307+.151*v,s*.963]);
   skin(pristine,gtx,16,7,(u,v)=>{const x=xAt(u,1.476,1.701);return [x,.36+.085*v,s*(.963-.075*Math.pow((x-1.35)/.56,2))]});
   // Fender stripes that follow the exposed crown and fall over its edges.
   for(const [a,b,m] of [[.412,.537,ivory],[.548,.581,graphite],[.596,.633,ivory]]){
    skin(pristine,m,12,27,(u,v)=>hoodPin(1.28+(b-a)*u+(a-.41)+.128*v,s*(.545+.347*v),.008),s>0)
   }
   const stripeMark=(m,a,b)=>skin(body,m,24,6,(u,v)=>{
    const x=-1.808+.32*u,y=.198+(.51-.21*u)*(a+(b-a)*v);
    return [x,y,s*(.92+.036*Math.sin(pi*(y-.17)/.52))]
   },s<0);
   stripeMark(ivory,.695,.965);stripeMark(graphite,.58,.644);
   box(body,graphite,[-.017,.114,s*.973],[1.292,.055,.145],null,.01);
   box(body,ivory,[-.017,.14,s*1.044],[1.27,.011,.011]);
   for(let i=0;i<8;i++)tube(body,brass,[-.56+i*.155,.113,s*1.044],[-.56+i*.155,.113,s*1.051],.007,6);
   box(body,ivory,[.445,.883,s*1.054],[.071,.028,.009]);
   box(body,stop,[.348,.884,s*1.053],[.049,.016,.011]);
   for(const x of [.343,.432])tube(body,silver,[x,.854,s*1.052],[x,.854,s*1.058],.004);
 }

 // Multi-element nose with rotor ducts and a replaceable plank. Fixed calipers
 // ride on the steering knuckle, while the wheel and swept rotor spin together.
 const disc=alloy(0x575758,.78,.39,{emissive:rgb(0xff2604),emissiveIntensity:0});
 root.rig.brakeGlow74=disc;
 const shutters=[];
 for(const s of [-1,1]){
  const x=s*.677;
  box(pristine,graphite,[1.966,.279,x],[.075,.171,.403],null,.011);
  for(let j=-1;j<=1;j++){
   const z=x+j*.112;
   tube(pristine,silver,[2,.289,z],[2.011,.289,z],.055,24);
   tube(pristine,black,[2.011,.289,z],[2.018,.289,z],.046,24);
   tube(pristine,lamp,[2.018,.289,z],[2.02,.289,z],j===0?.039:.031,24);
   ring(pristine,brass,[2.022,.289,z],.045,.003,1,24)
  }
  box(pristine,lamp,[2.005,.35,x],[.013,.011,.325]);
  box(pristine,orange,[2.004,.279,s*.859],[.01,.116,.015]);
  box(pristine,silver,[1.959,.379,x],[.084,.023,.403],null,.006);
  box(pristine,graphite,[1.815,.109,s*.751],[.56,.066,.511],[0,0,.025],.011);
  box(pristine,ivory,[2.087,.128,s*.742],[.023,.013,.499]);
  box(pristine,graphite,[1.798,.168,s*.994],[.489,.138,.028],[0,0,-.21],.006);
  for(const y of [.188,.267])box(pristine,graphite,[1.67,y,s*.954],[.326,.019,.196],[0,0,-.23]);
  tube(pristine,tit,[2.074,.133,s*.955],[1.787,.342,s*.884],.008,10);
  for(let i=0;i<7;i++)tube(pristine,silver,[1.945,.227+i*.021,s*.872],[1.963,.227+i*.021,s*.872],.004);
  box(body,black,[-1.922,.664,s*.752],[.071,.164,.409],null,.015);
  for(let i=0;i<17;i++){
   box(body,stop,[-1.963,.676,s*(.586+i*.02)],[.022,.091,.014],[.16,0,0]);
   box(body,brass,[-1.967,.608,s*(.586+i*.02)],[.015,.009,.014])
  }
  for(let i=0;i<24;i++){
   let a=i*pi/12;
   tube(body,tit,[-2.089,.51+.245*Math.cos(a),s*.352+.245*Math.sin(a)],[-2.025,.51+.245*Math.cos(a),s*.352+.245*Math.sin(a)],.009,6)
  }
  for(let i=0;i<5;i++){
   box(body,graphite,[-1.879,.42+i*.027,s*.766],[.134,.011,.224],[0,0,-.17]);
   box(body,brass,[-2.04,.235,s*(.136*i+.107)],[.021,.122,.009],[0,0,-.19])
  }
  const fin=new T.Group();fin.position.set(-1.702,.777,s*.717);pristine.add(fin);shutters.push(fin);
  box(fin,graphite,[.115,.009,0],[.269,.034,.29],null,.009);
  for(let j=0;j<4;j++)box(fin,j===0?ivory:tit,[.026+j*.06,.036,0],[.041,.022,.254],[0,0,.23]);
 }
 box(pristine,graphite,[2.031,.103,0],[.152,.038,1.11],null,.012);
 for(const s of [-1,1])box(pristine,ivory,[2.103,.123,s*.475],[.018,.013,.159]);
 for(const wheel of wheels){
   const hub=wheel.parent,s=Math.sign(hub.position.z),r=hub.position.y;
   const cyl=(m,x,y,a,b,h,N=16)=>tube(wheel,m,[x,y,s*a],[x,y,s*b],h,N);
   const shoe=wheel.children[0];
   for(let j=0;j<60;j++){
    const a=tau*j/60,at=(u,v,o)=>[Math.cos(a+o)*u,Math.sin(a+o)*u,s*v];
    if(j%2===0){
     tube(wheel,graphite,at(.191,.134,0),at(.154,.134,.093),.003,4);
     tube(wheel,disc,at(.136,.135,.081),at(.143,.135,.023),.006,5)
    }
    if(j%5===0){
     tube(wheel,silver,at(.206,.17,0),at(.206,.184,0),.006,6);
     tube(wheel,brass,at(.057,.196,0),at(.057,.202,0),.006,6)
    }
    tube(shoe,black,at(r*.977,.13,0),at(r,.094,.064),.0025,4);
    tube(shoe,black,at(r,.094,.064),at(r,.061,.076),.0025,4);
    if(j%2===0)tube(shoe,graphite,at(r*.829,.154,0),at(r*.827,.154,.043),.0023,4)
   }
   ring(wheel,disc,[0,0,s*.133],.197,.008,0,64);
   ring(wheel,graphite,[0,0,s*.178],r*.675,.007,0,64);
   ring(wheel,brass,[0,0,s*.183],.087,.005,0,56);
   ring(wheel,tit,[0,0,s*.187],.071,.005,0,56);
   cyl(graphite,0,0,.218,.224,.028,16);cyl(brass,0,0,.224,.23,.016,6);
   box(hub,orange,[-.154,.035,s*.15],[.071,.152,.049],[0,0,-.21],.014);
   box(hub,ivory,[-.154,.035,s*.175],[.02,.099,.007],[0,0,-.21]);
 }
 // Attach logos to the same hinged foil so they leave the body during a failure.
 for(const part of parts){
   const foil=part.mount.children[0],name=part.mount.name;
   if(!['Sprint wing','Delta deck','Upper foil'].includes(name))continue;
   const h=name==='Upper foil'?1.46:name==='Delta deck'?1.32:1.21;
   const w=name==='Upper foil'?2.08:name==='Delta deck'?2.06:2.02;
   const span=name==='Upper foil'?.45:name==='Delta deck'?.27:.36;
   box(foil,graphite,[-1.642-span*.5,h+.046,0],[.052,.148,1.93],[0,0,-.07],.009);
   skin(foil,racingLogo,6,2,(u,v)=>[-1.677-span*.5,h-.019+.131*v,-.855+u*1.71]);
   skin(foil,racingLogo,12,3,(u,v)=>[-1.706+.182*v,h+.061-.026*v,-.70+u*1.4]);
   for(const s of [-1,1]){
    const z=s*(w*.5+.034);
    skin(foil,gtx,6,3,(u,v)=>[-1.62+s*(u-.5)*span*.8,h-.079+.151*v,z]);
    for(const a of [-.1,.1])tube(foil,silver,[-1.62+a,h+.087,s*(w*.5+.023)],[-1.62+a,h+.087,z],.008)
   }
 }
 // Contact shadow lobes under each tyre. The wheel footprint remains grounded while the chassis rolls.
 const u=new T.Mesh(new T.PlaneGeometry(4.66,2.67),new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
   vertexShader:'varying vec2 pt;void main(){pt=(uv-.5)*vec2(4.66,2.67);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 pt;void main(){
    vec2 p=abs(pt+vec2(.025,0.));
    vec2 f=(p-vec2(1.035,.803))*vec2(6.75,4.8);
    vec2 q=max(vec2(0.),p-vec2(1.62,.685))*vec2(3.,4.24);
    gl_FragColor=vec4(.018,.011,.021,.67*exp(-dot(q,q))+.32*exp(-dot(f,f)));
   }`
 }));
 u.rotation.x=-pi/2;u.position.y=.016;u.renderOrder=1;hero.add(u);
 flush();
 root.apex74={head,stop,shutters};
 let draws=0,triangles=0;
 hero.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}});
 root.modelStats={triangles,drawCalls:draws}
}
function carMotion74(hero,rec){
 const kit=hero.userData.apex74;if(!kit)return;
 const t=Number(USA.time)||0,m=Math.min(1,Math.abs(rec.motion||0)),turn=Math.min(1,Math.max(-1,rec.turn||0)),braking=Math.min(1,Math.max(0,rec.braking||0));
 kit.head.rotation.set(-turn*.11*m,turn*.34+.023*Math.sin(t*1.4),-.042*braking-.02*Math.cos(t*.87));
 kit.stop.emissiveIntensity=.93+braking*4.2;
 for(const flap of kit.shutters)flap.rotation.z=(rec.heatLevel||0)*.245+braking*.4;
}


// Copper State / v74. No board data is written by the renderer.

function sky74(){
 const uv=A74.tex;
 return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{cloud74:{value:uv.cloud},ready74:uv.cloudOK,sol74:{value:F68.sun},over74:{value:+F68.grey},time74:{value:0}},
  vertexShader:'varying vec3 dir74;void main(){dir74=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:noise68+`
  uniform sampler2D cloud74;uniform vec3 sol74;uniform float over74,time74,ready74;
  varying vec3 dir74;
  void main(){
    vec3 v=normalize(dir74);
    float alt=clamp(v.y,0.,1.);
    vec2 dir=normalize(v.xz+.000001);
    float lon=atan(dir.y,dir.x)*.31830989;
    vec2 uv=vec2(lon*2.+.34+time74*.00049,.062+.93*alt);
    vec3 c=texture2D(cloud74,uv).rgb;
    vec3 b=texture2D(cloud74,uv*vec2(.83,.95)+vec2(.73,.026)).rgb;
    c=mix(c,b,.54*smoothstep(.68,1.,abs(fract(uv.x)*2.-1.)));
    float d=max(0.,dot(v,sol74));
    vec3 sun=vec3(1.,.67,.32)*(pow(d,8.)*.26+pow(d,120.)*1.4+pow(d,2900.)*24.+smoothstep(.99988,.99993,d)*42.);
    vec3 horizon=vec3(1.31,1.26,1.23);
    vec3 air=mix(horizon,vec3(.045,.227,.46),1.-exp(-alt*6.5));
    c=pow(max(c,vec3(.001)),vec3(1.25))*vec3(1.35,1.69,2.01);
    c=mix(air,c,.96*ready74*(1.-smoothstep(.86,.99,alt)));
    c=mix(c,vec3(.062,.104,.167)+vec3(.45,.54,.63)*dot(c,vec3(.29,.59,.12)),over74*.94);
    c+=sun*(1.-.97*over74);
    c=mix(c,mix(horizon,vec3(.44,.51,.64),over74),.96*exp(-alt*14.));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
 })
}

function pbr74(sh,kind,wet){
 if(!['road','sand','wall','bay74','edge74'].includes(kind))return;
 const road=kind==='road',pit=kind==='bay74',stone=kind==='wall',sand=kind==='sand';
 const tag='#include <lights_physical_fragment>';
 const uv=stone?'vec2(pos74.x+.75*pos74.z,pos74.y)':'pos74.xz';
 sh.uniforms.grip74={value:A74.tex.grip};sh.uniforms.live74=A74.tex.gripOK;
 sh.fragmentShader='uniform sampler2D grip74;uniform float live74;\n'+sh.fragmentShader.replace(tag,`
  vec3 pos74=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
  vec2 surface74=${uv};
  float near74=live74*(1.-smoothstep(17.,78.,length(vViewPosition)));
  vec2 roadUV=surface74*.317;
  float lo74=texture2D(grip74,roadUV).r;
  float hi74=texture2D(grip74,vec2(-roadUV.y,roadUV.x)*2.19).g;
  float luma74=lo74*.69+hi74*.31;
  float fines74=n68(surface74*.63);
  vec2 off74=vec2(dFdx(luma74),dFdy(luma74));
  normal=normalize(normal+near74*vec3(-off74,0.)*${wet?'.122':road?'.104':'.54'});
  diffuseColor.rgb*=mix(1.,clamp(.24+1.68*luma74,.3,1.63),near74);
  roughnessFactor=clamp(roughnessFactor+near74*(.41-luma74)*.56,.08,.97);
  `+(road?`
    normal=normalize(mix(normal,normalize(vNormal)*(gl_FrontFacing?1.:-1.),.62));
    float groove74=smoothstep(.64,.83,n68(vMapUv*vec2(246.,.8)));
    float rubber74=bed68*(.32+.44*groove74);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.71,.77,.84)*(1.-rubber74*.51),near74);
    roughnessFactor=mix(roughnessFactor,mix(roughnessFactor,.37,rubber74),near74);
    if(${wet?'false':'true'})roughnessFactor=mix(.714,.558,rubber74)+.055*(fines74-.5);
    else {
     float slick75=n68(surface74*.31+.18*n68(surface74*2.7));
     roughnessFactor=mix(.09,.358,smoothstep(.19,.77,slick75+.12*groove74));
     diffuseColor.rgb*=mix(.54,.91,slick75);
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.059,.067),.22*near74*(1.-shoulder68));
    diffuseColor.rgb+=vec3(.17,.078,.028)*shoulder68*near74*smoothstep(.47,.89,luma74+fines74*.31);
  `:sand?`
   float ripples74=sin(14.*surface74.x+fines74*3.+.8*surface74.y);
   diffuseColor.rgb*=vec3(1.19,1.03,.92)*(1.+.093*ripples74*near74);
  `:pit?`
   diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.5,.61,.7),vec3(.086,.075,.068),smoothstep(.49,.73,luma74+.21*fines74));
  `:` diffuseColor.rgb*=.79+.26*fines74;`)+ '\n'+tag)
}


// The Red Mesa works. A single painted atlas supplies the sign shop,
// braked rollers and deep tool-wall interiors; no external texture fetches.
function pits74(root){
 const g=F68.garage,T=THREE;
 if(!g||!TABLE.track.pit40)return;
 const hall=new T.Group();
 hall.position.copy(g.position);hall.quaternion.copy(g.quaternion);hall.scale.copy(g.scale);
 hall.name='RED MESA / Service works';root.add(hall);
 const cv=document.createElement('canvas'),q=cv.getContext('2d');
 cv.width=2048;cv.height=1024;
 const ink='#161b21',cream='#ffefd2',fire='#e93f1a',yellow='#ffb523',silver='#a9aba6';
 function rect(x,y,w,h,c){q.fillStyle=c;q.fillRect(x,y,w,h)}
 function label(text,x,y,h,w,c,italic=false){
   q.fillStyle=c;q.font=(italic?'italic ':'')+'900 '+h+'px Arial,sans-serif';
   q.save();q.translate(x,y);q.scale(w/q.measureText(text).width,1);q.fillText(text,0,0);q.restore()
 }
 function slash(x,y,w,h,c){q.save();q.transform(1,0,-.38,1,x,y);rect(0,0,w,h,c);q.restore()}
 rect(0,0,2048,1024,ink);rect(0,0,2048,196,cream);rect(0,0,2048,9,fire);
 rect(0,187,2048,9,fire);
 q.beginPath();q.arc(131,101,77,0,7);q.fillStyle=fire;q.fill();
 for(let i=0;i<4;i++)rect(51,123+12*i,160,3+i,cream);
 q.beginPath();q.moveTo(13,136);for(const [x,y] of [[51,125],[71,70],[115,70],[119,82],[129,84],[139,118],[151,100],[166,100],[175,62],[188,62],[202,115],[247,136]])q.lineTo(x,y);
 q.fillStyle=ink;q.fill();
 label('RED MESA',261,149,159,874,ink,true);
 for(let i=0;i<3;i++)slash(1222+57*i,18,47,158,[yellow,'#ff7220',fire][i]);
 slash(1396,9,750,178,ink);label('PIT',1411,146,139,200,cream,true);
 label('05',1630,151,157,230,yellow,true);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)rect(1900+i*34,30+j*34,34,34,cream);
 // Perspective side returns, tool silhouettes, overhead strips and bench drawers.
 for(let j=0;j<3;j++){
   const accent=['#ed4a21',yellow,'#00b5b9'][j];
   q.save();q.translate(675*j,204);
   rect(0,0,674,280,'#252329');rect(83,35,506,210,'#464046');
   for(let i=0;i<40;i++)rect(83+i*12.8,35,3,210,'#2b2728');
   rect(83,59,506,15,accent);rect(84,238,505,6,'#070708');
   for(let i=0;i<5;i++){
    const X=98+i*98;
    rect(X,166,92,72,ink);rect(X,166,92,5,cream);
    for(let k=0;k<5;k++){
     rect(X+3,174+12*k,86,10,i%2?'#913225':'#494f52');
     rect(X+28,175+12*k,42,2,silver)
    }
    for(let k=0;k<9;k++){
     rect(X+6+k*10,96,3,24+k*3,silver);
     rect(X+4+k*10,91,7,8,'#c4c9c4')
    }
   }
   rect(250,77,168,83,'#26252a');label('0'+(2-j+1),274,146,82,111,cream,true);
   rect(50,5,575,6,cream);rect(126,29,420,4,'#ffcd95');
   for(let i=0;i<4;i++)rect(120+128*i,4,22,27,'#080911');
   const light=q.createLinearGradient(0,0,0,266);
   light.addColorStop(0,'#fdc88c80');light.addColorStop(.43,'#00020c30');light.addColorStop(1,'#060614ad');
   rect(0,0,674,280,light);
   rect(0,290,674,43,ink);rect(0,290,674,5,accent);
   label('BAY  0'+(3-j),26,327,32,134,accent,true);
   label(['AERO   /   CHASSIS','SERVICE   /   TYRES','POWER   /   STORAGE'][j],213,325,24,293,cream);
   for(let i=0;i<6;i++)slash(559+i*18,301,12,24,accent);
   q.restore()
 }
 let seed=76384;
 for(let i=0;i<36600;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   rect(seed%2048,(seed>>>12)%540,1+seed%5,1,seed%7?'#46271925':'#fff7e83c')
 }
 const atlas=new T.CanvasTexture(cv);atlas.colorSpace=T.SRGBColorSpace;
 atlas.anisotropy=Math.min(8,S.renderer.capabilities.getMaxAnisotropy());
 const pts=[],uv=[],idx=[];
 function panel(x,y,z,w,h,u,v,a,b){
  const n=pts.length/3;
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   pts.push(x+(.5-i)*w,y+(.5-j)*h,z);uv.push((u+i*a)/2048,1-(v+j*b)/1024)
  }
  idx.push(n,n+2,n+1,n,n+3,n+2)
 }
 panel(0,4.35,3.961,18.14,1.77,2,2,2044,192);
 const beams=[],lines=[],tires=[],lamps=[],tanks=[];
 const alloy=0xa69c83,dark=0x292832,red=0xde3219,brass=0xffac2c;
 function box(x,y,z,w,h,d,col,r=0,pool=beams){pool.push([x,y,z,w,h,d,col,r])}
 for(let s of [-1,1]){
  box(0,4.35+.906*s,3.964,18.35,.089,.18,alloy);
  box(s*9.113,4.35,3.964,.105,1.89,.18,dark);
  box(s*6,7.404,8,2.08,.089,3.07,alloy);
  for(let i=0;i<6;i++)box(s*6,6.39+i*.162,6.365,1.92,.053,.14,dark);
  for(let k=0;k<2;k++)box(s*(5.31+1.38*k),6.78,6.278,.047,1.12,.06,alloy)
 }
 for(let j=-1;j<=1;j++){
  const x=j*6;
  panel(x,1.125,5.26,5.32,2.155,675*(1+j)+2,206,670,276);
  panel(x,3.365,3.394,5.95,.414,675*(1+j)+3,495,668,41);
  box(x,3.098,3.78,5.97,.105,.52,dark);
  box(x,3.03,3.522,5.45,.048,.051,0xffffff,0,lamps);
  box(x,2.956,5.09,4.14,.044,.12,alloy);
  // Rail, lift carriage and coiled air line.
  box(x,2.131,4.95,5.28,.07,.133,dark);
  for(let s of [-1,1]){
   box(x+s*2.61,2.13,4.911,.055,1.99,.092,alloy);
   box(x+s*2.56,2.747,4.85,.084,.41,.161,brass);
   box(x+s*2.48,2.102,4.736,.09,1.28,.117,dark,.35*s)
  }
  box(x-1.74,1.158,4.545,1.375,.071,.808,alloy);
  for(let i=0;i<3;i++){
   box(x-1.72,.978-i*.274,4.193,1.128,.222,.057,dark);
   box(x-1.72,1.044-i*.274,4.146,1.084,.039,.04,alloy);
   box(x-2.128,.962-i*.274,4.153,.19,.063,.04,brass);
   box(x+1.64,.187+.358*i,4.7,.427,.51,.427,0x19191c,0,tires);
   box(x+1.64,.187+.358*i,4.7,.574,.014,.574,0xeba039,0,tanks)
  }
  box(x-.89,.595,4.48,.185,1.19,.185,red,0,tanks);
  for(let k=0;k<2;k++)box(x-.89,.31+k*.543,4.48,.191,.066,.191,alloy,0,tanks);
  box(x-.89,1.238,4.48,.06,.135,.06,brass,0,tanks);
  box(x-.84,1.333,4.48,.29,.058,.078,dark);
  for(let i=0;i<12;i++)box(x+.93,2.815-i*.082,4.225,.113,.111,.113,red,0,lines);
  box(x+.93,2.98,4.225,.097,.36,.097,dark);
  box(x+.93,1.838,4.225,.075,.242,.075,alloy);
  box(x+.96,1.676,4.225,.37,.148,.124,brass);
  box(x+.925,1.53,4.225,.085,.216,.11,dark,-.22)
 }
 function batch(items,geo,mat,angle=0){
  const inst=new T.InstancedMesh(geo,mat,items.length),o=new T.Object3D(),color=new T.Color();
  items.forEach(([x,y,z,w,h,d,c,r],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(angle,0,r);
   if(angle)o.scale.set(w,d,h);
   o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,color.setHex(c))
  });
  inst.castShadow=inst.receiveShadow=items!==lamps;hall.add(inst)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 hall.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:atlas})));
 const metal=new T.MeshStandardMaterial({metalness:.39,roughness:.41});
 batch(beams,new T.BoxGeometry(),metal);
 batch(tanks,new T.CylinderGeometry(1,1,1,28),metal);
 batch(lines,new T.TorusGeometry(1,.173,6,16),metal,Math.PI/2);
 batch(tires,new T.TorusGeometry(1,.338,13,42),new T.MeshStandardMaterial({roughness:.79}),Math.PI/2);
 batch(lamps,new T.BoxGeometry(),new T.MeshBasicMaterial({color:new T.Color(2.85,2.4,1.74)}));
 const lamp=A74.lamp=new T.PointLight(0xffcf94,8*g.scale.x**2,7.5*g.scale.x,2);
 lamp.position.copy(g.localToWorld(new T.Vector3(0,2.83,3.27)));S.scene.add(lamp)
}

// Apex resolve works in the same linear, multisampled scene as GT Ultra.
// Opposed depth taps remove the false occlusion of a smooth sloping road.
function pipeline74(w,h,r){
 const a=pipeline69(w,h,r),u=a.u,m=a.final.material,T=THREE;
 Object.assign(u,{solUV74:{value:new T.Vector3()},reproject74:{value:new T.Matrix4()},trail74:{value:0},
  rain74:{value:+['rain','storm'].includes(F68.wx)},unproject74:{value:new T.Matrix4()},
  eye74:{value:new T.Vector3()},project74:{value:new T.Matrix4()}});
 a.last=new T.Matrix4();a.view=new T.Vector3();a.look=new T.Vector3();
 m.fragmentShader=`
 uniform vec3 solUV74,eye74;
 uniform mat4 reproject74,project74,unproject74;
 uniform float trail74,rain74;
 `+m.fragmentShader
 .replace('float diff=depth-depth69(p+d*clamp(165./depth,4.,34.));',`
   vec2 tap74=d*clamp(209./depth,3.,53.);
   float diff=depth-depth69(p+tap74);
   float other74=depth-depth69(p-tap74);
   float radius74=clamp(depth*.12,.35,1.85);
   diff*=smoothstep(.0,.045*radius74,diff+clamp(other74,-radius74,radius74));
 `)
 .replace('ao+=smoothstep(.011,.21,diff)*(1.-smoothstep(.22,1.15,diff));','ao+=smoothstep(.008,.11,diff)*(1.-smoothstep(.28,1.24,diff/radius74));')
 .replace('col*=1.-.68*ao/20.;',`
   col*=max(.41,1.-1.27*ao/20.*(1.-smoothstep(12.,38.,depth)));
   vec4 clip74=vec4(p*2.-1.,texture2D(dep69,p).r*2.-1.,1.);
   if(rain74>.5&&depth<62.){
    vec4 world74=unproject74*clip74;vec3 sample74=world74.xyz/world74.w;
    if(abs(sample74.y-.084)<.061){
     vec3 bounce74=reflect(normalize(sample74-eye74),vec3(0.,1.,0.));
     vec3 pt=sample74;
     for(int i=0;i<23;i++){
       pt+=bounce74*(.076+.015*float(i));
       vec4 hit=project74*vec4(pt,1.);
       vec2 st=hit.xy/hit.w*.5+.5;
       if(any(greaterThan(abs(st-.5),vec2(.5))))break;
       float dz=hit.w-depth69(st);
       if(dz>0.&&dz<.44){
        float wet74=.24+.12*fract(sin(dot(floor(sample74.xz*81.),vec2(17.,31.)))*184.42);
        col=mix(col,texture2D(source69,st).rgb,wet74*(1.-float(i)/23.)*(1.-smoothstep(.35,.5,max(abs(st.x-.5),abs(st.y-.5)))));
        break;
       }
     }
    }
   }
   if(trail74>.0){
     vec4 old74=reproject74*clip74;
     // Shutter travel is bounded in pixels, with a narrow in-focus band round the vehicle.
     vec2 delta78=(old74.xy/max(.0001,old74.w)-clip74.xy)*.5;
     float far78=smoothstep(.98,1.58,depth/max(1.,lens69.z));
     float amount78=trail74*mix(.14,1.,far78);
     vec2 vel74=delta78*min(amount78,8.*mix(.21,1.,far78)/max(.001,length(delta78/unit69)));
     vec3 blur74=vec3(0.);float nb=0.;
     for(int j=0;j<7;j++){
       vec2 st=p+vel74*(float(j)+.5)/7.;
       float gate=1.-smoothstep(.012,.066,abs(depth69(st)/depth-1.));
       blur74+=texture2D(source69,st).rgb*gate;nb+=gate;
     }
     col=(col*6.+blur74)/(6.+nb);
   }
 `)
 .replace('col+=scatter*.0095;',`
    col+=scatter*.0065;
    vec3 flare74=vec3(.0);
    for(int s=1;s<=8;s++){
     vec2 shift=vec2(unit69.x*float(s*s)*1.42,0.);
     flare74+=(texture2D(glow69,p-shift).rgb+texture2D(glow69,p+shift).rgb)/(2.+float(s));
    }
    col+=vec3(.009,.012,.016)*flare74;
    if(solUV74.z>.01){
     vec2 sv=solUV74.xy-p;float beam=0.;
     for(int j=0;j<12;j++){
       vec2 ray=p+sv*(float(j)+angle*.15)/12.;
       beam+=smoothstep(.998,.99997,texture2D(dep69,ray).r);
     }
     col+=vec3(.096,.058,.023)*solUV74.z*beam/12.*exp(-length(sv)*4.8);
    }
    // Keep dark chrome rich, burn off the hottest whites gently.
    float grade75=dot(col,vec3(.2126,.7152,.0722));
    col=mix(vec3(grade75),col,.963)*vec3(.974,1.01,1.052);
    col+=vec3(.0013,.0021,.0029)*(1.-smoothstep(0.,.18,grade75));
 `)
 .replace('.008,.013,.026','.003,.005,.009')
 .replace('*.0013','*.00074');
 if(F68.palette)grade76(a);
 return a
}
function prepare74(a,r,c){
 const u=a.u,T=THREE;
 u.lens69.value.w*=.335;u.power69.value*=F68.grey?1.1:1.03;
 const view=c.getWorldDirection(new T.Vector3()),sun=F68.sun;
 const proj=u.project74.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
 const sol=c.position.clone().addScaledVector(sun,180).project(c);
 u.solUV74.value.set(.5*sol.x+.5,.5*sol.y+.5,F68.grey?0:smoothstep69(.61,.96,sun.dot(view)));
 u.eye74.value.copy(c.position);u.unproject74.value.copy(proj).invert();
 u.reproject74.value.multiplyMatrices(a.last,u.unproject74.value);
 const time=performance.now(),gap=time-a.t;
 const cut78=INK.cut||reeling36||ceremonyActive;
 const shutter78=A74.blur78==='film'?5.2:2.8;
 u.trail74.value=A74.blur78!=='off'&&S.cam.mode!=='free'&&!TABLE.drag&&gap>0&&gap<60&&a.look.dot(view)>.992&&a.view.distanceTo(c.position)<3.8&&
  (!F68.studio||run75?.playing)&&!USAP.prefs.reduced&&usaMode()!=='instant'&&c.position.y<14?
  (cut78?.38:1.)*Math.min(1.,shutter78/gap)*smoothstep69(.012,.35,a.view.distanceTo(c.position)):0;
 a.last.copy(proj);a.view.copy(c.position);a.look.copy(view);a.t=time
}

// The showroom offers a frozen before/after pair without keeping two worlds resident.

function body75(hero,rec){
 const d=hero.userData,{pristine,variant,paint}=d.damage31,{body}=d.rig;
 if(variant!==0||d.nose75)return;
 d.nose75=true;
 const T=THREE,pi=Math.PI,ss=smoothstep69,abs=Math.abs,env=F68.env||S.envMap;
 const [red,ivory,ink]=paint;
 const mat=(color,metalness,roughness,opt={})=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:env,...opt});
 const charcoal=mat(0x11141b,.42,.31),matte=mat(0x090b10,.18,.84),chrome=mat(0x6a7181,.87,.23);
 const lamp=mat(0xdaf2ff,.3,.19,{emissive:0xc4efff,emissiveIntensity:4}),amber=mat(0xe96809,.2,.26,{emissive:0xff6200,emissiveIntensity:1.05});
 const lens=new T.MeshPhysicalMaterial({color:0x263b51,envMap:env,metalness:.39,roughness:.09,clearcoat:1,clearcoatRoughness:.052,opacity:.285,transparent:true,depthWrite:false});
 const W=x=>.928-.075*Math.pow(Math.max(0,(x-1.35)/.56),2);
 const old=(x,v)=>.765-.259*(x-.54)-.022*(x-.54)**2-.022*v*v+
   (.226*Math.exp(-(((x-1.09)/.404)**2))+.062*Math.exp(-(((x-1.45)/.35)**2)))*ss(.49,.81,v)-.08*v**18;
 // Warped tangency across the bonnet, fenders and pinstripes.
 function top(x,v){
   const f=ss(.57,1.1,x),lip=ss(1.39,1.89,x);
   return old(x,v)+f*(.052*v**18-.033*Math.exp(-(((x-1.09)/.39)**2))*ss(.46,.83,v))*(1-lip)+lip*(.437-.013*v*v-.028*v**14-old(1.89,v))
 }
 function shift(x,v){
   const l=ss(1.39,1.89,x);
   return [x+l*(.096-.115*v*v-.075*v**16),v*(W(x)+.051*l)]
 }
 function hood(x,z,h=0){
   const v=z/W(x),q=shift(x,v);return [q[0],top(x,abs(v))+h,q[1]]
 }
 const list=new Map();
 function add(m,g){
  if(!list.has(m))list.set(m,[]);
  list.get(m).push(g)
 }
 function sheet(m,n,k,pt,flip=false){
   const p=[],uv=[],ix=[];
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/k;
    p.push(...pt(u,v));uv.push(u,v);
    if(i*j){const a=j*(n+1)+i,b=a-1,c=b-n-1,e=c+1;
    ix.push(...(flip?[c,b,e,b,a,e]:[c,e,b,b,e,a]))}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(m,g)
 }
 function line(m,pt,r,n=22){
   const points=Array.from({length:n+1},(_,i)=>new T.Vector3(...pt(i/n)));
   add(m,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,6))
 }
 // The legacy geometry is batched. Strip its separate light boxes and
 // radiator, moving original livery vertices with the new body envelope.
 for(const obj of [...pristine.children,...body.children]){
   if(!obj.isMesh)continue;
   const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal,ix=g.index,keep=[];
   const front=obj.parent===pristine;
   const hull=obj.material===red;
   const num=ix?.count??p.count;
   if(front)for(let j=0;j<num;j+=3){
     const a=ix?ix.getX(j):j,b=ix?ix.getX(j+1):j+1,c=ix?ix.getX(j+2):j+2;
     const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
     if(x>1.89||(x>1.813&&hull&&j>=52*44*6)||(x>1.34&&!hull&&y<.399&&!obj.material.map)||(x>1.78&&!hull&&y<.34))continue;
     keep.push(a,b,c)
   }
   if(front){
     if(!keep.length){obj.visible=false;continue}
     g.setIndex(keep)
   }
   // Weighted normal transform (inverse transpose of the local warp)
   // retains highlights across welded and split seams.
   const map=(x,y,z)=>{
      const v=z/W(x),a=abs(v);
      if(x<=.57||x>1.9||(!front&&x<1.426&&a<.9))return [x,y,z];
      const rail=!front||a>1.005;
      if(!front&&x>1.42&&a<.8)return [x,y,z];
      const q=shift(x,rail?Math.sign(v):v);
      const blend=rail?ss(1.55,1.89,x):0;
      const up=rail?clamp((y-.17)/(old(x,1)-.17),0,1):1;
      const height=rail?1:a;
      const edgeX=blend*(.006-.021*ss(.29,.155,y));
      return [q[0]+edgeX,y+up*(top(x,height)-old(x,height))-.032*blend*(1-up),rail?(z-Math.sign(v)*W(x))*(1-blend)+q[1]:q[1]]
   };
   const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),base=new T.Vector3();
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(x<.57||x>1.9)continue;
    const q=map(x,y,z);p.setXYZ(i,...q);
    base.fromArray(q);
    a.fromArray(map(x+.00008,y,z)).sub(base);b.fromArray(map(x,y+.00008,z)).sub(base);c.fromArray(map(x,y,z+.00008)).sub(base);
    u.crossVectors(b,c).multiplyScalar(n.getX(i));v.crossVectors(c,a).multiplyScalar(n.getY(i));w.crossVectors(a,b).multiplyScalar(n.getZ(i));
    const r=u.add(v).add(w).normalize();if(r.lengthSq()>.1)n.setXYZ(i,r.x,r.y,r.z)
   }
   g.computeBoundingSphere();
 }
 const wide=W(1.89)+.051;
 function face(z,y,dz=0){
   const u=abs(z)/wide;
   return [1.992-.115*u*u-.075*u**16-.021*ss(.29,.155,y)+dz,y,z]
 }
 sheet(red,106,9,(u,v)=>{
   const a=2*u-1,z=a*wide,h=top(1.89,abs(a)),q=face(z,h);
   return [q[0]-.006*(1-v)**3,h-.034*v*v,z]
 });
 sheet(red,106,24,(u,v)=>{
   const a=2*u-1,z=a*wide,h=top(1.89,abs(a))-.034;
   return face(z,h+(.142-h)*v)
 });
 // Parametric rounded apertures. The same position function is used for
 // every layer of each reflector, gasket, optic and carbon cooling duct.
 function pod(m,z,y,w,h,r,depth,taper=0){
   sheet(m,w>.5?36:14,10,(u,v)=>{
    const b=(.5-.5*Math.cos(v*pi))*h-h/2;
    const yoff=Math.max(0,abs(b)-h/2+r),shrink=r-Math.sqrt(Math.max(0,r*r-yoff*yoff));
    const x=(.5-u)*(w-2*shrink)+b*taper;
    return face(z+x,y+b,depth-.002*(b*2/h)**2)
   })
 }
 // Cooling matrix with collimated horizontal vanes and fine vertical fins.
 pod(charcoal,0,.262,1.025,.23,.039,.007,-.02);
 pod(matte,0,.261,.979,.198,.024,.015);
 for(let i=-12;i<=12;i++){
   const z=i*.037;sheet(charcoal,1,1,(u,v)=>face(z+.004*u,.169+.185*v,.018),true)
 }
 for(let i=0;i<7;i++){
   const y=.182+i*.026;
   sheet(chrome,16,2,(u,v)=>face((u-.5)*.95,y+.003*v,.020+v*.003),true)
 }
 for(const s of [-1,1]){
   const x=s*.681;
   pod(charcoal,x,.347,.347,.098,.029,.009,s*.23);
   pod(chrome,x,.346,.319,.075,.023,.013,s*.23);
   pod(matte,x,.346,.313,.071,.022,.019,s*.23);
   for(let i=-1;i<=1;i++)pod(chrome,x+i*.058,.342,.052,.034,.011,.026);
   pod(lamp,x-s*.029,.353,.218,.017,.006,.033);
   pod(lamp,x-s*.029,.334,.201,.006,.002,.033);
   pod(amber,x+s*.111,.345,.041,.031,.006,.031);
   pod(lens,x,.346,.318,.076,.023,.039,s*.23);
   pod(charcoal,x,.22,.335,.135,.028,.011,-s*.14);
   pod(matte,x,.22,.307,.115,.017,.016,-s*.14);
   for(let j=0;j<4;j++)sheet(charcoal,12,3,(u,v)=>face(x+(u-.5)*.294,.177+j*.025+.009*v,.025+v*.009),true);
   // Side gills exhausting into the wheel well; three pinched vanes.
   for(let j=0;j<3;j++)sheet(charcoal,18,3,(u,v)=>{
      const x=1.502+.26*u,y=.212+j*.04+.016*v-.015*u;
      return [x,y,s*(.961+.008*v-.038*u*u)]
   },s<0);
   line(matte,u=>hood(.828+.932*u,s*(.47-.068*u),.006),.0037);
   line(matte,u=>hood(1.738+.085*u,s*(.47+.369*u),.003),.0033);
   // Pressure extractors on each headlight fairing.
   for(let j=0;j<3;j++)sheet(charcoal,16,3,(u,v)=>{
    const z=.60+.188*u;
    return hood(1.545+.037*j+.018*v+.047*u,s*z,.006+.004*v)
   },s>0)
 }
 // Swept carbon splitter with upturned outer ends and ivory piping.
 function edge(z,y,reach=0){
   const v=abs(z)/1.024;return [2.076-.101*v*v-.283*v**14+reach,y+.04*v**12,z]
 }
 sheet(charcoal,100,6,(u,v)=>{
   const z=(2*u-1)*1.024,q=edge(z,.15);return [q[0]+(1.463-q[0])*v,q[1]-.012*v,z]
 },true);
 sheet(charcoal,100,3,(u,v)=>edge((2*u-1)*1.024,.15-.048*v));
 sheet(ink,100,3,(u,v)=>edge((2*u-1)*1.024,.103-.015*v,-.008));
 for(const s of [-1,1]){
   sheet(ivory,28,1,(u,v)=>edge(s*(.435+.56*u),.135-.008*v,.002),s<0);
   sheet(charcoal,11,4,(u,v)=>[1.463+.229*u,.128+.04*u-.048*v,s*1.024],s>0)
 }
 for(const [m,group] of list){
   const g=new T.BufferGeometry(),ix=[];
   for(const key of ['position','normal','uv']){
     const items=[],size=key==='uv'?2:3;
     for(const shell of group){
       if(key==='position'){
        const offset=items.length/3;
        for(const a of shell.index.array)ix.push(offset+a)
       }
       items.push(...shell.attributes[key].array)
     }
     g.setAttribute(key,new T.Float32BufferAttribute(items,size))
   }
   for(const shell of group)shell.dispose();
   g.setIndex(ix);g.computeBoundingSphere();
   const obj=new T.Mesh(g,m);obj.castShadow=!m.transparent;obj.receiveShadow=true;pristine.add(obj)
 }
 let tris=0,draws=0;hero.traverse(obj=>{if(obj.isMesh&&obj.visible){tris+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3;draws++}});
 d.modelStats={triangles:tris,drawCalls:draws}
}

// Apex / galvanized barriers, spectator screen and the winding dry shoulder.
// The offsets follow the actual centreline, leaving room for both forms of the service road.
function verge75(root){
 const T=THREE,V=T.Vector3,curve=S.curve,half=S.roadHalf,pi=Math.PI;
 const by=S.line40?.getSpacedPoints(148)||[],course=curve.getSpacedPoints(696);
 let seed=151,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const wet=['rain','storm'].includes(F68.wx);
 const p=[],rgb=[],uv=[],idx=[],c=new T.Color();
 const vertex=(v,col,k=1,u=0,w=0)=>{
    p.push(v.x,v.y,v.z);uv.push(u,w);
    c.setHex(col).convertSRGBToLinear().multiplyScalar(k);
    rgb.push(c.r,c.g,c.b)
 };
 const quad=(a,b,d,e,col,k=1,ka=k,kb=k)=>{
   const n=p.length/3;
   vertex(a,col,ka);vertex(b,col,ka);vertex(d,col,kb);vertex(e,col,kb);
   idx.push(n,n+1,n+2,n+2,n+3,n)
 };
 const add=(name,opt,shadow=false)=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,...opt});
   const o=new T.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=true;o.name=name;root.add(o);
   p.length=rgb.length=uv.length=idx.length=0;
   return m
 };
 function span(u,s=-1,base=half+1.31){
    const a=curve.getPointAt(u),t=curve.getTangentAt(u),n=new V(-t.z*s,0,t.x*s);
    const origin=a.addScaledVector(n,base);
    return (x,y,z)=>new V(origin.x+t.x*x+n.x*z,y,origin.z+t.z*x+n.z*z)
 }
 function box(at,x,y,z,w,h,d,col,k=1){
   const a=at(x-w/2,y-h/2,z-d/2),b=at(x+w/2,y-h/2,z-d/2),e=at(x+w/2,y-h/2,z+d/2),f=at(x-w/2,y-h/2,z+d/2);
   const up=v=>new V(v.x,v.y+h,v.z),aa=up(a),bb=up(b),ee=up(e),ff=up(f);
   quad(a,b,bb,aa,col,k);quad(b,e,ee,bb,col,k);quad(e,f,ff,ee,col,k);quad(f,a,aa,ff,col,k);
   quad(aa,bb,ee,ff,col,k);quad(f,e,b,a,col,k)
 }
 const valid=(q,threshold=5.04)=>!by.some(a=>(q.x-a.x)**2+(q.z-a.z)**2<threshold**2);
 // Folded double wave, splice plates, reflector tabs and blackened flange posts.
 const sections=[
  [.006,.169,-1],[.091,.141,1],[.184,.343,-1],[.356,.449,-1],
  [.225,.250,1],[.254,.397,1],[.511,.585,-1],[.616,.659,1],
  [.737,.790,-1],[.872,.934,1],[.951,.992,-1]
 ];
 const meshPanels=[];
 for(const [start,end,s] of sections){
   const count=Math.round((end-start)*231);
   let last;
   for(let i=0;i<=count;i++){
    const u=start+(end-start)*i/count,at=span(u,s),o=at(0,0,0);
    if(!valid(o)||course.some(a=>(o.x-a.x)**2+(o.z-a.z)**2<(half+.88)**2)){last=null;continue}
    const steel=0x98a7b6,post=0x545963;
    box(at,0,.346,.13,.146,1.34,.115,post,.89);
    box(at,0,.631,.02,.24,.746,.057,post);
    box(at,0,.566,-.063,.065,.065,.058,0x343c47);
    if(i%3===1){
      box(at,0,1.03,.059,.115,.293,.08,post);
      box(at,0,1.096,.053,.133,.11,.102,s>0?0xff6b18:0xffefe1,1.36)
    }
    if(i%3===0)box(at,.068,.582,-.009,.016,.735,.22,0x737c82,.86);
    if(last){
      const profile=[[.207,.043,.22],[.237,-.056,.59],[.335,-.123,.92],[.417,-.134,.81],[.538,-.036,1.12],[.603,-.035,.59],[.747,-.121,.92],[.852,-.123,1.03],[.94,-.032,1.19],[.95,.076,.91],[.871,.078,.56]];
      const k=rand()*.122+.86;
      for(let j=1;j<profile.length;j++){
        const [ya,za,ka]=profile[j-1],[yb,zb,kb]=profile[j];
        quad(last(0,ya,za),at(0,ya,za),at(0,yb,zb),last(0,yb,zb),steel,k,k*ka,k*kb)
      }
    }
    last=at
   }
 }
 // Tall safety screen follows the arc outside the stand. The top returns over the catch area.
 let prev;
 for(let i=0;i<=10;i++){
   const at=span(.008+.0055*i,-1,half+2.76);
   box(at,0,1.874,0,.086,4.234,.097,0x424d55);
   quad(at(-.046,3.97,0),at(.046,3.97,0),at(.046,4.61,-.47),at(-.046,4.61,-.47),0x303d42);
   quad(at(0,3.96,-.04),at(0,3.96,.04),at(0,4.62,-.43),at(0,4.62,-.51),0x303d42);
   if(prev){
     for(const [y,z] of [[.78,0],[3.972,0],[4.61,-.47]]){
       quad(prev(0,y,z),at(0,y,z),at(0,y+.042,z),prev(0,y+.042,z),0x4c5256)
     }
     meshPanels.push([prev,at]);
   }
   prev=at
 }
 const rails=add('Red Mesa / W-beam safety barriers',{metalness:.59,roughness:wet?.25:.39,envMap:F68.env||S.envMap,envMapIntensity:.71},true);
 // Retire the close rail on the camera side instead of photographing the back of a barrier.
 rails.customProgramCacheKey=()=>'redmesa/rail/75';
 rails.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(length(vViewPosition)<1.7)discard;
   diffuseColor.rgb*=.87;
   `)};
 for(const [a,b] of meshPanels){
   const len=a(0,0,0).distanceTo(b(0,0,0)),i=p.length/3;
   for(const [y,z] of [[.78,0],[3.97,0],[4.61,-.47]]){
     vertex(a(0,y,z),0x4a4f51,1,0,y);
     vertex(b(0,y,z),0x4a4f51,1,len,y)
   }
   idx.push(i,i+1,i+3,i,i+3,i+2,i+2,i+3,i+5,i+2,i+5,i+4)
 }
 const fence=add('Red Mesa / braided catch mesh',{transparent:true,depthWrite:false,opacity:.52});
 fence.customProgramCacheKey=()=>'apexFence75';
 fence.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec2 screen75;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nscreen75=uv;');
    sh.fragmentShader='varying vec2 screen75;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 cord75=vec2(screen75.x+screen75.y,screen75.x-screen75.y)*4.8;
      vec2 footprint75=max(fwidth(cord75),vec2(.002));
      vec2 dist75=abs(fract(cord75+.5)-.5);
      vec2 coverage75=1.-smoothstep(vec2(.0),footprint75,dist75);
      coverage75*=min(vec2(1.),.052/footprint75);
      diffuseColor.a*=mix(max(coverage75.x,coverage75.y),.093,smoothstep(.22,.68,footprint75.x));
     `)
 };
 // Terra-cotta runoff beds. The inner roll hides the straight floating edge of the paved shoulder.
 const n=1104;
 for(const s of [-1,1]){
   let last,amt=.4;
   for(let i=0;i<=n;i++){
     const at=span(i/n,s,half+.62),a=at(0,0,.55);
     amt=.77*amt+.23*rand();
     const b=at(0,0,.11);
     if(!valid(a,4.1)||!valid(b,3.9)){last=null;continue}
     const width=.5+amt*.65+.27*rand();
     const pic=at(0,.024+rand()*.019,-.05-rand()*.12);
     const flat=at(0,-.08+rand()*.085,width*.51);
     const toe=at(0,-.208,width);
     if(last){
       const k=.56+.33*amt+rand()*.16;
       quad(last[0],pic,flat,last[1],0xbc8150,k,.79*k,1.08*k);
       quad(last[1],flat,toe,last[2],0xc98955,k,k,.94*k)
     }
     last=[pic,flat,toe]
   }
 }
 // Small pieces of rubber cluster just inside the paint; gravel is deposited beyond it.
 for(let i=0;i<635;i++){
    const u=rand(),s=rand()>.5?-1:1,at=span(u,s,half),tyre=rand()<.39;
    const w=tyre?-.29-.51*rand():.025+.72*rand();
    const hue=tyre?0x201f22:rand()>.5?0xb37950:0x764532;
    const k=.7+rand()*.39;
    if(!valid(at(0,0,w),4.7))continue;
    for(let j=0;j<5;j++){
      const x=rand()**2*2.15,z=w+.185*(rand()-.5);
      const y=tyre?.062:z<.63?.031:z<.95?-.034:-.077;
      const r=tyre?.01+.027*rand()**2:.018+.068*rand()**2;
      const a=at(x-r,y,z-r*.63),b=at(x+.87*r,y,z-r*.62),d=at(x+1.23*r,y,z+r*.37),e=at(x-.52*r,y,z+r*.69),mid=at(x+.35*r,y+.61*r,z);
      const start=p.length/3;
      for(const v of [a,b,d,e,mid])vertex(v,hue,k*(v===mid?1.22:.5));
      for(let q=0;q<4;q++)idx.push(start+q,start+(q+1)%4,start+4)
    }
 }
 add('Red Mesa / eroded shoulder and shed rubber',{roughness:.96,flatShading:true});
 // The original stand is already batched; add the occupied rows on the front
 // treads, an enamel backboard and canopy ribs in one closed, disposable batch.
 const stand=span(.035,1,-17),sy=S.usa.heightAt(stand(0,0,0).x,stand(0,0,0).z);
 const local=(x,y,z)=>stand(x,y+sy,z);
 box(local,0,4.68,-4.17,27.75,2.016,.14,0x313943);
 box(local,0,4.91,-4.04,27.75,.26,.052,0xce5028);
 box(local,0,4.66,-4.04,27.75,.102,.052,0xecaf49);
 box(local,0,4.54,-4.04,27.75,.035,.052,0xffeabc);
 for(let x=-13.5;x<=13.5;x+=3){
   box(local,x,6.3,-.4,.101,.213,10.58,0x333336);
   box(local,x,5.42,-3.7,.094,2.16,.105,0x48494a);
   box(local,x,6.19,3.84,.71,.084,.15,0xfff4ca,3.15)
 }
 // Tapered seated and standing silhouettes with distinct caps and team colours.
 const shirts=[0x852a1e,0xd55030,0xffd282,0xffb120,0xebeae6,0xe1d5cc,0x232632,0x475664,0x4289a3,0x766455,0x386367,0x375688];
 const tones=[0x71463b,0xb47652,0xbb8369,0x9a593d,0xe1a77a,0xe5ae82];
 const choice=a=>a[Math.floor(rand()*a.length)];
 for(let row=0;row<4;row++)for(let j=0;j<38;j++){
   if(j===11||j===26||rand()<.12)continue;
   const x=-12.91+j*.694+rand()*.083,z=3.42-row*1.65+rand()*.1;
   const sk=choice(tones),shirt=choice(shirts),coat=rand()<.31?0x171922:shirt;
   const scale=.82+rand()*.26,squat=rand()>.53;
   const foot=.62+row*.78,hip=foot+scale*(squat?.36:.78),lean=rand()*.14-.07,turn=(rand()-.5)*.58;
   const map=(a,b,d)=>local(x+scale*(a+d*turn)+lean*b,hip+b*scale,z+scale*(d-a*turn));
   const cone=(a,b,h,r,r2,m,k=1)=>{
      for(let i=0;i<6;i++){
        const u=i*pi/3,v=(i+1)*pi/3;
        const pos=(rx,ry,ang)=>map(a+rx*Math.cos(ang),ry,rx*.69*Math.sin(ang));
        const A=pos(r,b,u),B=pos(r,b,v),D=pos(r2,b+h,v),E=pos(r2,b+h,u);
        quad(B,A,E,D,m,k,k*.63,k);
        if(!r2)continue;
        const n=p.length/3;vertex(E,m,k);vertex(D,m,k);vertex(map(a,b+h,0),m,k);idx.push(n,n+1,n+2);
      }
   };
   cone(0,-.078,.526,.167,.232,shirt);cone(0,.448,.105,.232,.087,coat);
   cone(0,.524,.212,.082,.127,sk);cone(0,.736,.103,.135,.066,0x33281f);
   if(rand()>.43){
      const cap=choice(shirts);
      cone(0,.73,.134,.147,.086,cap);box(map,0,.742,.111,.216,.023,.185,cap)
   }
   for(const s of [-1,1]){
      box(map,s*.09,squat?-.18:-.36,squat?.135:0,.116,squat?.35:.74,.14,0x222831);
      if(squat)box(map,s*.09,-.032,.092,.13,.12,.25,0x2d3241);
      const up=rand()<.17;
      box(map,s*.218,up?.551:.312,0,.1,.286,.118,shirt);
      box(map,s*.221,up?.763:.138,.042,.083,.214,.091,sk);
      if(up)box(map,s*.221,.905,.042,.11,.094,.116,sk)
   }
 }
 add('Red Mesa / paddock enclosure',{roughness:.78});
}

// The Twin Vents: a freestanding fin of eroded sandstone over the east straight.
// Positions use the same space as the course for continuous geological bedding.
function canyon75(root){
 const T=THREE,{sin,cos,pow,abs,PI}=Math, tau=PI*2;
 let seed=6284;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const a=[],c=[],i=[],rock=root.getObjectByName('Kayenta / iron beds')?.material||new T.MeshStandardMaterial({vertexColors:true,roughness:.92});
 const emit=(x,y,z,b,r=.357,g=.105,t=.049)=>{a.push(x,y,z);c.push(b*r,b*g,b*t)};
 const cross=(n,reverse=false)=>{
  const j=a.length/3-n*2;
  for(let k=0;k<n;k++){
   const l=j+k,r=j+(k+1)%n;
   if(reverse)i.push(l,r,l+n,l+n,r,r+n);
   else i.push(l,l+n,r,l+n,r+n,r)
  }
 };
 function flush(name,m=rock,shadows=true){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.setIndex(i);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,m);
  mesh.name=name;mesh.castShadow=shadows;mesh.receiveShadow=true;root.add(mesh);
  i.length=a.length=c.length=0;
  return mesh
 }
 const sq=(v,p)=>Math.sign(v)*pow(abs(v),p);
 function fin(steps,x0,x1,n,vault){
  const values=x=>{
   for(let j=1;j<vault.length;j++)if(x<=vault[j][0]){
    const u=vault[j-1],v=vault[j],f=(x-u[0])/(v[0]-u[0]);
    return [1,2,3,4].map(k=>u[k]+f*(v[k]-u[k]))
   }
   return vault.at(-1).slice(1)
  };
  for(let row=0;row<=steps;row++){
   const x=x0+(x1-x0)*row/steps;
   const [base,top,z,rz]=values(x);
   const angle=.89*x+.44*sin(x*.52),cut=pow(Math.max(0,cos(angle*1.5)),33);
   const pitting=.14*sin(angle)+.041*sin(5.3*x)-.16*cut;
   for(let k=0;k<n;k++){
    const th=k/n*tau,dy=sq(sin(th),.80),dz=sq(cos(th),.49);
    const lip=.21*sin(3*th+.07*x)+.18*sin(7*th+.027*x)+.065*sin(14*th+.35*sin(x*.34));
    const w=.085*sin(x*.54+th*3)+.04*sin(2.8*x-th*4)+.135*(rand()-.5);
    const y=(top+base+(top-base)*dy)*.5+w+.135*sin(x*.52)+.28*pitting*dy;
    const shelf=sin(y*2.8+.038*x);
    const ox=.19*sin(th*3+x*.5)+.031*cos(x*4+th);
    const b=(.93+.09*dy+.13*rand())*(1-.16*cut)*(.96+.09*lip+.065*shelf)*(.49+.51*Math.min(1,Math.max(0,y*.38)));
    emit(x+ox,y,z+(rz+lip+pitting+.72*w+.24*shelf)*dz,b)
   }
   if(row)cross(n)
  }
 }
 // Broken shelves of different hardness and isolated drum-shaped stacks.
 function stack(x,z,rx,rz,h,tilt=0,n=29,bias=1){
  const ph=rand()*5,lean=rand()-.5;
  const shape=[[0,1.22],[.08,1.07],[.19,.91],[.25,.79],[.44,.74],[.46,.70],[.50,.77],[.56,.74],[.74,.72],[.81,.66],[.84,.67],[.875,.71],[.95,.68],[.977,.59],[1,.49],[1.01,.28],[1.015,0]];
  const edge=Array.from({length:n},(_,k)=>{
   const t=k/n*tau;
   const toe=pow(.5+.5*sin(7*t+.65*cos(t*2)+ph),6);
   return 1+.10*cos(3*t+ph)+.072*sin(5*t-ph)+.10*rand()-.23*toe
  });
  for(let j=0;j<shape.length;j++){
   const [v,w]=shape[j];
   for(let k=0;k<n;k++){
    const t=k/n*tau,u=sq(cos(t),.71),d=sq(sin(t),.73);
    const f=edge[k]+.036*sin(33*v+t*2)+.024*sin(13*v+t*6)+.054*(rand()-.5);
    const r=w*f,ox=rx*(r*u+v*tilt),oz=rz*(r*d+lean*.22*v);
    const y=h*(v+.038*sin(3*t+ph)*Math.min(1,w)*v+.024*cos(t-.5)*w+.016*sin(v*12)*sin(t*2)+.014*rand())-.6;
    const light=bias*(.68+.32*f)*(.94+.12*rand())*(j===5||j===10?.66:1)*(.54+.51*Math.min(1,3*v));
    emit(x+ox,y,z+oz,light,.389,.139-.026*v,.068-.022*v)
   }
   if(j)cross(n)
  }
 }
 // The broad opening is tall enough for all car rigs and road signs.
 fin(159,81,127,38,[
  [81,1,12,32,4.6],[86,2,14.7,31,5.1],[88,4,14,31,5.2],
  [89,5.6,13.2,30,4],[92,7.6,12.8,29,3.7],[96,9.1,12.6,28.5,3.4],
  [101,9.6,13.4,28,3.3],[108,9.4,12.7,27,3.1],[112,8.8,13.8,26.8,3.3],
  [114.5,7.95,14.5,26,3.8],[117.5,5.9,15.9,25,4.4],[119,4.3,18,25,5],[121,3,19.4,25,5.2],[127,2.4,20,24,6.3]
 ]);
 for(const b of [[82,31,7.1,7.3,17.8,.04,35],[86,28,4.4,4.1,14.6,-.03],[84.2,22,3.6,3.8,8.9,.14],[79.2,21,5.1,4.8,9.9,.08],[85.4,33.5,4.6,5.3,10.9,.14],[82,17,3.9,4.4,3.9,-.04],[86,26,4.1,4.8,6.1,-.13],[79,35,6,7,11.1,.12]])stack(...b);
 const portal=flush('Twin Vents / carved gallery');
 fin(92,125,153,28,[[125,2,19,24,5],[131,5,15.2,23,4],[133,7.8,14.2,23.5,3.8],[138,9.6,14.5,24,3.2],[142,10.1,14.2,24,3],[146,9.2,14.4,25,3.5],[149,7.7,15.9,25,4],[153,1,17.7,26,5]]);
 for(const b of [[126,26,8,9.5,22,-.11,39],[122,22,4.6,4.3,18,.14],[125,17,7,5,10,-.09],[131,24,3.2,5.3,14.3,-.1],[126,30,6,7,15],[118,23,4.3,4.5,6.4,.15],[120,17,4.6,5,4.8,.08],[115,16,2.9,4,5.1],[115,28,4.7,5,3.8],[122,14,4,4,7],[123,11.4,3.8,4.7,3.7],[152,26,7.1,8,20.2],[156,23,5.1,6,24],[149,24,4,4.6,15,.2],[145,23,3,4,4,.17]])stack(...b);
 for(let j=0;j<10;j++)stack(172+rand()*23,48+rand()*46,3+rand()*9,3+rand()*5,11+rand()*22,rand()*.3,15,.67);
 const outside=flush('Twin Vents / south towers');
 // Eroded sandstone blocks scale from scree to broken slabs.
 function stone(x,z,r){
  const n=8,y=S.usa.heightAt(x,z)-.03,att=rand()*6.28,tilt=rand()*.28-.14;
  const o=.39+rand()*.54,h=.31+rand()*.71,bias=.58+.46*rand();
  for(let j=0;j<5;j++){
   const [v,w]=[[-.35,.9],[.27,1],[.77,.87],[.93,.67],[1,0]][j];
   for(let k=0;k<n;k++){
    const t=tau*k/n,rr=r*w*(.86+.26*rand()),u=sq(cos(t),.55)*rr,d=sq(sin(t),.55)*o*rr;
    const b=bias*(.32+j*.24+.085*rand());
    emit(x+u*cos(att)-d*sin(att),y+v*h*r+tilt*u+.1*r*rand(),z+d*cos(att)+u*sin(att),b,.44,.177,.088)
   }
   if(j)cross(n)
  }
 }
 for(let j=0;j<72;j++){
  const z=rand()*48-3,edge=95.4+z*.112,side=rand()<.8?1:-1;
  const x=edge+side*(9+rand()**1.7*12),r=.22+rand()**2*Math.min(3,(abs(x-edge)-7)*.6);
  stone(x,z,r);
  for(let k=0;k<5;k++){
   const d=r*(.55+rand()*1.7),p=tau*rand(),xx=x+d*cos(p);
   if(abs(xx-edge)>7.74)stone(xx,z+d*sin(p),r*(.074+.317*rand()))
  }
 }
 flush('Twin Vents / broken slabs');
 function cactus(x,z,h,p){
  const y=S.usa.heightAt(x,z)-.12;
  function branch(angle,offset,upper,r,curved){
   const s=sin(angle),d=cos(angle),n=24;
   const joints=curved?[[0,0,1.57,.91],[.6,0,1.48,1],[1.52,.26,1.02,1],[2.13,.86,.47,1],[2.42,1.7,.19,1],[2.56,2.5,.055,.99]]:[[0,0,0,.84],[.16,2.8,0,.95]];
   const end=curved?2.63:.16;
   joints.push([end,upper-1.9,0,.98],[end,upper-.72,0,.84],[end,upper-.23,0,.54],[end,upper,0,.06]);
   for(let j=0;j<joints.length;j++){
    const [u,v,b,w]=joints[j],mark=j>joints.length-4;
    for(let k=0;k<n;k++){
     const t=k*tau/n,rad=r*w*(k%2?.94:1);
     const ox=u*r+rad*cos(t)*cos(b),oz=rad*sin(t);
     emit(x+ox*d-oz*s,y+offset+v*r-rad*cos(t)*sin(b),z+ox*s+oz*d,(j===0?.62:k%2?.69:1.15)*(.83+.24*rand()),mark?.135:.079,mark?.20:.149,mark?.062:.054);
    }
    if(j)cross(n)
   }
  }
  branch(p,0,16.4,h/16.4,false);
  branch(p,h*.36,8,h/22,true);
  branch(p+2.72,h*.45,9,h/23,true);
  if(h>3.5)branch(p+4.18,h*.28,5.8,h/25,true)
 }
 for(const params of [[105,1.4,3.6,.28],[106.2,2.7,1.65,-.5],[110.6,12.5,4.65,.13],[111.5,12,1.96,.2],[108,20.8,3.8,-.47],[110,32.5,2.32,.6],[88.1,16.8,3.6,.08],[89.5,21.7,2.1,.1],[86,8,3,-.36],[110,42,3.5,.33],[109,43.3,1.5,-.2]])cactus(...params);
 flush('Twin Vents / saguaro',new T.MeshStandardMaterial({vertexColors:true,roughness:.89}));
 root.userData.canyonView75=cam=>{
  const {x,y,z}=cam.position;
  portal.visible=y<6.7&&!(x>70&&x<92&&z>13&&z<43)&&!(x>111&&x<135&&z>14&&z<37);
  outside.visible=!(x>109&&z>4&&z<45&&y<27)
 }
}

// Red Mesa — reflections for two nearest cars in the local environment.
// The static cube has no vehicles. Intersect a pair of car-shaped proxies
// in the reflected ray, updated every frame, even with a stationary camera.
function coat75(hero){
 const d=hero.userData,T=THREE;
 const field=d.rays75={matrix:[new T.Matrix4(),new T.Matrix4()],colors:[new T.Vector4(),new T.Vector4()],accents:[new T.Vector3(),new T.Vector3()]};
 const seen=new Set();
 hero.traverse(o=>{
   const m=o.material;
   if(!m||seen.has(m))return;
   seen.add(m);
   const glass=m.name==='smoked';
   if(m.name==='chrome68')m.color.multiplyScalar(.71);
   if(m.name==='tyre68'){m.roughness=.74;m.color.setRGB(.009,.011,.015)}
   if(!glass&&!m.userData.redlinePaint)return;
   const body=m.userData.redlineBody;
   if(body){m.color.multiplyScalar(.85);m.roughness=.223;m.clearcoatRoughness=.081;m.metalness=.31}
   if(glass){m.opacity=.53;m.color.setRGB(.003,.012,.017);m.envMapIntensity=.58;m.roughness=.097}
   m.envMapIntensity*=.7;
   const base=m.onBeforeCompile,tag=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>tag+':Mesa75'+(glass?'window':body?'body':'accent');
   m.onBeforeCompile=(sh,r)=>{
    base.call(m,sh,r);
    Object.assign(sh.uniforms,{cars75:{value:field.matrix},coats75:{value:field.colors},stripe75:{value:field.accents}});
    sh.fragmentShader=`
    uniform mat4 cars75[2];
    uniform vec4 coats75[2];
    uniform vec3 stripe75[2];
    float span75(vec3 a,vec3 b,vec3 rad){
      vec3 w=1./(b+vec3(.00001));
      vec3 p=(-a-rad)*w,q=(-a+rad)*w;
      vec3 n=min(p,q),f=max(p,q);
      float t=max(max(n.x,n.y),n.z);
      return t>0.&&t<min(min(f.x,f.y),f.z)?t:99.;
    }
    vec3 fleet75(vec3 base,vec3 orig,vec3 dir){
      float nearest=30.;
      for(int i=0;i<2;i++){
        if(coats75[i].a<.0001)continue;
        vec3 p=(cars75[i]*vec4(orig,1.)).xyz;
        vec3 v=normalize(mat3(cars75[i])*dir);
        float a=span75(p-vec3(.0,.43,0.),v,vec3(1.94,.328,.921));
        float b=span75(p-vec3(-.13,.924,0.),v,vec3(.896,.236,.697));
        float t=min(a,b);
        if(t>=nearest)continue;
        nearest=t;
        vec3 h=p+v*t;
        float stripe=1.-smoothstep(.12,.21,abs(h.z+.11));
        vec3 cs=mix(coats75[i].rgb,stripe75[i],stripe*.84);
        float tire=1.-smoothstep(.30,.39,length(vec2(abs(h.x)-1.13,h.y-.31)));
        vec3 body=cs*(.12+1.18*smoothstep(.05,.7,h.y));
        body=mix(body,vec3(.01,.014,.023),tire);
        if(b<a)body=mix(vec3(.012,.023,.052),cs,smoothstep(1.075,1.151,h.y));
        if(abs(h.x)>1.92&&h.y>.39&&h.y<.59&&abs(h.z)>.47)body=h.x>0.?vec3(2.9,2.72,2.38):vec3(2.1,.027,.005);
        base=mix(base,body,coats75[i].w*.95);
      }
      return base;
    }
    `+sh.fragmentShader
     .replace('(.012,.011,.009)','(.0,.0,.0)')
     .replace('.19*grain','.052*grain')
     .replace('.055,.04,.021','.020,.014,.011')
     .replace('float facing69=1.-abs(dot(normalize(vViewPosition),normal));','float facing69=clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.);')
     .replace(/outgoingLight\+=localLight\*float\(capture69\).*?;/,`
      vec3 point75=cameraPosition+(vec4(-vViewPosition,1.)*viewMatrix).xyz;
      vec3 mirror75=fleet75(min(localLight,vec3(3.5)),point75,reflect69);
      float fres75=pow(facing69,3.);
      `+(glass?`
       float front75=float(gl_FrontFacing);
       diffuseColor.a=(.44+.49*facing69)*(.21+.79*front75);
       outgoingLight=outgoingLight*.53+capture69*mirror75*vec3(.54,.71,.82)*(.105+.84*fres75)*front75;
      `:`
       float gloss75=(1.-.91*scuffs)*capture69;
       outgoingLight=outgoingLight*(1.-gloss75*(.1+.58*fres75))+
         gloss75*mirror75*(.076+.65*fres75)*mix(vec3(.76,.87,1.),vec3(1.),smoothstep(.0,.28,reflect69.y));
      `));
   };
 });
}
function traffic75(cars){
 for(const [group,kit] of GT.cars){
  const d=kit.hero.userData.rays75;
  if(!kit.hero.visible||!d||!group.visible)continue;
  let first,second,a=400,b=400;
  for(const other of cars){
    const g=other.group;
    if(g===group||!g.userData.livery)continue;
    const n=group.position.distanceToSquared(g.position);
    if(n<a){b=a;second=first;a=n;first=g}else if(n<b){b=n;second=g}
  }
  for(let i=0;i<2;i++){
    const g=i?second:first,ink=d.colors[i];
    if(!g){ink.w=0;continue}
    g.updateWorldMatrix(true,false);
    d.matrix[i].copy(g.matrixWorld).invert();
    const col=g.userData.livery;
    const rc=new THREE.Color('#'+col.body),stripe=new THREE.Color('#'+col.stripe);
    ink.set(rc.r,rc.g,rc.b,1-smoothstep69(110,400,i?b:a));
    d.accents[i].set(stripe.r,stripe.g,stripe.b);
  }
 }
}

// A rolling demonstration, confined to the preview car objects. Returning
// to the showroom restores the chosen angle, grid and camera exactly.

;
// World Tour / GT Apex. Regional negatives: light on the whites, colour in the blacks.
// Sky, Fresnel reflections and the close camera share the same sun and clock.
function worldSky76(s){
 const uv=A74.tex;
 const extra='uniform sampler2D bank76;uniform float have76;\n';
 return new THREE.ShaderMaterial({
   side:THREE.BackSide,depthWrite:false,fog:false,
   vertexShader:s.vertexShader,
   uniforms:{...s.uniforms,bank76:{value:uv.cloud},have76:uv.cloudOK},
   fragmentShader:extra+s.fragmentShader.replace('float wind=cloud71(coord+cloud71(coord*.79));',`
    vec2 az=normalize(v.xz+.000001);
    float bearing=atan(az.y,az.x)*.31830989;
    vec2 film=vec2(bearing*2.+.34+sec71*.00049,.062+.93*h);
    vec3 cloudLight=texture2D(bank76,film).rgb;
    float density=dot(cloudLight,vec3(.42,.44,.14));
    float rim76=smoothstep(.8,.975,d);
    float veil=have76*(1.-smoothstep(.77,1.,h))*smoothstep(.015,.28,h);
    float wind=cloud71(coord+cloud71(coord*.79));
    wind=mix(wind,clamp(.32+.72*density,.02,.94),veil*.64);
    sky+=mix(sunlit,vec3(.42,.52,.66),storm)*vec3(.41,.39,.36)*veil*density;
    sky+=sunlit*(1.-storm)*rim76*rim76*.32*(1.-wind);
   `).replace('sky=mix(sky,cloud,layer*smoothstep(.04,.22,h));',`
    cloud*=mix(1.,.57+density,veil);
    cloud+=sunlit*pow(1.-wind,3.)*rim76*(1.-storm)*3.4;
    sky=mix(sky,cloud,layer*smoothstep(.04,.22,h));
   `).replace('art*1.42','art*mix(vec3(1.42),sunlit*1.39,.25)').replace('17.*smoothstep(.99945,.99973,d)','38.*smoothstep(.99976,.99993,d)+2.4*pow(d,930.)')
 })
}
function light76(){
 const f=F68,p=f.palette,u=A74.extra.userData,high=S.camera.position.y>=48;
 const d=S.dirLight,w=f.grey,c=p.clouds,storm=f.wx==='storm';
 const look=u.colour76??={
  direct:p.light.clone().lerp(new THREE.Color(1,.966,.925),.4),
  sky:p.air.clone().lerp(new THREE.Color(.72,.82,1),.45),
  bounce:p.earth.clone().lerp(new THREE.Color(.42,.39,.38),.48),
  edge:p.air.clone().lerp(new THREE.Color(.83,.89,1),.7),
  haze:p.mist.clone().lerp(p.air,.19).multiplyScalar(.91)
 };
 if(w){
   d.color.setRGB(.81,.9,1);d.intensity=storm?1.58:2.43;
   f.hemi.color.setRGB(.52,.66,.86);f.hemi.groundColor.setRGB(.30,.32,.35);
   S.scene.fog.color.setRGB(.39,.51,.63);
 }else{
   d.color.copy(look.direct);d.intensity=(4.82-1.21*c)*(f.wx==='sun'?1.095:1);
   f.hemi.color.copy(look.sky);f.hemi.groundColor.copy(look.bounce);
   S.scene.fog.color.copy(look.haze)
 }
 f.fill.color.copy(look.edge);f.fill.intensity=w?.33:.52;
 f.hemi.intensity=w?1.18:1.14+c*.17;
 d.shadow.bias=-.000077;d.shadow.normalBias=.016;
 const sec=USAP.prefs.reduced||usaMode()==='instant'?0:USA.time;
 u.regionTick76?.(sec,high);u.vergeTick76?.(sec,high);u.pitTick76?.(sec,high);
}
function grade76(a){
 const p=F68.palette,grey=F68.grey;
 const m=a.final.material;
 const key=p.light.clone().lerp(new THREE.Color(1,1,1),grey?.99:.95);
 const shadow=p.air.clone().lerp(new THREE.Color(.82,.88,1),.72);
 Object.assign(a.u,{hot76:{value:key},cold76:{value:shadow}});
 m.fragmentShader='uniform vec3 cold76,hot76;\n'+m.fragmentShader
 .replace('vec3(.974,1.01,1.052)','mix(vec3(1.)+.155*(cold76-.63),hot76*1.018,smoothstep(.07,.73,grade75))')
 .replace('vec3(.096,.058,.023)','vec3(.074,.063,.047)*hot76')
}
function surface76(sh,kind,wet){
 const f=F68,p=f.palette;
 if(kind==='road'){
  sh.fragmentShader=sh.fragmentShader.replace('vec3(.17,.078,.028)*shoulder68','dust71*.22*shoulder68');
  return
 }
 if(!['field','canopy','tile','water'].includes(kind))return;
 const source={
  field:`
    float tuft76=texture2D(fibre76,pressCoord.xz*.217).g;
    float ground76=texture2D(fibre76,pressCoord.zx*.041).r;
    float print76=(tuft76*.73+ground76*.27);
    diffuseColor.rgb*=mix(1.,.56+1.04*print76,seen76);
    normal=normalize(normal+vec3(dFdx(print76),dFdy(print76),0.)*.73*seen76);
    roughnessFactor=clamp(roughnessFactor+.31*seen76*(.47-print76),.26,.99);`,
  canopy:`
    float limb76=texture2D(fibre76,(pressCoord.xz+pressCoord.y*.31)*.55).r;
    float tint76=smoothstep(.31,.61,limb76);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.56,.69,.66),vec3(1.53,1.39,1.08),tint76),seen76*.84);
    normal=normalize(normal+vec3(dFdx(limb76),dFdy(limb76),0.)*.53*seen76);`,
  tile:`
    vec2 plaster76=vec2(pressCoord.x+.71*pressCoord.z,pressCoord.y)*.24;
    float clay76=texture2D(fibre76,plaster76).g;
    diffuseColor.rgb*=1.+(clay76-.42)*seen76*.79;
    normal=normalize(normal+vec3(dFdx(clay76),dFdy(clay76),0.)*.52*seen76);`,
  water:`
    float fine76=texture2D(fibre76,pressCoord.xz*vec2(.022,.092)+time71*.008).g;
    normal=normalize(normal+vec3(dFdx(fine76),dFdy(fine76),0.)*.49*seen76);
    roughnessFactor=clamp(roughnessFactor+(fine76-.44)*.17*seen76,.07,.38);`
 };
 sh.uniforms.fibre76={value:A74.tex.grip};sh.uniforms.ready76=A74.tex.gripOK;
 const tag='#include <lights_physical_fragment>';
 sh.fragmentShader='uniform sampler2D fibre76; uniform float ready76;\n'+sh.fragmentShader.replace(tag,'float seen76=ready76*(1.-smoothstep(18.,95.,length(vViewPosition)));\n'+source[kind]+'\n'+tag)
}

// Arc-length rail for the four display cars. It samples the exact board spline;
// no resampling or mutating the path the rules use. Keep bends smooth in the shot.
function drivePath76(k){
 const count=1536,lengths=new Float64Array(count+1),curve=S.curve;
 let p=curve.getPointAt(0);
 for(let i=1;i<=count;i++){const q=curve.getPointAt(i/count);lengths[i]=lengths[i-1]+q.distanceTo(p);p=q}
 const total=lengths[count];
 function uv(m){
   m=(m%total+total)%total;
   let lo=0,hi=count;
   while(hi-lo>1){const mid=(hi+lo)>>1;if(lengths[mid]>m)hi=mid;else lo=mid}
   return (lo+(m-lengths[lo])/Math.max(.000001,lengths[hi]-lengths[lo]))/count
 }
 // Prefer a long straight with an opening bend. Exclude bridge transitions.
 const V=THREE.Vector3;
 let best=Infinity,start=0;
 for(let i=0;i<256;i++){
    const org=i*total/256;
    let a=curve.getTangentAt(uv(org-12*k)),score=0;
    for(let j=-8;j<=100;j+=4){
      const u=uv(org+k*j),t=curve.getTangentAt(u);
      score+=(1-a.dot(t))*(j>=0&&j<=80?1:.25)+roadHeightAt(u)*.1;a=t
    }
    if(score<best){best=score;start=org}
 }
 const dist=t=>start+6.35*t*k;
 return {
   at:(t,offset=0)=>uv(dist(t)+offset*574*k),
   rig(t,eye,origin,axis,across){
     const w=eye.clone().sub(origin);
     const u=uv(dist(t)+w.dot(axis)),a=curve.getTangentAt(u);
     const rail=curve.getPointAt(u).addScaledVector(new V(-a.z,0,a.x),w.dot(across)-S.laneOff);
     rail.y=roadHeightAt(u)+.095+w.y;
     return eye.lerp(rail,.84)
   }
 }
}

;
// GT Apex World Tour. A drive-by architectural vignette built in the local
// frame of a clear stretch of road, plus a camera mark for the showroom.
function regional76(root) {
 const T=THREE, V=T.Vector3, id=F68.region, land=S.usa, track=TABLE.track;
 const names={
   france:'Les Serres • winter garden',italy:'Loggia del Porto',gb:'Flight No. 86',
   board_netherlands:'Strandpaviljoen',japan:'Akari • lantern stage',
   board_scotland:'Highland cantilever',board_mexico:'Plaza de las Campanas',
   espana:'Molinos de la Sierra',deutschland:'Uhrenhaus',
   south_africa:'Reef No. 7',board_barcelona:'Roda de Montjuïc'
 };
 if(!names[id]||!land?.clear71)return;
 const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
 const W=S.worldW,H=W/track.aspect,R=S.roadHalf,trees=land.plants71||[];
 let best=null;
 // Reject the garage reserve, existing buildings, water, tunnel entries,
 // apex signage and vegetation in the sightline. Both variants are surveyed.
 for(let i=0;i<104;i++){
   const u=.068+i*.0083;
   if(track.corners.some(c=>Math.abs(c.cornerLineIndex/track.spacesCount-u)<.022))continue;
   if(track.tunnels?.some(c=>Math.abs(c/track.spacesCount-u)<.025))continue;
   if(roadHeightAt(u)>.1)continue;
   const t=S.curve.getTangentAt(u),p=S.curve.getPointAt(u),n=new V(-t.z,0,t.x);
   const straight=t.dot(S.curve.getTangentAt(u-.014))+t.dot(S.curve.getTangentAt(u+.014));
   const eye=p.clone().addScaledVector(t,3.6).addScaledVector(n,4.4);
   if(trees.some(q=>Math.hypot(q.x-eye.x,q.z-eye.z)<3.6))continue;
   for(const d of [R+10.8,R+14,R+18,R+24]){
     const q=p.clone().addScaledVector(n,-d).addScaledVector(t,-d*.74);
     if(Math.abs(q.x)>W*.5+12||Math.abs(q.z)>H*.5+10||!land.clear71(q.x,q.z,10.15))continue;
     const angle=Math.atan2(-t.z,t.x)+.44;
     let cost=65*(2-straight)+.64*d+5*Math.abs(u-.17);
     const c=cos(angle),s=sin(angle);
     for(const tree of trees){
       const dx=tree.x-q.x,dz=tree.z-q.z, X=Math.abs(c*dx-s*dz),Z=s*dx+c*dz;
       if(X<10&&Math.abs(Z)<5)cost+=22;
       else if(X<8&&Z>=5&&Z<d)cost+=12;
     }
     if(!best||cost<best.cost)best={u,name:names[id],position:q,angle,cost};
   }
 }
 if(!best)return;
 root.userData.scenic76=best;
 const parent=new T.Group(),v=best.position;
 parent.name=best.name;
 v.y=land.heightAt(v.x,v.z)+.26;
 parent.position.copy(v);parent.rotation.y=best.angle;
 root.add(parent);
 const stone=0xc2ac90,ivory=0xffeed0,slate=0x41495a,black=0x27252b,
   iron=0x535e65,red=0xc43123,gold=0xf3a945,glass=0x557578,
   blue=0x254876,teal=0x28736d,tile=0xbb5938,wood=0x744433,lamp=0xffcb71;
 let seed=3257;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const obj=new T.Object3D(),axis=new V(0,1,0),sets=new Map();
 let layer=parent;
 function put(k,x,y,z,w,h,d,color,roll=0,tilt=0,yaw=0){
   const key=k+'_'+layer.id;
   if(!sets.has(key))sets.set(key,{layer,k,items:[]});
   obj.position.set(x,y,z);obj.scale.set(w,h,d);
   if(roll?.isQuaternion)obj.quaternion.copy(roll);else obj.rotation.set(tilt,yaw,roll,'YXZ');
   obj.updateMatrix();
   const tint=new T.Color(color).convertSRGBToLinear().multiplyScalar(.9+rnd()*.15);
   sets.get(key).items.push([obj.matrix.clone(),tint,seat]);
 }
 const b=(...a)=>put('block',...a),m=(...a)=>put('metal',...a),lit=(...a)=>put('light',...a);
 const tube=(x,y,z,r,h,col,roll=0,tilt=0)=>put('round',x,y,z,r,h,r,col,roll,tilt);
 const dome=(...a)=>put('dome',...a);
 const taper=(x,y,z,r,h,col,roll=0,tilt=0)=>put('taper',x,y,z,r,h,r,col,roll,tilt);
 const beam=(x,y,z,u,v,w,r,col)=>{
   const vec=new V(u-x,v-y,w-z),len=vec.length();
   if(len>.001)m((x+u)/2,(y+v)/2,(z+w)/2,r,len,r,col,new T.Quaternion().setFromUnitVectors(axis,vec.normalize()));
 };
 const motion=[],gondolas=[];
 let cabin=null,seat=null;
 function pivot(x,y,z,speed,build){
   layer=new T.Group();layer.position.set(x,y,z);parent.add(layer);
   motion.push({g:layer,speed});build();layer=parent;
 }
 function arch(x,y,z,r,thick,depth,col,a=0,sweep=pi,n=18){
   const da=sweep/n;
   for(let i=0;i<n;i++){
     const q=a+da*(i+.5);
     b(x+r*cos(q),y+r*sin(q),z,thick,(r+thick*.44)*da*1.015,depth,col,q);
   }
 }
 const both=[-1,1];
 function clock(x,y,z,r){
   tube(x,y,z,r,.24,black,0,pi/2);
   tube(x,y,z+.12,r*.9,.09,ivory,0,pi/2);
   for(let j=0;j<12;j++){
     const a=j*pi/6;b(x+r*.73*sin(a),y+r*.73*cos(a),z+.18,.083,r*.23,.048,black,-a);
   }
   beam(x,y,z+.21,x-.3*r,y+.4*r,z+.21,.092,black);
   beam(x,y,z+.21,x+.6*r,y+.36*r,z+.21,.067,black);
 }
 function balustrade(x,y,z,w,col,h=1.05){
   m(x,y+h,z,w,.092,.092,col);m(x,y+.28,z,w,.064,.064,col);
   const n=Math.ceil(w/.47);
   for(let i=0;i<=n;i++)m(x-w/2+w*i/n,y+h*.5,z,.062,h,.062,col);
 }
 function roof(x,y,z,w,d,rise,col){
   const slope=Math.atan2(2*rise,w),len=Math.hypot(w/2,rise);
   for(const side of both){
     b(x+side*w*.25,y+rise*.5,z,len+.27,.23,d,col,-side*slope);
     for(let j=0;j<15;j++)b(x+side*w*.25,y+rise*.5+.1,z-d/2+d*j/14,len+.22,.1,.072,col,-side*slope);
     b(x+side*w*.25,y+rise*.5,z+d/2,len+.35,.29,.21,black,-side*slope);
   }
 }
 function windows(x,y,z,count,step,w,h,rim){
   for(let j=0;j<count;j++){
     const a=x+(j-(count-1)*.5)*step;
     b(a,y,z,w+.22,h+.25,.12,rim);m(a,y,z+.074,w,h,.124,glass);
     b(a,y,z+.147,.067,h,.063,rim);b(a,y+.22*h,z+.147,w,.073,.063,rim);
     b(a,y-h*.5-.12,z+.11,w+.46,.15,.32,rim);
   }
 }
 const apron=id==='board_scotland'?iron:stone;
 b(0,-1.18,0,17.8,2.32,7.15,apron);
 b(0,.015,0,18,.19,7.24,apron);
 for(let j=-8;j<=8;j++)b(j,.047,3.67,.966,.23,.23,ivory);
 if(id==='japan'){
   // Festival theatre: three bent eaves, vermilion posts, shoji screens,
   // parallel chains of luminous ribbed chōchin.
   b(0,3,-.55,13.3,6,4.6,wood);
   for(let j=-4;j<=4;j++){
     b(j*1.44,3,1.8,1.3,5.5,.12,ivory);
     b(j*1.44,3,1.91,.05,5.5,.08,wood);
     for(let l=1;l<9;l++)b(j*1.44,l*.62,1.91,1.29,.058,.11,wood);
   }
   for(let i=0;i<3;i++){
     const y=3.2+i*2.8,w=16-i*2.6;
     if(i)b(0,y-1.2,-.32,w-2,2.6,4,red);
     for(let j=-2;j<=2;j++){
       const a=j*(w-2)/4;
       tube(a,y-1.45,2.45,.2,3.1,red);
       tube(a,y-2.77,2.45,.235,.38,black);
       b(a,y-.33,2.45,.78,.36,.92,gold);
     }
     for(let j=-14;j<=14;j++){
       const x=j*w/29,sag=.8*(j/14)**4;
       for(let k of both)b(x,y+sag,k*1.54,w/28,.33,3.57,slate,0,k*.36);
       b(x,y+sag-.54,3.14,w/28,.12,.28,ivory);
     }
     b(0,y+.83,0,w-.7,.32,.32,black);
   }
   for(let y of [2.08,4.92,7.72])for(let j=-8;j<=8;j++){
     const x=j*(y>7?.5:.68);
     lit(x,y,2.88,.48,.69,.44,j%2?0xff5932:lamp);
     for(let s of both)m(x,y+.36*s,2.88,.42,.094,.44,black);
   }
   balustrade(0,.11,3.27,13.7,red);
 }else if(id==='gb'){
   // Streamlined single-seat air racer on a suspended plinth.
   for(let s of both){
     b(s*4,1.3,0,2.1,2.5,3.6,stone);
     beam(s*4,2,0,s*1.7,5.75,0,.43,iron);
     for(let j=0;j<5;j++)m(s*4,1.1+j*.19,1.86,1.72,.086,.11,iron);
   }
   dome(-.3,6,0,5.56,1.11,1.11,red);
   dome(-1.65,6.76,0,1.84,.91,.79,glass);
   for(let s of both){
     dome(-1.32,5.96,s*2.02,1.99,.18,2.43,ivory);
     dome(4.51,6.39,s*1.26,1.08,.12,1.8,red);
   }
   dome(4.53,7.09,0,1.31,1.68,.16,red,-.42);
   tube(3.63,6.14,.66,.55,.11,ivory,0,pi/2);
   tube(3.63,6.14,.73,.36,.12,blue,0,pi/2);
   tube(-4.76,6,0,.82,1,slate,pi/2);
   taper(-5.66,6,0,.75,.84,gold,pi/2);
   for(let j=0;j<3;j++){
     const a=j*tau/3+.31;
     dome(-5.29,6+1.57*cos(a),1.57*sin(a),.098,1.52,.19,black,0,a);
   }
   for(let j=0;j<5;j++)b(.1+j*.49,6,.99-j*.033,.16,.39,.11,ivory,-.36);
   balustrade(0,.11,3.38,16,iron);
 }else if(id==='south_africa'){
   // Goldfields winding gear. Open steel trusses, sheaves and hoist cables.
   const steel=0x793b2d;
   for(let z of [-2,2]){
     for(let s of both){
       beam(2.6+s*2.38,.1,z,2.6+s*1.58,13.5,z,.31,steel);
       beam(-7,.1,z,1,12.3,z,.29,steel);
     }
     for(let l=0;l<5;l++){
       const r=2.34-l*.155,y=l*2.54+.34;
       for(let s of both)beam(2.6+s*r,y,z,2.6-s*(r-.155),y+2.54,z,.115,iron);
       b(2.6,y,z,2*r,.18,.2,steel);
     }
     arch(2.65,13.38,z,1.89,.23,.33,gold,0,tau,36);
     for(let j=0;j<10;j++)m(2.65,13.38,z,.092,3.77,.112,steel,j*pi/10);
     beam(-6.2,2.74,z,1.35,14.7,z,.056,black);
     beam(4.56,.12,z,4.56,13.48,z,.056,black);
   }
   m(2.65,13.42,0,.51,.51,5.2,iron);
   b(2.6,11.06,0,6.45,.33,5.2,steel);balustrade(2.6,11.21,2.53,6.45,gold);
   b(-5.9,1.69,0,4.5,3.32,5.18,tile);roof(-5.9,3.35,0,5.24,5.82,.72,iron);
   windows(-5.9,1.83,2.64,3,1.21,.79,1.57,ivory);
 }else if(id==='board_scotland'){
   // Cantilever rail truss with riveted bracing and a dark carriage.
   const rust=0xab4728;
   for(let s of both){
     b(4*s,1.9,0,2.8,3.76,5.6,iron);
     for(let i=0;i<7;i++)b(4*s,.38+i*.54,0,3.13-i*.054,.48,5.82-i*.1,stone);
     for(let z of [-2.13,2.13]){
       beam(s*8.76,5.42,z,s*4,3.61,z,.4,rust);
       beam(s*8.76,5.42,z,s*4,11.32,z,.35,rust);
       beam(s*4,11.32,z,0,5.51,z,.35,rust);
       beam(s*4,3.61,z,0,5.51,z,.4,rust);
       beam(s*4,3.61,z,s*4,11.32,z,.51,rust);
       for(let k=1;k<4;k++){
         beam(s*k,5.51-k*.46,z,s*k,5.51+k*1.44,z,.16,rust);
         beam(s*(4+k),3.64+k*.37,z,s*(4+k),11.32-k*1.23,z,.16,rust);
         beam(s*(k-1),5.51+(k-1)*1.44,z,s*k,5.42,z,.16,rust);
       }
     }
     beam(s*4,11.32,-2.13,s*4,11.32,2.13,.38,rust);
   }
   b(0,5.3,0,17.74,.48,4.25,rust);
   b(-.63,6.72,0,13.44,2.17,2.1,0x273c33);b(-.63,7.85,0,13.61,.27,2.22,black);
   windows(-.63,6.89,1.05,10,1.29,.75,1.01,gold);
   balustrade(0,5.53,2.22,17.63,iron,.62);
 }else if(id==='board_barcelona'){
   // Montjuïc amusement park. The gondolas counter-rotate on their pins.
   const h=9.02,r=6.73;
   for(let z of both){
     for(let s of both)beam(s*5,.1,z*2.98,0,h,z*1.62,.4,ivory);
     m(0,h,z*1.58,1,1,.93,red);
   }
   m(0,h,0,.55,.55,4,iron);
   pivot(0,h,0,-.113,()=>{
     for(let z of [-.83,.83]){
       for(let rr of [r,r-.47])arch(0,0,z,rr,.181,.22,ivory,0,tau,48);
       for(let i=0;i<16;i++){
         const a=i*tau/16;
         beam(0,0,z,r*cos(a),r*sin(a),z,.122,red);
         for(let s of both)beam((r-.47)*cos(a),(r-.47)*sin(a),z,r*cos(a+s*.196),r*sin(a+s*.196),z,.068,gold);
         m(r*cos(a),r*sin(a),0,.128,.132,1.96,iron);
       }
     }
     tube(0,0,2.14,1.38,.28,red,0,pi/2);
     for(let j=0;j<12;j++)lit(.97*sin(j*pi/6),.97*cos(j*pi/6),2.32,.19,.19,.1,lamp);
   });
   // All 16 swinging cabins share three dynamic instance buffers.
   cabin=layer=new T.Group();parent.add(cabin);
   for(let j=0;j<16;j++){
     seat=j*tau/16;
     const c=[red,teal,gold,blue][j%4];
     b(0,-.92,0,1.43,.58,1.42,c);
     for(let s of both)m(.47*s,-.42,0,.081,.87,.081,black);
     b(0,-.04,0,1.41,.148,1.42,c);
     lit(0,-.81,.733,.84,.091,.05,lamp);
   }
   seat=null;layer=parent;
   b(6.3,1.62,2.5,3.78,3.22,1.93,red);
   windows(6.3,1.82,3.5,2,1.34,1.02,1.26,ivory);
   for(let j=-4;j<=4;j++)b(6.3+j*.48,3.23,2.59,.48,.21,2.51,j%2?red:ivory);
 }else if(id==='espana'){
   for(const s of both){
     const x=s*4.48,h=s===1?8.81:6.47,z=s*.72;
     put('conic',x,h*.5,z,2.07,h,2.07,ivory);
     taper(x,h+1.11,z,1.93,2.38,slate);
     for(let j=0;j<10;j++){
       const a=tau*j/10;
       m(x+1.534*sin(a),h-.95,z+1.534*cos(a),.38,.82,.3,wood,0,0,a);
     }
     b(x,1.28,z+1.93,1.4,2.49,.25,blue);b(x,2.7,z+2.05,1.69,.12,.57,tile);
     m(x,h,z+1.5,.32,.32,2.73,wood);
     pivot(x,h,z+2.62,s===1?.32:.4,()=>{
       for(let k=0;k<4;k++){
         const a=k*pi/2,dx=cos(a),dy=sin(a);
         m(2*dx,2*dy,0,8.1,.157,.139,wood,a);
         b(2.61*dx-.52*dy,2.61*dy+.52*dx,.01,2.77,.99,.086,ivory,a);
         for(let j=0;j<9;j++){
           const l=1.22+j*.35;
           m(l*dx-.54*dy,l*dy+.54*dx,.084,.072,1.14,.058,wood,a);
         }
         m(2.61*dx-1.012*dy,2.61*dy+1.012*dx,.084,2.86,.091,.058,wood,a);
       }
       tube(0,0,.14,.39,.38,red,0,pi/2);
     });
   }
 }else if(id==='france'){
   // Belle Époque glasshouse: arched iron ribs, ventilator crest and lantern.
   for(let k=-1;k<=1;k++){
     const h=k===0?8:5,x=k*5.47;
     b(x,h*.5,0,5.4,h,5.5,ivory);
     for(let j=-2;j<=2;j++){
       const a=x+j*1.05;
       m(a,h*.5+.54,2.81,.985,h-1.52,.12,glass);
       for(let i=1;i<6;i++)m(a,1.27+i*(h-1.52)/6,2.91,1.04,.078,.07,teal);
       m(a-.51,h*.5,2.95,.11,h,.14,teal);
       b(a,h-1.59,2.94,1,.19,.14,teal);
     }
     for(let s of both){
       b(x+s*2.64,h*.5,2.87,.31,h,.47,ivory);
       tube(x+s*2.64,h+.39,2.87,.13,1,gold);
       dome(x+s*2.64,h+.96,2.87,.23,.23,.23,gold);
     }
     arch(x,h,0,2.55,.157,5.58,glass,0,pi,28);
     for(let j=0;j<7;j++)arch(x,h,-2.83+j*.943,2.61,.157,.128,teal,0,pi,24);
     for(let l=1;l<14;l++)beam(x,h,2.81,x+2.55*cos(pi*l/14),h+2.55*sin(pi*l/14),2.81,.071,teal);
     tube(x,h,2.702,2.51,.15,glass,0,pi/2);
     m(x,h,2.94,5.29,.21,.18,teal);
     m(x,h+2.72,0,.72,.43,5.74,teal);
   }
   clock(0,8,3.02,1.05);
   for(let c of both)for(let j=0;j<15;j++){
     const a=c*(2.56+.408*j);
     dome(a,.72,3.28,.53,.51,.38,j%2?0x4e6536:0x628043);
     dome(a,1.02,3.48,.21,.19,.18,j%3?0xbd4157:ivory);
   }
 }else if(id==='italy'){
   // Harbour promenade with open loggia, stone voussoirs and shutters.
   b(0,5.28,-.92,16.94,10.58,4.69,0xea9e62);
   for(let j=-3;j<=3;j++)for(let y of [6.36,9.04]){
     const x=j*2.36;
     for(let s of both){
       b(x+s*.79,y,1.56,.48,1.7,.14,teal);
       for(let l=-4;l<=4;l++)b(x+s*.79,y+.17*l,1.65,.42,.055,.11,0x355b57,-.03);
     }
     windows(x,y,1.424,1,0,.84,1.64,ivory);
   }
   for(let j=-3;j<=3;j++){
     const x=j*2.56;tube(x,1.72,2.87,.224,3.41,ivory);
     for(let h of [.31,3.21])b(x,h,2.87,.74,.43,.76,ivory);
     if(j<3){
       arch(x+1.28,3.21,2.87,1.27,.32,.73,ivory);
       b(x+1.28,1.93,1.48,1.93,3.65,.21,wood);
       for(let k=-2;k<=2;k++)b(x+1.28+k*.31,1.8,1.616,.24,2.83,.123,glass);
     }
   }
   b(0,4.7,2.41,16.65,.38,2.44,ivory);balustrade(0,4.86,3.42,16.28,iron);
   for(let s of both)b(0,11.22,-.87+s*1.4,17.48,.34,3.19,tile,0,s*.39);
   for(let j=0;j<63;j++)tube(-8.52+j*.275,11.34,.58,.147,3.24,tile,0,pi/2+.39);
   for(let x of [-6,4,7])b(x,12.3,-.86,.75,2.26,.68,ivory);
 }else if(id==='board_netherlands'){
   // Striped beach inns on piles, wind screens, dune-board walkway.
   for(let j=-1;j<=1;j++){
     const x=j*5.63,y=j?5.2:6.65,col=[teal,red,blue][j+1];
     for(let s of both)for(let t of both)tube(x+2.16*s,.97,2.16*t,.22,2.12,wood);
     b(x,(y+2)*.5,-.5,5.24,y-2,4.59,col);
     for(let k=0;k<(y-2)/.28;k++)b(x,2+k*.28,1.82,5.2,.065,.095,col);
     windows(x,y-1.56,1.91,3,1.6,1.22,1.99,ivory);
     for(let l=0;l<9;l++)b(x,y+.19*l,-.5,5.22-.6*l,.23,4.59,ivory);
     roof(x,y,-.5,5.55,5.22,1.76,slate);
     for(let l=-5;l<=5;l++)b(x+l*.48,y-.2,2.66,.48,.1,1.64,l%2?ivory:col,0,.35);
     for(let k of both)b(x+k*2.39,(y+1.62)*.5,3.21,.16,y-2.32,.16,ivory);
   }
   b(0,1.82,0,17.49,.38,6.97,wood);balustrade(0,2,3.35,17.3,ivory);
   for(let x of [-7.4,6.5]){
     const y=2.91;
     arch(x,y,3.53,.59,.19,.23,red,0,tau,24);
     for(let j=0;j<4;j++)b(x+.59*cos(j*pi/2),y+.59*sin(j*pi/2),3.56,.23,.28,.28,ivory,j*pi/2);
   }
 }else if(id==='deutschland'){
   for(let j=-1;j<=1;j++){
     const x=j*5.68,y=j?6.21:9.43,z=j?-.67:0;
     b(x,y*.5,z,5.52,y,5.48,ivory);
     for(let i=0;i<16;i++)b(x,y+.236*i,z,5.5-.34*i,.249,5.41,ivory);
     roof(x,y,z,6.37,6.18,4.4,0x8e4431);
     for(let i=0;i<3;i++)b(x+(i-1)*2.52,y*.5,z+2.81,.21,y,.22,wood);
     for(let i=0;i<y-1;i+=3.1){
       b(x,i+.23,z+2.81,5.68,.26,.24,wood);
       if(!j&&i>6){clock(x,i+1.51,z+2.94,1.33);continue}
       for(let s of both){
         beam(x+2.52*s,i+.29,z+2.81,x,i+3.19,z+2.81,.17,wood);
         windows(x+s*1.25,i+1.7,z+2.94,1,0,.87,1.44,wood);
       }
     }
     b(x,y+.06,z+2.81,5.56,.27,.23,wood);
     for(let s=-2;s<=2;s++)b(x+.83*s,y+1.84-.59*Math.abs(s),z+2.77,.15,3.75-1.17*Math.abs(s),.15,wood);
     b(x+1.61,y+2.92,z-1.45,.72,3.44,.76,tile);
     if(j)balustrade(x,3.21,z+3.42,5.11,wood);
   }
 }else if(id==='board_mexico'){
   for(let s of both){
     const x=s*6.17;
     b(x,3.47,0,4.2,6.96,5.72,0xde754b);
     b(x,7,0,4.44,.38,5.91,ivory);
     for(let t of both)for(let z of both)b(x+t*1.6,8.78,z*1.82,.58,3.43,.56,0xeb9f4b);
     arch(x,9.18,1.82,1.61,.37,.52,ivory);
     b(x,10.8,0,4.32,.44,4.63,ivory);dome(x,11.08,0,1.99,1.87,2.05,teal);
     m(x,12.98,0,.107,1.49,.107,gold);
     put('conic',x,8.58,.49,.86,1.31,.86,gold);tube(x,7.91,.49,.94,.21,gold);
     tube(x,9.76,.49,.104,2.11,black);
     windows(x,4.98,2.91,2,1.49,.81,1.72,ivory);
   }
   b(0,2.94,-.5,8.6,5.9,5.2,0xedbd71);
   b(0,5.98,-.5,8.6,.26,5.66,ivory);
   b(0,1.86,2.31,3.65,3.7,.34,wood);
   arch(0,3.42,2.54,1.79,.29,.41,ivory);tube(0,3.33,2.29,1.73,.35,wood,0,pi/2);
   for(let j=-12;j<=12;j++)for(let l=0;l<2;l++){
     const x=j*.65,y=5.86+l*1.52+(x/8)**2*1.29;
     m(x,y+.38,3.29,.71,.037,.044,black,x*.041);
     b(x,y,3.29,.531,.727,.05,[teal,0xf87636,0xc12661,gold,0x514aae][(j+14+l)%5],x*.041);
     b(x,y,3.34,.16,.16,.046,ivory,pi/4);
   }
 }
 const grain=new Uint8Array(128*128*4);
 for(let i=0;i<grain.length;i+=4){
   const stain=sin(i%512*.067+sin(i*.0007))*.11;
   grain[i]=grain[i+1]=grain[i+2]=Math.min(255,211+47*(rnd()+stain));
   grain[i+3]=255;
 }
 const map=new T.DataTexture(grain,128,128);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const masonry=new T.MeshStandardMaterial({roughness:.81,map,bumpMap:map,bumpScale:.015});
 const bronze=new T.MeshStandardMaterial({metalness:.42,roughness:.35,map});
 const lamps=new T.MeshBasicMaterial({toneMapped:false});
 const geos={block:new T.BoxGeometry(),dome:new T.SphereGeometry(1,24,14),round:new T.CylinderGeometry(1,1,1,24),conic:new T.CylinderGeometry(.68,1,1,32),taper:new T.ConeGeometry(1,1,24)};
 for(const {layer:owner,k,items} of sets.values()){
   const mesh=new T.InstancedMesh(geos[k]||geos.block,k==='light'?lamps:k==='metal'?bronze:masonry,items.length);
   mesh.name=best.name+' / '+k;
   items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});
   if(owner===cabin){
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     mesh.boundingSphere=new T.Sphere(new V(0,8.5,0),8.6);
     gondolas.push({mesh,items});
   }
   mesh.castShadow=mesh.receiveShadow=k!=='light';owner.add(mesh);
 }
 root.userData.regionTick76=(time,high)=>{
   parent.visible=!high;
   if(high)return;
   const t=USAP.prefs.reduced?2.7:time;
   for(const q of motion)q.g.rotation.z=t*q.speed;
   for(const {mesh,items} of gondolas){
     const buf=mesh.instanceMatrix.array;
     for(let i=0;i<items.length;i++){
       const src=items[i][0].elements,a=items[i][2]-t*.113;
       buf[16*i+12]=src[12]+6.73*cos(a);buf[16*i+13]=src[13]+9.02+6.73*sin(a);
     }
     mesh.instanceMatrix.needsUpdate=true;
   }
 };
 if(motion.length)root.userData.regionTick76(0,false);
}

;
// Apex 76 • Touring service depots. Preserve the geometry, garage placement and clearance of yard57.
function pits76(root){
 const g=F68.garage,T=THREE,track=TABLE.track;
 if(!g||!F68.palette||!track?.pit40||!root||root.userData.pitTick76)return;
 const cfg=route62(track);
 if(!cfg||cfg.code==='USA')return;
 const code=cfg.code||({japan_pit:'JPN',france_pit:'FRA',italy_pit:'ITA'}[track.id]);
 // Screen-printed works marks: Fuji, vineyard, sail, airfield, loch,
 // dunes, sun pyramid, spruce, table mountain, cupola and quarry viaduct.
 const mark={
 JPN:['SAKURA WORKS','#ec3250','#febdca','#213b62','M6 143L73 115L117 59H153L189 108L255 143ZM99 104L113 98L126 108L142 90L157 101L169 94L148 67L121 67Z'],
 FRA:['LES VIGNES','#225aaf','#f4eed7','#d82342','M10 146L10 130L92 111V71L81 71L111 37L141 71H129V99L165 92V74H180V123L245 143ZM102 78V94H114V78Z'],
 ITA:['COSTA ROSSA','#168a66','#fff4de','#ed3d31','M12 128H241L207 148L47 148ZM114 116L132 32L210 116ZM104 116H32L118 59Z'],
 GBR:['HANGAR 06','#164cb1','#faf1d8','#ed2140','M8 101L102 80L151 29H179L154 73L203 70L226 49H244L236 81L254 91L234 101L236 132H225L202 112L157 115L178 155H150L102 115L8 112Z'],
 SCO:['LOCHSIDE','#2e70c9','#f6f2db','#1f3e7d','M12 132L78 75L114 102L160 54L249 132ZM35 149V140H227V149ZM127 99L155 78L178 93L159 66Z'],
 NED:['DUINWERK','#ef5f12','#fef3d7','#2256aa','M106 145L123 94H142L153 145ZM130 91L84 33L103 21L133 84L185 40L200 60L137 91L186 137L165 152L132 96L77 143L62 121Z'],
 MEX:['SOL ALTO','#157b62','#fff0de','#df3134','M11 146V126H51V106H72V86H93V65H107V42H156V65H170V86H191V106H212V126H252V146ZM115 145H146L137 68H124Z'],
 DEU:['WALDWERK','#e7a924','#dd3331','#1c252c','M60 145L94 107H73L109 68H96L132 20L168 68H155L191 107H170L204 145H142V160H122V145Z'],
 RSA:['KOPPIE','#168265','#ffcb22','#e44127','M9 140L46 104L70 111L92 69H178L201 116L228 101L252 140ZM88 111L112 79H98Z'],
 BCN:['MIRADOR','#f34d27','#fcbd2e','#dd2033','M21 143V125H52V87L64 49L76 87V104H92V84Q89 56 125 49L131 22L137 49Q173 56 170 84V104H186V87L198 49L210 87V125H241V143ZM119 142H143V110H119Z'],
 ESP:['CANTERA','#e6391a','#ffd443','#d3241c','M12 132V78H250V132H235Q209 51 183 132H157Q131 51 105 132H79Q53 51 27 132ZM12 69V59H250V69Z']
 }[code];
 if(!mark)return;
 const [name,fire,mid,cool,emblem]=mark,works=cfg.works||name;
 const asHex=css=>parseInt(css.slice(1),16);
 const hall=new T.Group();
 hall.position.copy(g.position);hall.quaternion.copy(g.quaternion);hall.scale.copy(g.scale);
 hall.name=works+' / Service works';root.add(hall);
 const cv=document.createElement('canvas'),q=cv.getContext('2d');
 cv.width=2048;cv.height=1024;
 const ink='#161b21',cream='#ffefd2',yellow='#ffb523',silver='#a9aba6';
 function rect(x,y,w,h,c){q.fillStyle=c;q.fillRect(x,y,w,h)}
 function label(text,x,y,h,w,c,italic=false){
   q.fillStyle=c;q.font=(italic?'italic ':'')+'900 '+h+'px Arial,sans-serif';
   q.save();q.translate(x,y);q.scale(w/q.measureText(text).width,1);q.fillText(text,0,0);q.restore()
 }
 function slash(x,y,w,h,c){q.save();q.transform(1,0,-.38,1,x,y);rect(0,0,w,h,c);q.restore()}
 rect(0,0,2048,1024,ink);rect(0,0,2048,196,cream);rect(0,0,2048,9,fire);
 rect(0,187,2048,9,fire);
 rect(0,9,232,178,ink);slash(169,9,94,178,ink);
 q.beginPath();q.arc(131,99,76,0,7);q.fillStyle=fire;q.fill();
 for(let i=0;i<5;i++)rect(49,120+11*i,164,2+i,ink);
 q.fillStyle=cream;q.fill(new Path2D(emblem),'evenodd');
 label(works,281,152,148,863,ink,true);
 for(let i=0;i<3;i++)slash(1222+57*i,18,47,158,[fire,mid,cool][i]);
 slash(1396,9,750,178,ink);
 label(code,1410,83,70,204,cream,true);label('PIT',1400,159,83,205,cream,true);
 label(String(cfg.box).padStart(2,'0'),1630,151,157,230,yellow,true);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)rect(1900+i*34,30+j*34,34,34,cream);
 // Perspective side returns, tool silhouettes, overhead strips and bench drawers.
 for(let j=0;j<3;j++){
   const accent=[cool,yellow,fire][j];
   q.save();q.translate(675*j,204);
   rect(0,0,674,280,'#252329');rect(83,35,506,210,'#464046');
   for(let i=0;i<40;i++)rect(83+i*12.8,35,3,210,'#2b2728');
   rect(83,59,506,15,accent);rect(84,238,505,6,'#070708');
   for(let i=0;i<5;i++){
    const X=98+i*98;
    rect(X,166,92,72,ink);rect(X,166,92,5,cream);
    for(let k=0;k<5;k++){
     rect(X+3,174+12*k,86,10,i%2?fire:'#494f52');
     rect(X+28,175+12*k,42,2,silver)
    }
    for(let k=0;k<9;k++){
     rect(X+6+k*10,96,3,24+k*3,silver);
     rect(X+4+k*10,91,7,8,'#c4c9c4')
    }
   }
   rect(250,77,168,83,'#26252a');label('0'+(j+1),274,146,82,111,cream,true);
   rect(50,5,575,6,cream);rect(126,29,420,4,'#ffcd95');
   for(let i=0;i<4;i++)rect(120+128*i,4,22,27,'#080911');
   const light=q.createLinearGradient(0,0,0,266);
   light.addColorStop(0,'#fdc88c80');light.addColorStop(.43,'#00020c30');light.addColorStop(1,'#060614ad');
   rect(0,0,674,280,light);
   rect(0,290,674,43,ink);rect(0,290,674,5,accent);
   label('BAY  0'+(j+1),26,327,32,134,accent,true);
   label(['AERO   /   CHASSIS','SERVICE   /   TYRES','POWER   /   STORAGE'][j],213,325,24,293,cream);
   for(let i=0;i<6;i++)slash(559+i*18,301,12,24,accent);
   q.restore()
 }
 let seed=76384;
 for(let i=0;i<36600;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   rect(seed%2048,(seed>>>12)%540,1+seed%5,1,seed%7?'#46271925':'#fff7e83c')
 }
 const atlas=new T.CanvasTexture(cv);atlas.colorSpace=T.SRGBColorSpace;
 atlas.anisotropy=Math.min(8,S.renderer.capabilities.getMaxAnisotropy());
 const pts=[],uv=[],idx=[];
 function panel(x,y,z,w,h,u,v,a,b){
  const n=pts.length/3;
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   pts.push(x+(.5-i)*w,y+(.5-j)*h,z);uv.push((u+i*a)/2048,1-(v+j*b)/1024)
  }
  idx.push(n,n+2,n+1,n,n+3,n+2)
 }
 panel(0,4.35,3.961,18.14,1.77,2,2,2044,192);
 const beams=[],lines=[],tires=[],lamps=[],tanks=[];
 const alloy=0xa69c83,dark=0x292832,red=asHex(fire),brass=0xffac2c;
 function box(x,y,z,w,h,d,col,r=0,pool=beams){pool.push([x,y,z,w,h,d,col,r])}
 for(let s of [-1,1]){
  box(0,4.35+.906*s,3.964,18.35,.089,.18,alloy);
  box(s*9.113,4.35,3.964,.105,1.89,.18,dark);
  for(let i=0;i<11;i++){
   box((i-5)*1.731,4.35+.902*s,3.858,.065,.062,.067,dark)
  }
  // Timing-room spandrels, cantilever arms and side rainwater pipes.
  for(let i=0;i<3;i++){
   const x=6*i-6+s*2.69;
   box(x,5.34,4.909,.107,.094,2.32,dark);
   box(x,4.675,4.511,.082,1.26,.077,dark);
   for(let n=0;n<2;n++)box(x,5.404,4.47+n*.216,.145,.045,.056,alloy)
  }
  box(s*9.374,1.91,5.037,.088,3.75,.088,alloy,0,tanks);
  box(s*9.374,1.912,5.293,.103,3.75,.565,dark);
  for(let y=.25;y<3.6;y+=.771)box(s*9.374,y,5.037,.116,.076,.116,dark,0,tanks)
 }
 for(let j=-1;j<=1;j++){
  const x=j*6;
  panel(x,1.125,5.26,5.32,2.155,675*(1+j)+2,206,670,276);
  panel(x,3.34,3.311,5.95,.414,675*(1+j)+3,495,668,41);
  box(x,3.098,3.78,5.97,.105,.52,dark);
  box(x,3.03,3.522,5.45,.048,.051,0xffffff,0,lamps);
  box(x,2.956,5.09,4.14,.044,.12,alloy);
  // Dock lights with a cast upper hood and lockout shutters.
  const c=asHex([cool,mid,fire][j+1]);
  box(x,3.34,3.476,6,.48,.266,dark);
  box(x,3.115,3.386,5.98,.054,.25,c);
  for(const a of [-1,1]){
   box(x+2.127*a,3.006,4.282,.052,.046,1.66,alloy);
   box(x+2.433*a,1.137,5.018,.145,.528,.14,dark);
   box(x+2.433*a,1.125,4.938,.076,.164,.04,c)
  }
  // Rail, lift carriage and coiled air line.
  box(x,2.131,4.95,5.28,.07,.133,dark);
  for(let s of [-1,1]){
   box(x+s*2.61,2.13,4.911,.055,1.99,.092,alloy);
   box(x+s*2.56,2.747,4.85,.084,.41,.161,brass);
   box(x+s*2.48,2.102,4.736,.09,1.28,.117,dark,.35*s)
  }
  box(x-1.74,1.158,4.545,1.375,.071,.808,alloy);
  for(let i=0;i<3;i++){
   box(x-1.72,.978-i*.274,4.193,1.128,.222,.057,dark);
   box(x-1.72,1.044-i*.274,4.146,1.084,.039,.04,alloy);
   box(x-2.128,.962-i*.274,4.153,.19,.063,.04,brass);
   box(x+1.64,.187+.358*i,4.7,.427,.51,.427,0x19191c,0,tires);
   box(x+1.64,.187+.358*i,4.7,.574,.014,.574,0xeba039,0,tanks)
  }
  box(x-.89,.595,4.48,.185,1.19,.185,red,0,tanks);
  for(let k=0;k<2;k++)box(x-.89,.31+k*.543,4.48,.191,.066,.191,alloy,0,tanks);
  box(x-.89,1.238,4.48,.06,.135,.06,brass,0,tanks);
  box(x-.84,1.333,4.48,.29,.058,.078,dark);
  for(let i=0;i<12;i++)box(x+.93,2.815-i*.082,4.225,.113,.111,.113,red,0,lines);
  box(x+.93,2.98,4.225,.097,.36,.097,dark);
  box(x+.93,1.838,4.225,.075,.242,.075,alloy);
  box(x+.96,1.676,4.225,.37,.148,.124,brass);
  box(x+.925,1.53,4.225,.085,.216,.11,dark,-.22)
 }
 // Service marshal LEDs. Roll amber bars while crew are working and release to mint.
 const signals=[];
 for(const s of [-1,1]){
   const x=8.8*s;
   box(x,2.185,4.15,.197,1.945,.187,alloy);
   box(x,1.28,4.169,.42,2.506,.46,dark);
   box(x,2.364,4.08,.537,1.27,.369,dark);
   box(x,3.002,4.015,.657,.05,.63,alloy);
   for(let i=0;i<5;i++){
    box(x,1.895+.233*i,3.879,.391,.167,.038,0x031217);
    box(x,1.895+.233*i,3.852,.347,.112,.033,0x39efab,0,signals)
   }
   for(let i=0;i<4;i++)box(x,.22+i*.392,3.928,.395,.154,.039,brass,.28*s)
 }
 // Register marker lamps on the existing gate beams. Resolve in world space so
 // a mirror or a reduced workshop footprint doesn't move the lamps off the gate.
 const gates=[];
 if(S.line40){
  const intoGarage=new T.Matrix4().copy(hall.matrixWorld);
  hall.updateMatrix();intoGarage.copy(hall.matrix).invert();
  const station=new T.Object3D();
  for(const enter of [true,false]){
   const u=(enter?(cfg.path?1.25:1):(cfg.outSign||(cfg.path?8.75:9)))/cfg.end;
   const p=S.line40.getPointAt(u),t=S.line40.getTangentAt(u);
   const yaw=Math.atan2(-t.z,t.x);
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const z=side*(3.332-i*.441);
    station.position.set(p.x+Math.sin(yaw)*z,5.175,p.z+Math.cos(yaw)*z);
    station.rotation.y=yaw;station.scale.set(.344,.115,.349);
    station.updateMatrix();
    gates.push([intoGarage.clone().multiply(station.matrix),enter?0xff8716:0x24effb])
   }
  }
 }
 function batch(items,geo,mat,angle=0){
  const inst=new T.InstancedMesh(geo,mat,items.length+(items===lamps?gates.length:0)),o=new T.Object3D(),color=new T.Color();
  items.forEach(([x,y,z,w,h,d,c,r],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(angle,0,r);
   if(angle)o.scale.set(w,d,h);
   o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,color.setHex(c))
  });
  if(items===lamps)gates.forEach(([m,c],i)=>{
    inst.setMatrixAt(items.length+i,m);inst.setColorAt(items.length+i,color.setHex(c))
  });
  inst.castShadow=inst.receiveShadow=items!==lamps&&items!==signals;hall.add(inst);return inst
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 hall.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:atlas})));
 const metal=new T.MeshStandardMaterial({metalness:.39,roughness:.41});
 batch(beams,new T.BoxGeometry(),metal);
 batch(tanks,new T.CylinderGeometry(1,1,1,28),metal);
 batch(lines,new T.TorusGeometry(1,.173,6,16),metal,Math.PI/2);
 batch(tires,new T.TorusGeometry(1,.338,13,42),new T.MeshStandardMaterial({roughness:.79}),Math.PI/2);
 batch(lamps,new T.BoxGeometry(),new T.MeshBasicMaterial({color:new T.Color(2.85,2.4,1.74)}));
 const led=batch(signals,new T.BoxGeometry(),new T.MeshBasicMaterial({color:new T.Color(2.9,2.9,2.9)}));
 const lamp=A74.lamp=new T.PointLight(0xffcf94,8*g.scale.x**2,7.5*g.scale.x,2);
 lamp.position.copy(g.localToWorld(new T.Vector3(0,2.83,3.27)));S.scene.add(lamp);
 const amber=new T.Color(0xff7c0b),ready=new T.Color(0x1bffab),unlit=new T.Color(0x342825);
 let previous=-1;
 root.userData.pitTick76=(time,high)=>{
   hall.visible=!high;
   lamp.visible=!high&&S.camera.position.distanceToSquared(lamp.position)<1600;
   if(!lamp.visible)return;
   const working=reel72?.serviceActive77||INK.cut?.kind==='crew42'||run75?.kind==='pit'||(F68.studio&&F68.index===3&&!run75);
   const frame=working?(USAP.prefs.reduced?5:1+Math.floor(time*7)%5):0;
   if(previous===frame)return;
   previous=frame;
   for(let i=0;i<signals.length;i++)led.setColorAt(i,!frame?ready:i%5<frame?amber:unlit);
   led.instanceColor.needsUpdate=true
 }
}

;
// World Tour // trackside kit. No gameplay nodes or input handlers.
// Coordinates follow the board's measured spaces, not an idealised spline.
function verge76(root){
 const T=THREE,V=T.Vector3,map=TABLE.track,region=F68.region,course=S.curve,R=S.roadHalf;
 const N=map.spacesCount,soil=F68.palette.soil,grass=F68.palette.meadow;
 // Local race club, enamel colour, stripe, galvanisation, shoulder, coverage.
 const local={
  japan:['SAKURA',0x992435,0xffe2e2,0xe2e8de,0x979888,.69],
  france:['LOIRE',0x234372,0xe4bf62,0xb3becb,0xa69e86,.57],
  italy:['COSTA ROSSA',0xa32021,0xefd291,0xe5dfc9,0xd4b28d,.62],
  gb:['AIRFIELD',0x0a5549,0xe3bb59,0x9eacae,0x9d9b8d,.63],
  board_barcelona:['MONTJUÏC',0xa33823,0xffc955,0xbab8a6,0xcba986,.74],
  board_scotland:['KNOCKHILL',0x204478,0xe5eef7,0x849196,0x867e72,.49],
  board_netherlands:['NOORDZEE',0xb33f16,0xffab53,0xe5e4d4,0xcdb489,.55],
  board_mexico:['SIERRA',0x10615b,0xffba46,0xc2b7a1,0xbe8a55,.54],
  espana:['SIERRA SUR',0x982827,0xf9b739,0xbcbab3,0xc2a069,.73],
  south_africa:['HIGHVELD',0x185143,0xf0bc36,0xbcae9a,0xbf865c,.51],
  deutschland:['WALDRING',0x282c35,0xe56a31,0xbac8ca,0x969586,.72]
 }[region];
 if(!local)return;
 const [title,ink,stripe,zinc,sand,density]=local,wet=['rain','storm'].includes(F68.wx);
 let seed=ink;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dark=0x34383b,bolt=0x606368;
 // Cell masks exclude tunnel mouths, bridge approaches, fork and merge.
 const cells=new Set(map.tunnels||[]),pit=S.line40?.getSpacedPoints(280)||[];
 const dry=['south_africa','board_mexico','espana','italy','board_netherlands'].includes(region);
 const exclusions=[],main=course.getSpacedPoints(16*N);
 if(map.pit40&&S.line40){
   const cfg=route62(map);
   for(const i of [cfg.fork,cfg.merge])exclusions.push(course.getPointAt((i+.5)/N));
   exclusions.push(S.line40.getPointAt(cfg.box/cfg.end))
 }
 // Pre-bin the main line probes with a halo wider than any shoulder test.
 // This avoids a full scan of the 1,744-point Spanish circuit per slab.
 const bins=new Map(),key=p=>Math.floor(p.x/8)*512+Math.floor(p.z/8);
 for(const v of main){
   const k=key(v);
   for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
     const id=k+x*512+z;
     if(!bins.has(id))bins.set(id,[]);
     bins.get(id).push(v)
   }
 }
 const near=(p,L,r)=>{
   if(L===main&&r<=8)L=bins.get(key(p))||[];
   const r2=r*r;
   for(let i=0;i<L.length;i++){
     const x=p.x-L[i].x,z=p.z-L[i].z;
     if(x*x+z*z<r2)return true
   }
   return false
 };
 const hard=(q,gap)=>near(q,pit,5.45)||near(q,exclusions,R+6.5)||near(q,main,R+gap);
 function basis(u,side){
   const p=course.getPointAt(u),t=course.getTangentAt(u),nx=-t.z*side,nz=t.x*side;
   // x along track, y vertical, z distance outwards from white line.
   return (x,y,z)=>new V(p.x+x*t.x+nx*(R+z),y,p.z+x*t.z+nz*(R+z))
 }
 function omit(u){
   const x=N*u;
   return roadHeightAt(u)>.001||region==='japan'&&(x<6.3||x>54.7)||
       cells.has(Math.floor(x))||cells.has(Math.floor(x-.32))||cells.has(Math.floor(x+.32))
 }
 const col=new T.Color(),lod=[];
 function batch(label){
   const xyz=[],uv=[],rgb=[],tri=[];
   function vertex(v,tone,value,s,y){
      xyz.push(v.x,v.y,v.z);uv.push(s,y);
      col.setHex(tone).convertSRGBToLinear().multiplyScalar(value);
      rgb.push(col.r,col.g,col.b)
   }
   function quad(a,b,d,e,tone,k=1,l=k,u=0,v=0,du=1,dv=1){
      const i=xyz.length/3;
      vertex(a,tone,k,u,v);vertex(b,tone,k,u+du,v);
      vertex(d,tone,l,u+du,v+dv);vertex(e,tone,l,u,v+dv);
      tri.push(i,i+1,i+2,i,i+2,i+3)
   }
   function box(at,x,y,z,w,h,d,tone,k=1){
     const a=at(x-w/2,y-h/2,z-d/2),b=at(x+w/2,y-h/2,z-d/2),
           c=at(x+w/2,y-h/2,z+d/2),e=at(x-w/2,y-h/2,z+d/2);
     const top=v=>new V(v.x,v.y+h,v.z),A=top(a),B=top(b),C=top(c),E=top(e);
     quad(a,b,B,A,tone,k*.7,k);quad(b,c,C,B,tone,k*.78,k);
     quad(c,e,E,C,tone,k*.61,k);quad(e,a,A,E,tone,k*.78,k);quad(A,B,C,E,tone,k)
   }
   function buffer(material,shadow=false,detail=false){
     if(!tri.length){material.dispose();return}
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);
     g.computeVertexNormals();g.computeBoundingSphere();
     const o=new T.Mesh(g,material);
     o.receiveShadow=true;o.castShadow=shadow;o.name=title+' / '+label;
     root.add(o);if(detail)lod.push(o);
     xyz.length=uv.length=rgb.length=tri.length=0
   }
   return {quad,box,buffer}
 }
 const rail=batch('Cold rolled W-beam'),mesh=batch('Catch net'),edge=batch('Apron and ballast'),
       signs=batch('Race club enamel'),rubber=batch('Rubber and aggregate');
 const nearGate=course.getPointAt(0);
 const corrugation=[[.11,0,.21],[.17,-.109,.5],[.28,-.171,.93],[.345,-.171,.75],
  [.45,-.072,1.22],[.52,-.072,.54],[.62,-.165,.97],[.705,-.165,.84],
  [.803,-.066,1.11],[.83,.055,1.28],[.726,.089,.46]];
 function splice(a,b,dist,slot){
   const tone=.85+.15*rnd();
   for(let j=1;j<corrugation.length;j++){
     const [y,z,k]=corrugation[j-1],[h,w,l]=corrugation[j];
     rail.quad(a(0,y,z),b(0,y,z),b(0,h,w),a(0,h,w),zinc,k*tone,l*tone,slot*.08,y,dist*.71,h-y)
   }
   if(slot%4===0)rail.quad(a(0,.035,.13),b(0,.035,.13),b(0,.75,.13),a(0,.75,.13),bolt,.45,.68);
 }
 function bracket(at,i,side){
   const put=(x,y,z,w,h,d,c)=>rail.box(at,x,y,z,w,h,d,c);
   put(0,.294,.175,.119,1.175,.132,bolt);put(0,.42,.064,.208,.71,.089,dark);
   put(0,.484,-.074,.06,.064,.057,bolt);
   if(!(i%3)){
     put(.067,.466,-.007,.02,.71,.121,bolt);
     put(0,.917,.126,.147,.294,.061,dark);
     put(0,.976,.119,.153,.115,.092,side>0?0xff5b23:0xfff5cc)
   }
 }
 function screen(a,b,dist){
   const q=rail.quad;
   const pole=at=>{
     rail.box(at,0,1.44,.27,.082,3.31,.079,dark);
     q(at(-.04,3.077,.27),at(.04,3.077,.27),at(.04,3.47,-.18),at(-.04,3.47,-.18),dark);
     q(at(0,3.077,.23),at(0,3.077,.31),at(0,3.47,-.14),at(0,3.47,-.22),dark)
   };
   for(const [y,z] of [[.83,.27],[3.071,.27],[3.47,-.18]])
     q(a(0,y,z),b(0,y,z),b(0,y+.035,z),a(0,y+.035,z),dark);
   mesh.quad(a(0,.83,.27),b(0,.83,.27),b(0,3.085,.27),a(0,3.085,.27),dark,1,1,0,.83,dist,2.255);
   mesh.quad(a(0,3.085,.27),b(0,3.085,.27),b(0,3.47,-.18),a(0,3.47,-.18),dark,1,1,0,3.085,dist,.59);
   return pole
 }
 // Place complete runs only. Dense intermediate tests reject a chord cutting
 // across an adjacent hairpin, even when both individual uprights are clear.
 for(const side of [-1,1]){
   const n=3*N,start=1.82+(side<0?.23:0);
   let run=[];
   function finish(){
     if(run.length>=4){
       const net=run.length>=5&&(run[0].u<.08||rnd()<.29);
       let dist=0;
       for(let j=0;j<run.length;j++){
         const {at,p}=run[j];bracket(at,j,side);
         if(!j)continue;
         const a=run[j-1].at,length=p.distanceTo(run[j-1].p);
         splice(a,at,length,j);
         if(net){
            const pole=screen(a,at,length);
            if(j===1)pole(a);pole(at)
         }
         // One-piece, short straight boards. Typeface faces the racing surface.
         dist+=length;
         if(length>2.34&&dist>10&&(j===4||dist>24)){
            const L=p.clone().sub(run[j-1].p).normalize(),M=p.clone().lerp(run[j-1].p,.5);
            const face=(x,y,z)=>new V(M.x-side*(L.x*x+L.z*z),y,M.z+side*(-L.z*x+L.x*z));
            const width=Math.min(length-.15,3.5),h=width/4;
            rail.box(face,0,.49,-.213,width,h,.07,dark);
            signs.quad(face(-width/2,.49-h/2,-.252),face(width/2,.49-h/2,-.252),
                       face(width/2,.49+h/2,-.252),face(-width/2,.49+h/2,-.252),0xffffff,1,1);
            dist=0
         }
       }
     }
     run=[]
   }
   const cadence=Array.from({length:Math.ceil(n/10)},()=>rnd()<density);
   for(let i=1;i<n;i++){
     const u=i/n,raw=basis(u,side),at=(x,y,z)=>raw(x,y,start+z),p=at(0,0,0);
     const prev=run[run.length-1];
     if(omit(u)||nearGate.distanceTo(p)<R+2.4||
         (!cadence[Math.floor(i/10)]&&u>.057)||hard(p,1.27)){
       finish();continue
     }
     if(prev){
       const v=p.clone().sub(prev.p),l=v.length();
       if(l<.8||l>6.4||v.dot(course.getTangentAt(u))<l*.67||
          [.25,.5,.75].some(t=>hard(prev.p.clone().lerp(p,t),1.25)))finish()
     }
     run.push({at,p,u})
   }
   finish();
   // Bevel the artificial drop from the .025 m shoulder to the -.19 m
   // terrain; pile aggregate, flecks of rubber and dust in the lower course.
   let last=null,travel=0,width=1.65;
   for(let i=0;i<=N*11;i++){
     const u=i/(N*11);
     if(omit(u)){last=null;continue}
     const at=basis(u,side),lip=at(0,.024,.596);
     width=.87*width+.13*(1.19+rnd()*.88);
     const ball=at(0,-.016-rnd()*.038,.88+rnd()*.135),toe=at(0,-.219,width);
     if(near(toe,pit,4.65)||near(toe,main,R+.73)||near(lip,pit,4.48)||
       near(lip,main,R+.28)||near(toe,exclusions,R+4.9)){last=null;continue}
     if(last){
       const len=last.lip.distanceTo(lip);
       if(len>.09&&len<2.2&&last.toe.distanceTo(toe)<2.73){
         const k=.8+rnd()*.16;
         edge.quad(last.lip,lip,ball,last.ball,sand,k*.6,k,travel,0,len*.54,.21);
         edge.quad(last.ball,ball,toe,last.toe,dry?soil:grass,k,k*.61,travel,.21,len*.54,.4);
         travel+=len*.54
       }
     }
     last={lip,ball,toe};
     if(rnd()<.51){
       const tire=rnd()<.28;
       for(let j=0;j<4;j++){
         const x=.5-rnd(),z=tire?-.25-.61*rnd():.65+.27*rnd(),r=tire?.013+.017*rnd():.02+.048*rnd()**2;
         const y=tire?.063:.017-(z-.65)*.21;
         const a=at(x-r,y,z-r*.65),b=at(x+r*.91,y,z-r*.55),c=at(x+r*.83,y,z+r*.59),e=at(x-r*.63,y,z+r*.66);
         const d=at(x+.12*r,y+r*.8,z),tone=tire?0x201e20:rnd()<.5?sand:soil;
         rubber.quad(a,b,d,e,tone,.49,.94);rubber.quad(c,e,d,b,tone,.55,1.07)
       }
     }
   }
 }

 // Small mipmapped atlases keep the close-up grit and screen print stable
 // without requiring external images or filtering high-frequency noise in GLSL.
 function atlas(w,h,draw){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   draw(cv.getContext('2d'),w,h);
   const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
   return t
 }
 const grit=atlas(256,256,(ctx,w,h)=>{
   ctx.fillStyle='#e9e9e9';ctx.fillRect(0,0,w,h);
   for(let i=0;i<12900;i++){
     const value=.4+rnd()*.6;
     ctx.fillStyle='rgba(45,38,32,'+(rnd()*.62)+')';ctx.fillRect(rnd()*w,rnd()*h,value*1.8,value*1.7)
   }
   for(let i=0;i<165;i++){
     ctx.fillStyle=i%2?'#ffffff77':'#5a443c4f';ctx.fillRect(rnd()*w,rnd()*h,2+rnd()*33,.38+rnd()*.38)
   }
 });
 const paint=atlas(512,128,(c,w,h)=>{
   const css=x=>'#'+x.toString(16).padStart(6,'0');
   c.fillStyle=css(ink);c.fillRect(0,0,w,h);
   c.fillStyle=css(stripe);c.fillRect(0,h-13,w,6);
   c.fillStyle='#fff6db';c.fillRect(0,h-6,w,2);
   c.save();c.transform(1,0,-.26,1,35,0);
   c.font='900 72px Arial,sans-serif';c.textAlign='left';
   c.fillText(title,81,90,385);
   for(let i=0;i<3;i++){
     c.fillStyle=i===0?css(stripe):'#fff6db';c.fillRect(6+i*20,25,15,65)
   }
   c.restore();
   for(let i=0;i<2600;i++){
     c.fillStyle=i%2?'#00000032':'#ffffff1b';c.fillRect(w*rnd(),h*rnd(),rnd()*3,.9)
   }
 });
 paint.colorSpace=T.SRGBColorSpace;
 function material(tag,args,hook=''){
   const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...args});
   m.customProgramCacheKey=()=>'verge76/'+tag;
   m.onBeforeCompile=sh=>{
     sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',
       '#include <color_fragment>\nif(length(vViewPosition)<1.68)discard;\n'+hook);
     if(tag==='mesh'){
       sh.vertexShader='varying vec2 net76;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnet76=uv;');
       sh.fragmentShader='varying vec2 net76;\n'+sh.fragmentShader
     }
   };
   return m
 }
 rail.buffer(material('steel',{map:grit,metalness:.46,roughness:wet?.27:.41,envMap:F68.env||S.envMap||null,envMapIntensity:.68}),true);
 signs.buffer(material('paint',{map:paint,roughness:wet?.31:.48,metalness:.12}));
 edge.buffer(material('gravel',{map:grit,bumpMap:grit,bumpScale:.014,roughness:wet?.57:.89}));
 rubber.buffer(material('aggregate',{roughness:.87,flatShading:true}),false,true);
 mesh.buffer(material('mesh',{transparent:true,opacity:.60,depthWrite:false},
   'vec2 braid=vec2(net76.x+net76.y,net76.x-net76.y)*5.;'+
   'vec2 grad=max(fwidth(braid),vec2(.001));'+
   'vec2 wire=(1.-smoothstep(vec2(.0),grad,abs(fract(braid+.5)-.5)))*min(vec2(1.),.059/grad);'+
   'diffuseColor.a*=mix(max(wire.x,wire.y),.095,smoothstep(.21,.66,max(grad.x,grad.y)));'),false,true);
 root.userData.vergeTick76=(_,high)=>{for(const o of lod)o.visible=!high}
}

