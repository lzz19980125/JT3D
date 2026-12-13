/* Oblique layers with a horizontal, linear time axis. All visible locations come
   from the precomputed joint candidates and independent three-cut solutions. */
(function () {
  'use strict';
  const data = window.jtExample;
  const n = data.x[0][0].length;
  const ink = '#17335b';
  const colors = ['#285de0','#008c88','#8756cb'];
  const red = '#e35434';
  const stateColors = [
    ['#e0ebff','#214f9e'], ['#d3f0ec','#05665e'],
    ['#eae5fb','#644395'], ['#fbe8d6','#904c1b']
  ];
  const fmt = a => +a.toFixed(2);
  const points = list => list.map(p=>p.map(fmt).join(',')).join(' ');
  const label = (x,y,s,attr='')=>'<text x="'+fmt(x)+'" y="'+fmt(y)+'" '+attr+'>'+s+'</text>';
  const line = (a,b,attr='')=>'<path d="M'+points([a,b])+'" '+attr+'/>';
  const polygon = (list,attr='')=>'<polygon points="'+points(list)+'" '+attr+'/>';
  const rect = (x,y,w,h,attr)=>'<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" '+attr+'/>';
  const marker = (x,y,r,c)=>'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" fill="'+c+'" stroke="#fff" stroke-width="1.3"/>';
  const shared = 'text-anchor="middle" ';
  function tensor(mode='joint', k=3, small=false, cn=false, card=false) {
    const joint = mode==='joint', raw=mode==='raw';
    const cuts = joint?data.joint.cuts[k]:[];
    const bounds = [0,...cuts,n];
    const w=small?480:1020, h=small?426:366;
    const x0=small?52:66, span=small?344:765, slide=small?28:66;
    const depth=small?23:39, drop=small?31:30;
    const level=small?307:285, pitch=small?94:85;
    // Time changes only x. Depth and the instance number control both x and y.
    const project=(i,t,d=0,y=0)=>[
      x0+(2-i)*slide+span*t/n+d*depth,
      level-(2-i)*pitch-d*drop-y
    ];
    const X=t=>project(2,t)[0];
    const plane=(i,t)=>[project(i,t),project(i,t,1),project(i,t,1,52),project(i,t,0,52)];
    const title=(cn?'三个实例的多元时间序列':'Three multivariate time series')+' · '+
      (raw?(cn?'原始输入':'Raw input'):joint?(cn?'共享变点 ':'Shared change points ')+cuts.join(', '):
         data.separate.map((v,i)=>'ABC'[i]+' '+v.join(', ')).join(' / '));
    let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-labelledby="tensor-title" font-family="Segoe UI, Arial, sans-serif" fill="'+ink+'"><title id="tensor-title">'+title+'</title>';
    svg+='<defs><linearGradient id="glass" x2=".12" y2="1"><stop stop-color="#f7fbff"/><stop offset="1" stop-color="#daeaff"/></linearGradient>'+
      '<linearGradient id="cut" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#ff7e4e" stop-opacity=".18"/><stop offset=".55" stop-color="#ffa575" stop-opacity=".07"/><stop offset="1" stop-color="#ec5b33" stop-opacity=".18"/></linearGradient>'+
      colors.map((c,j)=>'<linearGradient id="wave'+j+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+c+'" stop-opacity=".48"/><stop offset="1" stop-color="'+c+'" stop-opacity=".04"/></linearGradient>').join('')+'</defs>';

    // The three shared translucent slicing planes pass through all instances.
    for(const t of cuts){
      const a=plane(0,t),b=plane(2,t);
      svg+=polygon([a[2],a[1],b[1],b[0],b[3],a[3]],'fill="url(#cut)" stroke="#ee7855" stroke-width="1.1" stroke-opacity=".5"');
    }
    let annotations='';
    for(let i=0;i<3;i++){
      const pos=t=>project(i,t),base=pos(0),end=pos(n);
      const sheet=[base,end,project(i,n,1),project(i,0,1)];
      svg+='<g data-instance="'+'ABC'[i]+'">';
      svg+=rect(base[0],base[1],span,4.6,'fill="#baceef" opacity=".58"');
      svg+=polygon(sheet,'class="sheet" fill="url(#glass)" stroke="#a5bde0" stroke-width="1"');
      if(joint&&k===3){
        // The selected state follows each layer's own origin in the oblique view.
        for(let j=0;j<cuts.length+1;j++){
          const a=pos(bounds[j])[0],b=pos(bounds[j+1])[0];
          svg+=rect(a+3,base[1]+.65,b-a-6,3.3,
            'rx="1.5" data-interval="'+j+'" fill="'+stateColors[j][1]+'" opacity="0"');
        }
      }
      for(let t=20;t<n;t+=20)svg+=line(pos(t),project(i,t,1),'stroke="#b7cdee" stroke-opacity=".7"');
      for(let j=0;j<3;j++){
        const z=.86-j*.36;
        const coords=data.x[i][j].map((v,t)=>project(i,t,z,Math.max(0,21+v*9.8)));
        const s=points(coords);
        svg+='<path d="M'+s+' L'+points([project(i,n,z),project(i,0,z)])+' Z" fill="url(#wave'+j+')"/>';
        svg+='<path d="M'+s+'" fill="none" stroke="'+colors[j]+'" stroke-width="'+(small?1.45:1.75)+'" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      // The small stripes use the same variable order as the three traces.
      const bx=base[0]-(small?29:36),by=base[1]-24, r=card?22:small?19:18;
      svg+=line([bx+r,by],[base[0]+1,by],'stroke="#97afd2" stroke-width="1.25"');
      svg+=rect(bx-r,by-r,r*2,r*2,'rx="8" fill="#f9fbff" stroke="#afc6e6" stroke-width="1.15"');
      svg+=label(bx,by+(card?5:4),'ABC'[i],shared+'font-size="'+(card?26:small?23:20)+'" font-weight="700"');
      colors.forEach((c,index)=>{
        const step=card?10:8;
        svg+=rect(bx+(index-1)*step-step*.4,by+r-8,step*.8,2.8,'rx="1.4" fill="'+c+'"');
      });
      const active = raw?[]:joint?cuts:data.separate[i];
      for(const t of active){
        const a=plane(i,t),p=a[0];
        svg+=polygon(a,'class="slice" fill="#f47c4e" fill-opacity=".15" stroke="'+red+'" stroke-width="1.2" stroke-linejoin="round"');
        svg+=line(p,a[3],'stroke="'+red+'" stroke-width="2.3"');
        if(joint&&i<2)svg+=line(p,plane(i+1,t)[3],'stroke="'+red+'" stroke-width="1.45" stroke-dasharray="4 3"');
        if(joint&&i===0)annotations+=label(a[2][0],a[2][1]-9,'t = '+t,shared+'font-size="'+(small?18:card?22:17)+'" font-weight="700" fill="#bc4325"');
        if(!joint)annotations+=label(p[0],p[1]+(small?20:17),String(t),shared+'font-size="'+(small?18:15)+'" font-weight="700" fill="#bd4626" stroke="#f8fbff" stroke-width="4" paint-order="stroke"');
        svg+=marker(...p,small?4.4:3.8,red);
      }
      svg+='</g>';
    }
    svg+=annotations;
    // State lengths and tick positions share the very same projection as row C.
    const top=level+(small?16:13), rowH=small?48:25;
    const axisY=top+rowH+(small?12:9),gap=small?2:2.2;
    if(joint){
      for(let idx=0;idx<bounds.length-1;idx++){
        const a=bounds[idx], b=bounds[idx+1], x=X(a),width=X(b)-x, mid=x+width/2;
        const [fill,color]=stateColors[idx%4], id=idx+1, length=b-a;
        const state=small||card?'S'+id:cn?'状态 '+id:'State '+id;
        const duration=length+(cn?' 步':' steps');
        const slot=k===3?' data-slot="'+idx+'"':'';
        svg+='<g class="state"'+slot+'>';
        svg+=rect(x+gap,top,width-2*gap,rowH,'rx="4" fill="'+fill+'"'+slot);
        if(small){
          svg+=label(mid,top+20,state,shared+'fill="'+color+'" font-size="19" font-weight="700"');
          svg+=label(mid,top+39,cn?duration:length+' steps',shared+'fill="'+color+'" font-size="14" font-weight="500"');
        }else{
          const divider=mid+(card?-20:cn?4:0),baseline=top+(card?19:17.6);
          svg+=label(divider-8,baseline,state,'text-anchor="end" fill="'+color+'" font-size="'+(card?20:15.5)+'" font-weight="700"');
          svg+='<circle cx="'+fmt(divider)+'" cy="'+fmt(top+rowH/2)+'" r="1.35" fill="'+color+'" opacity=".75"/>';
          svg+=label(divider+8,baseline,duration,'text-anchor="start" fill="'+color+'" font-size="'+(card?18:14)+'" font-weight="500"');
        }
        svg+='</g>';
        if(a)svg+=line([x,level+5],[x,axisY-1],'stroke="#dd6744" stroke-width="1.2" stroke-dasharray="2 3"');
      }
    }else{
      const note=raw?(cn?'序列长度 T = 320':'Sequence length T = 320'):(cn?'每个实例的变点数 K = 3':'Independent segmentation with K = 3');
      svg+=label(X(n/2),axisY-(small?19:8),note,shared+'font-size="'+(small?17:14)+'" fill="#536e92"');
    }
    const right=X(n)+(small?14:25);
    svg+=line([X(0),axisY],[right,axisY],'class="time-axis" stroke="#6684aa" stroke-width="1.45"');
    svg+=polygon([[right,axisY],[right-9,axisY-4],[right-9,axisY+4]],'fill="#6684aa"');
    for(let t=0;t<=n;t+=small?20:10){
      const major=t%(small?80:40)===0,len=major?7:t%20===0?4.8:3.2;
      svg+=line([X(t),axisY],[X(t),axisY+len],'stroke="'+(major?'#6684aa':'#9eb3ce')+'" stroke-width="'+(major?1.45:1)+'"');
      if(major)svg+=label(X(t),axisY+(small?28:card?25:22),t,shared+'font-size="'+(small?17:card?18.5:14.5)+'" fill="#425e80" font-weight="500"');
    }
    for(const t of cuts)svg+=marker(X(t),axisY,small?3.5:3.1,red);
    svg+=label(right+(small?6:9),axisY+5,cn?'时间':'Time','font-size="'+(small?17:card?20:16)+'" fill="#3a587f" font-weight="600"');
    return svg+'</svg>';
  }
  window.drawTensor=tensor;
})();

