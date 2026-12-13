/* JT3D · progressive enhancement for the two static pages. No network requests. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const zh = document.documentElement.lang === 'zh-CN';
  const t = (en, cn) => zh ? cn : en;
  const {mocap, results, covid, robustness} = window.jtEvidence;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 660px)');
  const peak = array => array.indexOf(Math.max(...array)) + 1;
  function press(id, selected) {
    for (const b of $(id).querySelectorAll('[data-value]')) {
      b.setAttribute('aria-pressed', String(b.dataset.value === String(selected)));
    }
  }
  function choices(id, fn) {
    $(id).addEventListener('click', e => {
      const button = e.target.closest('button[data-value]');
      if (button) {
        press(id, button.dataset.value);
        fn(button.dataset.value);
      }
    });
  }

  // Keep section links stable between languages, including file:// previews.
  const menu = document.querySelector('.menu');
  const links = Array.from(document.querySelectorAll('#nav a'));
  const language = document.querySelector('.language');
  const otherPage = language.getAttribute('href');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    $('nav').classList.toggle('show', open);
  }
  menu.addEventListener('click', () => setMenu(!$('nav').classList.contains('show')));
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('nav').classList.contains('show')) { setMenu(false); menu.focus(); }
  });
  const contents=$('contents');
  document.addEventListener('click',e=>{
    if(!contents.contains(e.target)||e.target.closest('.outline a'))contents.open=false;
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&contents.open){contents.open=false;contents.querySelector('summary').focus();}
  });
  document.addEventListener('focusin',e=>{if(!contents.contains(e.target))contents.open=false;});
  function trackPosition() {
    const limit=document.documentElement.scrollHeight-innerHeight;
    $('progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,limit)))+')';
    const current = links.filter(a => $(a.hash.slice(1)).getBoundingClientRect().top <= 140).pop();
    const last = scrollY + innerHeight > document.documentElement.scrollHeight - 32;
    const selected = last ? links.at(-1) : current;
    links.forEach(a => {
      if (selected===a) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    let anchor=selected?.hash || '';
    if(!selected&&$('demo').getBoundingClientRect().top<=140)anchor='#demo';
    if(!selected&&$('abstract').getBoundingClientRect().top<=140)anchor='#abstract';
    if(selected&&!last){
      const section=$(selected.hash.slice(1));
      for(const el of section.querySelectorAll('h3[id],figure[id],.experiment[id]')){
        const r=el.getBoundingClientRect();
        if(r.top<142)anchor='#'+el.id;
      }
    }
    language.setAttribute('href', otherPage+anchor);
  }
  window.addEventListener('scroll', trackPosition, {passive:true});

  let segment=1;
  function sliceInfo(){
    const active=mode==='joint'&&step===bestK;
    $('segment-read').hidden=!active;
    if(!active)return;
    const d=window.jtExample, edges=[0,...d.joint.cuts[step],d.x[0][0].length];
    const a=edges[segment], b=edges[segment+1];
    const demean=x=>{
      const v=x.slice(a,b),mean=v.reduce((r,s)=>r+s,0)/v.length;
      return v.map(z=>z-mean);
    };
    const dot=(x,y)=>x.reduce((s,q,i)=>s+q*y[i],0);
    const corr=d.x.map(([u,v])=>{
      const x=demean(u), y=demean(v);
      return dot(x,y)/Math.sqrt(dot(x,x)*dot(y,y));
    });
    $('seg-info').innerHTML='<span>['+a+', '+b+') &nbsp; r(x₁, x₂)</span> '+corr.map((r,i)=>
      '<b class="'+(r<0?'negative':'positive')+'">'+'ABC'[i]+' &nbsp;'+r.toFixed(2).replace('-','−')+'</b>').join('');
    const chip=document.querySelectorAll('#tensor svg rect[data-slot]');
    chip.forEach((el,i)=>{el.setAttribute('stroke',i===segment?'#45709d':'none');el.setAttribute('stroke-width','1.4');});
    $('tensor').querySelectorAll('[data-interval]').forEach(el=>{
      el.setAttribute('opacity',Number(el.dataset.interval)===segment?'.75':'0');
    });
    press('slice',segment);
    const notes=[
      t('<strong>Segment 1 · [0, 73).</strong> The absolute correlation between x₁ and x₂ is below 0.13 in each of the three instances.',
        '<strong>第 1 段 [0, 73)。</strong>三个实例中 x₁ 与 x₂ 的相关系数绝对值均小于 0.13。'),
      demoText,
      t('<strong>Segment 3 · [156, 241).</strong> The correlation between x₁ and x₂ is −0.57 in C. The corresponding values in A and B are −0.07 and 0.14.',
        '<strong>第 3 段 [156, 241)。</strong>实例 C 中 x₁ 与 x₂ 的相关系数为 −0.57，实例 A 和 B 的相应系数分别为 −0.07 和 0.14。'),
      t('<strong>Segment 4 · [241, 320).</strong> The correlation between x₁ and x₂ is −0.34 in A and close to zero in B and C.',
        '<strong>第 4 段 [241, 320)。</strong>实例 A 中 x₁ 与 x₂ 的相关系数为 −0.34，实例 B 和 C 的相应系数均接近零。')
    ];
    $('demo-caption').innerHTML=notes[segment];
  }
  choices('slice',v=>{segment=Number(v);sliceInfo();});
  $('tensor').addEventListener('click',e=>{
    const a=e.target.closest('[data-slot]');
    if(a&&step===bestK) {segment=Number(a.dataset.slot);sliceInfo();}
  });


  // The synthetic example uses the joint search, plus three separate fits at the same K.
  const bestK = peak(window.jtExample.joint.rho);
  let mode = 'joint', step = bestK, timer = 0;
  const demoText = $('demo-caption').innerHTML;
  function drawExample() {
    $('tensor').innerHTML = window.drawTensor(mode,step,small.matches,zh);
    press('mode',mode);
    const boundaries = window.jtExample.joint.cuts[step].join(', ');
    $('demo-caption').innerHTML = mode === 'raw'
      ? t('<strong>Input tensor.</strong> Each of the three instances comprises three variables measured at 320 common time steps.',
        '<strong>输入张量。</strong>实例 A、B 和 C 各含 3 个变量，均在相同的 320 个时刻采样。')
      : mode === 'separate'
        ? t('<strong>Independent segmentation.</strong> With K = 3 for each instance, the first change points in A, B and C occur at 73, 78 and 90, respectively.',
          '<strong>独立分段结果。</strong>当各实例均取 K = 3 时，A、B 和 C 的首个变点分别位于 73、78 和 90。')
        : step===bestK ? demoText
        : step===0 ? t('Initialization with a single shared interval [0, 320).','初始分段仅包含一个共享区间 [0, 320)。')
        : t('<strong>Iteration '+step+'.</strong> Estimated shared change '+(step===1?'point':'points')+' at t = '+boundaries+'.',
          '<strong>第 '+step+' 轮迭代。</strong>估计的共享变点为 '+boundaries.replaceAll(', ','、')+'。');
    document.querySelector('.boundary').hidden = mode==='raw';sliceInfo();
  }
  choices('mode',value => {
    clearInterval(timer); mode=value; step=bestK; drawExample();
  });
  $('replay').addEventListener('click', () => {
    clearInterval(timer);
    mode='joint'; step=0; drawExample();
    timer=setInterval(() => {
      step++; drawExample();
      if (step>=bestK) clearInterval(timer);
    }, motion.matches ? 1600 : 1050);
  });
  drawExample();

  // Responsive charts use the same coordinate transform for marks, bands and time labels.
  const coord=x=>Math.round(x*10)/10;
  const lab=(x,y,str,anchor='middle',color='#455e7e',sw=500,size=12)=>
    '<text x="'+coord(x)+'" y="'+coord(y)+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="'+size+'" font-weight="'+sw+'">'+str+'</text>';
  const path=(x,y,u,v,c,sw=1,extra='')=>
    '<path d="M'+coord(x)+' '+coord(y)+'L'+coord(u)+' '+coord(v)+'" stroke="'+c+'" stroke-width="'+sw+'" '+extra+'/>';
  const band=(x,y,w,h,c,extra='')=>'<rect x="'+coord(x)+'" y="'+coord(y)+'" width="'+coord(w)+'" height="'+h+'" fill="'+c+'" '+extra+'/>';
  const startPlot=(w,h,title)=>'<svg width="100%" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+title+'" xmlns="http://www.w3.org/2000/svg">';
  const poly=(points,c,th=1.45)=>'<polyline points="'+points+'" fill="none" stroke="'+c+'" stroke-width="'+th+'" stroke-linejoin="round" stroke-linecap="round"/>';
  function ribbon(X,y,items,colors,h=16){
    return items.slice(1).map((end,i)=>band(X(items[i]),y,X(end)-X(items[i]),h,colors[i%colors.length])).join('');
  }
  const dim=id=>Math.max(235,Math.floor($(id).clientWidth));
  let selectedRound=1;
  function tracePlot(cuts){
    const w=dim('timelines'), tiny=w<490, h=285;
    const A=tiny?40:77,B=w-(tiny?16:21),X=v=>A+v*(B-A)/mocap.length;
    const reference=mocap.truth,T=mocap.length;
    let g=startPlot(w,h,t('MoCap signals, annotations and estimated change points','动作捕捉信号、参考标注与估计变点'));
    g+=lab(0,16,t('Standardized signal','标准化信号'),'start','#283e5a',650,13)+lab(w-1,16,'± 2.5% T','end','#657d9c',550,12);
    for(const x of reference){
      g+=band(X(x-.025*T),32,X(.05*T)-A,196,'#e5edf7');
    }
    for(const [i,chan] of window.jtSeries.motion.entries()){
      const y=57+i*46;
      const vals=chan.map((v,j)=>coord(X(j*6+Math.min(2.5,(T-1-j*6)/2)))+','+coord(y-4.8*v)).join(' ');
      g+=lab(A-9,y+4,'#'+[9,31,52][i],'end')+path(A,y,B,y,'#d0ddec')+
        poly(vals,['#2b61cb','#00877f','#8260bf'][i],tiny?1:1.35);
    }
    g+=lab(A-9,190,t(tiny?'Ref.':'Reference','标注'),'end','#475c77',650)+lab(A-9,224,'JT3D','end','#235ace',650);
    g+=ribbon(X,177,[0,...reference,T],['#d8e1ec','#b1c3d9'])+ribbon(X,210,[0,...cuts,T],['#bdd7ff','#cadfda']);
    for(const point of reference){
      const x=X(point);
      g+=path(x,32,x,197,'#7084a1',1.1,'stroke-dasharray="3 3"')+path(x,176,x,194,'#48617f',2);
      if(!tiny)g+=lab(x,29,point,'middle','#52698a',550,11);
    }
    for(const q of cuts){
      const x=X(q),near=reference.some(p=>Math.abs(p-q)<=T*.025);
      const c=near?'#255ed9':'#c5522d';
      g+=path(x,166,x,229,c,1.5)+band(x-1,209,2,18,c)+'<circle cx="'+coord(x)+'" cy="218" r="3.4" fill="'+c+'"><title>'+q+'</title></circle>';
    }
    g+=path(A,239,B,239,'#a4b6ce');
    const ticks=tiny?[0,1500,3000,T]:[0,500,1000,1500,2000,2500,3000,3500,4000,T];
    ticks.forEach(v=>{g+=path(X(v),239,X(v),244,'#a4b6ce')+lab(X(v),258,v)});
    g+=lab((A+B)/2,279,t('Frame index','帧序号'),'middle','#465e7d',600,13);
    $('timelines').innerHTML=g+'</svg>';
    $('deviations').innerHTML=cuts.map(v=>{
      const r=reference.reduce((a,b)=>Math.abs(v-a)<Math.abs(v-b)?a:b);
      const err=v-r;
      return '<span class="'+(Math.abs(err)<=T*.025?'in':'out')+'" title="'+v+' − '+r+'">'+v+' <b>'+(err>0?'+':'')+err+'</b></span>';
    }).join('');
  }
  // Study timelines. Windowed counts are summaries, never used to refit the cuts.
  const ty=window.jtSeries.tycho, tyEdges=[0,...ty.cuts,ty.n];
  let era=1;
  function showHistory(){
    const w=dim('typlot'), tiny=w<500, A=tiny?42:64,B=w-15;
    const X=v=>A+v*(B-A)/ty.n;
    const start=tyEdges[era],end=tyEdges[era+1],counts=ty.states[$('region').value][$('disease').value];
    let g=startPlot(w,290,t('Weekly case counts and estimated change points','周均报告病例数与估计变点'));
    const max=Math.max(...counts),scale=Math.max(1,Math.pow(10,Math.floor(Math.log10(max||1)))/2),hi=Math.max(1,Math.ceil(max/scale)*scale);
    const Y=v=>166-v*116/hi;
    g+=lab(1,18,t('Mean weekly cases','周均报告病例数'),'start','#18375b',650,13);
    g+=lab(w-1,18,'S'+(era+1)+'   ['+start+', '+end+')','end','#2556c8',600,13);
    g+=band(X(start),36,X(end)-X(start),155,'#e2ecff');
    for(let v of [0,hi/2,hi]){
      g+=lab(A-7,Y(v)+4,+v.toFixed(2),'end','#495f7e',500,11)+path(A,Y(v),B,Y(v),'#cfdbe9');
    }
    const pts=counts.map((v,j)=>coord(X(ty.midpoints[j]))+','+coord(Y(v))).join(' ');
    g+='<polygon points="'+A+',166 '+pts+' '+B+',166" fill="#138a88" opacity=".1"/>'+poly(pts,'#007c7a',1.4);
    g+=lab(A-8,193,'JT3D','end','#255bcc',650)+lab(A-8,222,'DMM','end','#9c4d21',650);
    g+=ribbon(X,180,tyEdges,['#ccdcf8','#a5c1f3'])+band(X(start),180,X(end)-X(start),16,'#2b61cd');
    for(let x of ty.cuts)g+=path(X(x),34,X(x),198,'#275fcd',1.15,'stroke-dasharray="4 3"');
    g+=ribbon(X,210,[0,...ty.dmmCuts,ty.n],['#fae3cf','#f7c197']);
    for(let x of ty.dmmCuts)g+=path(X(x),207,X(x),230,'#b8551d',1.85);
    for(let i=0;i<7;i++){
      const a=tyEdges[i], b=tyEdges[i+1];
      if(X(b)-X(a)>30)g+=lab(X((a+b)/2),192,'S'+(i+1),'middle',i===era?'#fff':'#244475',650,11);
      g+=band(X(a),31,X(b)-X(a),170,'transparent','data-era="'+i+'" style="cursor:pointer"');
    }
    g+=path(A,237,B,237,'#b4c4d9');
    for(const yr of (tiny?[1950,1970,1990,2014]:[1950,1960,1970,1980,1990,2000,2014])){
      const x=X((yr-1950)*365.25/7);
      g+=lab(x,257,yr)+path(x,237,x,243,'#a3b6d1');
    }
    g+=lab((A+B)/2,280,t('Year','年份'),'middle','#415a7b',650,13);
    $('typlot').innerHTML=g+'</svg>';
    const el=$('stage'+(era+1));
    let weighted=0;
    for(let x=start;x<end;x+=13){
      const y=Math.min(x+13,end),mid=(x+y-1)/2;
      weighted+=(y-x)*counts[ty.midpoints.indexOf(mid)];
    }
    const typical=(weighted/(end-start)).toLocaleString(zh?'zh-CN':'en-US',{maximumFractionDigits:2});
    const place=$('region').selectedOptions[0].text;
    const variable=$('disease').selectedOptions[0].text;
    $('tyread').innerHTML='<strong>S'+(era+1)+' · '+el.querySelector('b').textContent+' &nbsp; / &nbsp; '+(end-start)+t(' weeks',' 周')+'</strong> '+place+' · '+variable+t(' · Weekly mean ≈ ',' · 周均约 ')+typical+t(' reports',' 例')+'<br>'+t('Regime characteristics · ','阶段特征 · ')+el.querySelector('div').textContent;
    press('ty-pick',era);
  }
  choices('ty-pick',v=>{era=Number(v);showHistory()});
  $('typlot').addEventListener('click',e=>{
    const node=e.target.closest('[data-era]');
    if(node){era=Number(node.dataset.era);showHistory();}
  });
  $('region').addEventListener('change',showHistory);
  $('disease').addEventListener('change',showHistory);
  showHistory();
  function pandemicAxis(period){
    const w=dim('covid-dates'),A=20,B=w-20, X=v=>A+v*(B-A)/3652;
    const stages=[0,...covid.cuts,3652],tiny=w<540;
    let g=startPlot(w,83,t('Segmentation of search interest, 2013–2022','2013–2022 年搜索热度的分段结果'));
    for(let i=0;i<4;i++){
      const a=stages[i],b=stages[i+1],length=X(b)-X(a);
      g+=band(X(a)+.5,18,length-1,22,i===period?'#2757cb':i%2?'#abc5ea':'#d2e0f5','rx="2"');
      if(length>30)g+=lab(X((a+b)/2),33,'S'+(i+1),'middle',i===period?'white':'#264d87',600);
      if(i>0 && !tiny)g+=lab(X(a),12,a,'middle','#264d87',500,11);
    }
    for(const y of (tiny?[2013,2016,2019,2023]:[2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023])){
      const x=X((Date.UTC(y,0,1)-Date.UTC(2013,0,1))/86400000);
      g+=path(x,41,x,47,'#6b85a6')+lab(x,62,y);
    }
    $('covid-dates').innerHTML=g+'</svg>';
  }


  // A run of fifteen rounds yields fourteen evaluable adjacent-gain ratios.
  const optimal=peak(mocap.rho);
  $('bars').innerHTML=mocap.rho.map((rho,i) => {
    const name='K = '+(i+1)+', ρ = '+rho.toFixed(3);
    return '<button data-value="'+(i+1)+'" aria-label="'+name+'" title="'+name+'"><i class="'+
      (i+1===optimal?'highest':'')+'" style="height:'+(100*rho/4)+'%"></i><span>'+(i+1)+'</span></button>';
  }).join('');
  function showRound(k) {
    press('bars',k);
    const cuts=mocap.cuts[k-1];
    const tag=k===optimal ? t('Peak','峰值') : t('Candidate','候选');
    $('ratio').innerHTML='<b>'+tag+' · K = '+k+'</b> &nbsp; ρ = '+mocap.rho[k-1].toFixed(3);
    selectedRound=k;
    tracePlot(cuts);
    $('candidate').textContent=t('Estimated change points · ','估计变点 · ')+cuts.join(t(', ','、'))+t('  ·  '+(k+1)+' segments','  ·  共 '+(k+1)+' 段');
  }
  choices('bars',v=>showRound(Number(v)));
  $('peak').addEventListener('click',()=>showRound(optimal));
  showRound(optimal);

  // Report the paper's scores. Recalculate only the arithmetic mean of Tables 3–4.
  function scores() {
    const index=Number($('dataset').value);
    const avg=index===-1;
    const rows=Object.entries(results).map(([name,values])=>{
      const mean=j=>values.slice(0,14).reduce((sum,d)=>sum+d[j],0)/14;
      return {name, data:avg?[null,mean(1),mean(2)]:values[index]};
    });
    const numeric=rows.filter(x=>Array.isArray(x.data));
    const bestF=Math.max(...numeric.map(d=>d.data[2]));
    const bestM=Math.min(...numeric.map(d=>d.data[1]));
    const upper=Math.max(...numeric.map(d=>d.data[1]));
    function cell(x,high,max,digits) {
      return '<td class="'+(x===high?'best':'')+'"><div class="measure"><i style="--size:'+x/max*100+
        '%" aria-hidden="true"></i><span>'+x.toFixed(digits)+'</span></div></td>';
    }
    const rank = row => row.name==='JT3D' ? 2 : Array.isArray(row.data) ? row.data[2] : -1;
    rows.sort((a,b)=>rank(b)-rank(a));
    document.querySelector('.ranking').classList.toggle('average',avg);
    $('scores').innerHTML=rows.map(({name,data:d})=>{
      const score=Array.isArray(d)?'<td>'+(d[0]??'—')+'</td>'+cell(d[2],bestF,1,4)+cell(d[1],bestM,upper,avg?5:4)
        : ('<td>'+(d==='-'?'—':'N/A')+'</td>').repeat(3);
      return '<tr class="'+(name==='JT3D'?'jt':'')+'"><th scope="row">'+name+'</th>'+score+'</tr>';
    }).join('');
    const mocapNote=t('JT3D used all 62 variables. AutoPlait used a four-dimensional representation.',
      'JT3D 使用全部 62 个变量，AutoPlait 使用降维后的 4 维输入。');
    const pseudo=t('DMM supplied the reference change points and was excluded from this accuracy comparison.',
      '该数据集采用 DMM 生成的伪标签，DMM 不参与分段精度比较。');
    const findings=[
      t('On Flus, AutoPlait achieved the highest F1 score (1.0000) and the lowest MAE (0.0074).',
        '在 Flus 上，AutoPlait 的 F1 分数最高（1.0000），MAE 最低（0.0074）。'),
      t('Both occupancy transitions detected by JT3D lie within the reference windows. JT3D achieved the lowest MAE (0.0028).',
        'JT3D 估计的两次占用状态转变均位于相应的容差窗口内，MAE 为 0.0028，在各方法中最低。'),
      t('The event reference is at t = 4,781. JT3D detected one change point with a normalized MAE of 0.0002.',
        'Exchange 的事件参考点为 t = 4,781。JT3D 估计出 1 个变点，归一化 MAE 为 0.0002。'),
      t('On E-commerce, TICC achieved the highest F1 score (0.9836) and the lowest MAE (0.0109).',
        '在 E-commerce 上，TICC 的 F1 分数最高（0.9836），MAE 最低（0.0109）。'),
      t('On VoD, JT3D achieved the lowest MAE (0.0640). Its single estimate fell outside the tolerance window of radius 0.025T.',
        '在 VoD 上，JT3D 的 MAE 最低（0.0640），其唯一估计变点与参考变点的距离超过容差半径 0.025T。'),
      t('On Sweets, JT3D achieved the highest F1 score (0.8000). Time2State achieved the lowest MAE (0.0435).',
        '在 Sweets 上，JT3D 的 F1 分数最高（0.8000），Time2State 的 MAE 最低（0.0435）。'),
      t('JT3D identified three shared change points across ten countries, with an F1 score of 0.6667 and an MAE of 0.0251.',
        'JT3D 在 10 个国家的搜索热度序列中识别出 3 个共享变点，F1 分数为 0.6667，MAE 为 0.0251。'),
      t('On GAFAM, JT3D achieved the lowest MAE (0.0865). Its single estimate fell outside the tolerance window of radius 0.025T.',
        '在 GAFAM 上，JT3D 的 MAE 最低（0.0865），其唯一估计变点与参考变点的距离超过容差半径 0.025T。')
    ];
    let note;
    if(avg){
      note=t('JT3D achieved the highest mean F1 score and the lowest mean MAE across 14 sequences. Seven sequences had an F1 score of 1.',
        '在 14 条序列上，JT3D 的平均 F1 分数最高，平均 MAE 最低。其中 7 条序列的 F1 分数为 1。');
    }else if(index<14){
      const ref=document.querySelector('.spec tbody').rows[index].cells[4].textContent;
      const count=results.JT3D[index][0];
      note=t('Sequence '+window.jtEvidence.datasets[index]+' contains '+ref+' annotated change points. JT3D estimated '+count+' change points.',
        '序列 '+window.jtEvidence.datasets[index]+' 含 '+ref+' 个参考变点，JT3D 估计出 '+count+' 个变点。');
    }else note=findings[index-14];
    const detail=index<14?mocapNote:index>=17?pseudo:'';
    $('result-note').textContent=note+(detail?(zh?'':' ')+detail:'');
  }
  $('dataset').addEventListener('change',scores);
  scores();

  // Compare one pair of terms across countries. Matrix labels follow named CSV columns.
  let period=1, pair=[0,1];
  const terms=covid.axes;
  const countryIds=[0,1,2];
  const periods=['2013-01-01 – 2020-01-15','2020-01-16 – 2020-08-09','2020-08-10 – 2022-02-05','2022-02-06 – 2022-12-31'];
  const countryAt=i=>$('country-'+i).value;
  const value=(i,r,c)=>covid.countries[countryAt(i)].r[period][r][c];
  function color(x){
    const end=x<0?[39,94,187]:[195,68,48];
    return 'rgb('+[246,248,251].map((a,i)=>Math.round(a+(end[i]-a)*Math.abs(x))).join(',')+')';
  }
  function showPair(r,c){
    pair=[r,c];
    for(const cell of document.querySelectorAll('.matrix button')){
      const [x,y]=cell.dataset.pair.split(',').map(Number);
      const match=(x===r&&y===c)||(x===c&&y===r);
      cell.toggleAttribute('data-picked',match);
      cell.setAttribute('aria-pressed',String(match));
      cell.tabIndex=x===r&&y===c?0:-1;
    }
    $('pair').innerHTML=terms[r]+' × '+terms[c]+' '+countryIds.map(i =>
      '<span>'+countryAt(i)+' &nbsp;'+value(i,r,c).toFixed(2)+'</span>').join('');
  }
  function heatmaps(){
    pandemicAxis(period);
    $('dates').textContent=periods[period];
    for(const i of countryIds){
      const data=covid.countries[countryAt(i)];
      const matrix='<span></span>'+terms.map((word,c)=>'<span title="'+word+'">'+(c+1)+'</span>').join('')+
        data.r[period].map((row,r)=>'<span title="'+terms[r]+'">'+(r+1)+'</span>'+row.map((x,c)=>{
        const label=terms[r]+' × '+terms[c]+' = '+x.toFixed(2);
        const display=x.toFixed(2).replace(/^(-?)0\./,'$1.').replace('1.00','1').replace('-','−');
        return '<button data-pair="'+r+','+c+'" aria-label="'+label+'" title="'+label+'" style="background:'+color(x)+
          ';color:'+(Math.abs(x)>.70?'#fff':'#0d2036')+'">'+display+'</button>';
      }).join('')).join('');
      const bars=data.mean[period].map((mean,j)=>
        '<div class="mean-line"><span>'+(j+1)+' · '+terms[j]+'</span><i style="--width:'+mean*100+'%"></i><span>'+
        mean.toFixed(2)+'</span></div>').join('');
      $('heat-'+i).innerHTML='<div class="matrix" role="group" aria-label="'+countryAt(i)+'">'+matrix+'</div><div>'+bars+'</div>';
    }
    showPair(...pair);
  }
  for(const i of countryIds){
    $('country-'+i).addEventListener('change',heatmaps);
    $('heat-'+i).addEventListener('keydown',e=>{
      const delta={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
      if (!delta || !e.target.hasAttribute('data-pair')) return;
      e.preventDefault();
      const [r,c]=e.target.dataset.pair.split(',').map((v,j)=>(Number(v)+delta[j]+6)%6);
      showPair(r,c);
      $('heat-'+i).querySelector('button[tabindex="0"]').focus();
    });
    $('heat-'+i).addEventListener('click',e=>{
      const cell=e.target.closest('[data-pair]');
      if(cell) showPair(...cell.dataset.pair.split(',').map(Number));
    });
  }
  choices('phase',v=>{period=Number(v);heatmaps();});
  heatmaps();

  // Show a single archived series at a time to keep narrow screens readable.
  let jitter=true;
  function drawStress(){
    const offset=Number($('offset').value);
    const group=$('split').value;
    const row=robustness[jitter?'jitter':group];
    const w=Math.max(260,Math.floor($('stress-plot').getBoundingClientRect().width)), h=231;
    const left=41, dx=(w-left-21)/10, X=i=>left+dx*i, Y=v=>h-37-v*160;
    const pts=row.f1.map((v,i)=>[X(i),Y(v)].join(',')).join(' ');
    const lines=[0,.25,.5,.75,1].map(y=>
      '<path d="M'+left+' '+Y(y)+'H'+X(10)+'" stroke="#dde6f0"/><text x="'+(left-7)+'" y="'+(Y(y)+5)+'" text-anchor="end">'+y+'</text>').join('');
    let svg='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="F1 / % T"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1">'+
      '<stop stop-color="#3877de" stop-opacity=".15"/><stop offset="1" stop-color="#a5c5f2" stop-opacity=".035"/></linearGradient></defs>'+
      '<text x="1" y="17" font-weight="bold">F1</text>'+lines+
      '<polygon points="'+left+','+Y(0)+' '+pts+' '+X(10)+','+Y(0)+'" fill="url(#area)"/>'+
      '<polyline points="'+pts+'" fill="none" stroke="#315fda" stroke-width="2.7" stroke-linejoin="round"/>'+
      '<path stroke="#bb4b2f" stroke-dasharray="4 4" d="M'+X(offset)+' '+Y(0)+'V'+Y(row.f1[offset])+'"/>';
    row.f1.forEach((v,i)=>{
      const on=i===offset;
      svg+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="'+(on?6.5:4.5)+'" fill="'+(on?'#d7502c':'#315fda')+'" stroke="white" stroke-width="1.6"/>'+
        '<text x="'+X(i)+'" y="'+(h-13)+'" text-anchor="middle">'+i+(w<420&&i<10?'':'%')+'</text>'+
        '<rect data-offset="'+i+'" x="'+(X(i)-dx/2)+'" width="'+dx+'" y="18" height="'+(h-18)+'" fill="transparent" style="cursor:pointer"><title>'+i+'% T · F1 '+v.toFixed(4)+'</title></rect>';
    });
    $('stress-plot').innerHTML=svg+'</svg>';
    $('percent').textContent=offset+'% T';
    $('f1').textContent=row.f1[offset].toFixed(4);
    $('mae').textContent=row.mae[offset].toFixed(5);
    $('ratio-row').hidden=jitter;
    $('offset-label').textContent=jitter?t('Jitter radius','扰动半径'):t('Subgroup delay','子群延迟');
    const d=offset*100;
    $('robust-note').textContent=jitter?
      t('Offsets for individual change points are sampled independently from the integers in [−d, d], with d = '+d+' time steps. The reference change points remain fixed.',
        '各实例中每个变点的偏移量均独立采自区间 [−d, d] 上的离散均匀分布，其中 d = '+d+' 个时间步。评价所用的参考变点保持不变。'):
      t(group[0]+' instances retain the reference change points. The remaining '+group[2]+(group[2]==='1'?' instance has':' instances have')+' a common delay of Δ = '+d+' time steps at all four change points.',
        group[0]+' 个实例的变点位置保持不变，其余 '+group[2]+' 个实例的 4 个变点均延后 Δ = '+d+' 个时间步。');
  }
  choices('shift',v=>{jitter=v==='jitter';drawStress();});
  $('offset').addEventListener('input',drawStress);
  $('split').addEventListener('change',drawStress);
  $('stress-plot').addEventListener('click',e=>{
    const p=e.target.closest('[data-offset]');
    if(p){$('offset').value=p.dataset.offset;drawStress();}
  });
  drawStress();
  small.addEventListener('change',drawExample);
  let width=innerWidth;
  window.addEventListener('resize',()=>{
    if(width!==innerWidth){width=innerWidth;drawStress();tracePlot(mocap.cuts[selectedRound-1]);showHistory();pandemicAxis(period);setMenu(false);trackPosition();}
  });

  // Browse the numbered illustrations without losing the current reading position.
  const box=$('lightbox'), gallery=Array.from(document.querySelectorAll('[data-figure]'));
  let cursor=0;
  function zoomImage(on){
    $('viewport').classList.toggle('magnified',on);
    $('zoom').setAttribute('aria-pressed',String(on));
    $('zoom').textContent=on?t('Fit to window','适应窗口'):t('Zoom','放大');
    $('viewport').scrollTo(0,0);
  }
  function present(idx) {
    cursor=(idx+gallery.length)%gallery.length;
    const a=gallery[cursor];
    $('large').src=a.href;
    $('large').alt=$('lightbox-title').textContent=a.querySelector('img').alt;
    $('original').href=a.parentElement.querySelector('.pdf').href;
    $('full').href=a.href;
    $('page-num').textContent=(cursor+1)+' / '+gallery.length;
    zoomImage(false);
  }
  gallery.forEach((a,i)=>a.addEventListener('click',e=>{
    if(!box.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();present(i);box.showModal();
  }));
  box.addEventListener('click',e=>{if(e.target===box)box.close();});
  $('zoom').addEventListener('click',()=>zoomImage(!$('viewport').classList.contains('magnified')));
  $('large').addEventListener('click',e=>{
    const r=e.target.getBoundingClientRect(), u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height;
    $('zoom').click();
    const wrapper=$('viewport');
    if(wrapper.classList.contains('magnified'))wrapper.scrollTo(e.target.offsetWidth*u-wrapper.clientWidth/2,e.target.offsetHeight*v-wrapper.clientHeight/2);
  });
  $('backfig').addEventListener('click',()=>present(cursor-1));
  $('nextfig').addEventListener('click',()=>present(cursor+1));
  box.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();present(cursor+(e.key==='ArrowRight'?1:-1));}
  });
  const group=$('figures');
  for(const btn of document.querySelectorAll('a[href="#figures"]'))btn.addEventListener('click',()=>group.open=true);
  if(location.hash==='#figures')group.open=true;


  // Avoid local-file browser handlers that open BibTeX inline instead of saving it.
  if(window.location.protocol==='file:'){
    const bibLink=document.querySelector('.citation-head [download]');
    bibLink.download='jt3d.bib';
    bibLink.href=URL.createObjectURL(new Blob([$('bib').textContent+'\n'],{type:'application/x-bibtex'}));
  }
  // file:// and older browsers can use selection-based copying when the clipboard API is unavailable.
  let copyTimer;
  $('copy').addEventListener('click',async()=>{
    const b=$('copy').querySelector('span');
    let copied=false;
    try {await navigator.clipboard.writeText($('bib').textContent);copied=true;}
    catch {
      const range=document.createRange();
      range.selectNodeContents($('bib'));
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      try{copied=document.execCommand('copy');}catch{}
      if(copied) selection.removeAllRanges();
    }
    b.textContent=copied?t('Copied','已复制'):t('Text selected · Copy manually','引文已选中，请手动复制');
    $('copy-note').textContent=b.textContent;
    clearTimeout(copyTimer);
    copyTimer=setTimeout(()=>{b.textContent=t('Copy','复制');},2700);
  });
  trackPosition();
})();

