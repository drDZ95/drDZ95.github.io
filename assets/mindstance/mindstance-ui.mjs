/** Mindstance interface v0.1 — UI only. All assessment decisions belong to the existing engines. */
import {createAdaptiveEngine} from './Mindstance_Adaptive_Engine_v0.1.mjs';
import {createOutcomeEngine} from './Mindstance_Outcome_Engine_v0.1.mjs';
import {createReportGenerator} from './Mindstance_Report_Generator_v0.1.mjs';
import {createPositionMapEngine,renderPositionMapsMarkdown} from './Mindstance_Position_Map_Engine_v0.1.mjs';

const el=(tag,attrs={},...children)=>{
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(attrs)){
    if(value==null||value===false)continue;
    if(key==='class')node.className=value;
    else if(key==='text')node.textContent=value;
    else if(key==='on')for(const [event,handler] of Object.entries(value))node.addEventListener(event,handler);
    else if(key==='style')for(const [prop,v] of Object.entries(value))node.style.setProperty(prop,v);
    else if(key==='checked'||key==='disabled'||key==='open')node[key]=Boolean(value);
    else node.setAttribute(key,value===true?'':String(value));
  }
  for(const child of children.flat(Infinity))if(child!==null&&child!==undefined&&child!==false)node.append(child instanceof Node?child:document.createTextNode(String(child)));
  return node;
};
const p=(text,cls='')=>el('p',{class:cls,text});
const span=(text,cls='')=>el('span',{class:cls,text});
const button=(label,onClick,cls='ms-button',attrs={})=>el('button',{type:'button',class:cls,on:{click:onClick},...attrs},label);
const backwardLabel=text=>[el('span',{class:'link-arrow backward','aria-hidden':'true'},'←'),' '+text];
const link=(text,url)=>{
  try{const u=new URL(url);if(u.protocol!=='https:')return span(text);return el('a',{href:u.href,target:'_blank',rel:'noopener noreferrer'},text,el('span',{class:'link-arrow external','aria-hidden':'true'},' ↗'));}
  catch{return span(text);}
};
const details=(title,children,{open=false,print=true,cls=''}={})=>el('details',{class:'ms-details '+cls,open,'data-print-expand':print?'true':'false'},el('summary',{},title),el('div',{class:'ms-details-body'},children));
const numberLabel=n=>String(n).padStart(2,'0');
// Compact report cards stay visible; only longer supporting material is disclosed.
const section=(n,title,...children)=>el('section',{class:'ms-report-section','aria-labelledby':'ms-section-'+n,style:{'--ms-card-order':n}},
  el('p',{id:'ms-section-'+n,class:'eyebrow ms-detail-card-title',role:'heading','aria-level':'3'},numberLabel(n+2)+' / '+title),children);
const status=(value,label)=>span(label??value.replaceAll('_',' '),'ms-status ms-status--'+value);
const displayPct=value=>value===null?'—':value+'%';
const axisLabel={Ontology:'Ontology',Explanatory:'Explanation',Complementary:'Complementary commitments'};
const pretty=s=>s.replaceAll('_',' ');
const stages=[['Orientation',5],['Specification',10],['Verification',5]];

export function mountMindstance(root,{inferenceDatabase,knowledgeBase,geometricMatrix,sampleReport=null}){
  if(!(root instanceof HTMLElement))throw Error('Mindstance mount point missing');
  const adaptive=createAdaptiveEngine(inferenceDatabase);
  const outcome=createOutcomeEngine(inferenceDatabase);
  const generator=createReportGenerator(knowledgeBase);
  const positionEngine=createPositionMapEngine(geometricMatrix,inferenceDatabase);
  let session=null,selected=null,currentReport=null,busy=false,printOpened=[],gridCleanup=()=>{};
  // Use the entire question bank as an invisible CSS-grid sizing layer.
  // The browser calculates the tallest wrapped text at the actual available
  // width/font size. No fixed height, truncation, or viewport assumptions.
  const questionSizer=el('div',{class:'ms-question-sizer','aria-hidden':'true',inert:true},
    inferenceDatabase.questions.map(item=>el('h2',{class:'ms-question-text'},item.question)));
  const setView=(view,content,focus=false)=>{
    const sameQuestionView=root.dataset.view==='question'&&view==='question';
    root.dataset.view=view;
    root.replaceChildren(content);
    if(focus){
      const target=root.querySelector('[data-ms-focus]');
      if(target){
        target.focus({preventScroll:true});
        const rect=root.getBoundingClientRect();
        const top=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))||0;
        // Keep the current viewport position on answer/Back transitions.
        // On small screens the user may have scrolled down to the answers.
        if(!sameQuestionView&&(rect.top<top+12||target.getBoundingClientRect().bottom>window.innerHeight-20))root.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
  };
  function welcome({focus=false}={}){
    gridCleanup();gridCleanup=()=>{};
    session=null;selected=null;currentReport=null;busy=false;
    const actions=[button('Start assessment →',begin,'ms-button ms-primary',{'data-action':'start'})];
    if(sampleReport?.synthetic===true&&sampleReport.status==='completed_report')actions.push(button('View simulated report',()=>showReport(sampleReport),'ms-button ms-quiet',{'data-action':'sample'}));
    setView('welcome',el('section',{class:'ms-welcome','aria-labelledby':'ms-welcome-title'},
      el('h2',{id:'ms-welcome-title',class:'ms-title',tabindex:-1,'data-ms-focus':''},'Explore the philosophy behind your mind.'),
      p('Respond to a short sequence of statements about consciousness. The questions adapt to your answers.','ms-intro'),
      el('div',{class:'ms-welcome-meta'},span('Up to 20 questions'),span('Agree · Disagree · Not sure')),
      el('div',{class:'ms-actions'},actions),
      p('Runs in your browser. Your answers are not sent or stored by Mindstance. An educational tool, not a validated assessment.','ms-fine')
    ),focus);
  }
  function begin(){
    session=adaptive.createSession();selected=null;currentReport=null;busy=false;renderQuestion();
  }
  function restart(){
    if(root.dataset.view==='question'&&session?.exportHistory().length&&!window.confirm('Start again and discard your current answers?'))return;
    welcome({focus:true});
  }
  function showError(error){
    console.error('Mindstance:',error);
    busy=false;
    setView('error',el('section',{class:'ms-welcome'},
      el('h2',{class:'ms-title',tabindex:-1,'data-ms-focus':''},'The assessment could not continue.'),
      p('Please start again. Your answers have not been sent anywhere.','ms-intro'),
      button('Start again',begin,'ms-button ms-primary')),true);
  }
  const progress=(q,history)=>{
    const counts=Object.fromEntries(stages.map(([stage])=>[stage,history.filter(h=>h.stage===stage).length]));
    const track=el('div',{class:'ms-progress','aria-hidden':'true'},stages.map(([stage,max])=>el('div',{class:'ms-progress-group',style:{'--ms-segments':max}},Array.from({length:max},(_,i)=>el('span',{class:'ms-progress-step'+(i<counts[stage]?' is-answered':'')+(stage===q.stage&&i===counts[stage]?' is-current':'')})))));
    return el('div',{class:'ms-progress-wrap'},
      el('div',{class:'ms-progress-meta'},span(numberLabel(stages.findIndex(s=>s[0]===q.stage)+1)+' / '+q.stage,'eyebrow ms-phase'),span('Question '+q.number+' · max. '+q.sessionMaximum,'ms-small')),
      track,el('span',{class:'sr-only'},history.length+' answered; up to '+q.sessionMaximum+' questions. The assessment can finish earlier.'));
  };
  function renderQuestion(){
    let q,history;
    try{q=session.nextQuestion();history=session.exportHistory();}
    catch(error){showError(error);return;}
    if(q.status==='complete'){complete();return;}
    // Each answer is an intentional button activation, not a radio change:
    // tabbing between choices never commits an answer.
    const choices=el('div',{class:'ms-choices',role:'group','aria-label':'Choose one answer to continue'});
    let committed=false;
    function answer(choice,event){
      if(committed||busy||!root.contains(choices)||!q.options.includes(choice)||(event?.detail??0)>1)return;
      committed=true;busy=true;
      for(const control of choices.querySelectorAll('button'))control.disabled=true;
      try{const nextQuestion=session.submitAnswer(choice);selected=null;busy=false;if(nextQuestion.status==='complete')complete();else renderQuestion();}
      catch(error){showError(error);}
    }
    for(const choice of q.options){
      const previous=selected===choice;
      const control=el('button',{type:'button',class:'ms-choice'+(previous?' is-previous':''),'data-answer':choice,
        'aria-label':previous?choice+' (previous answer)':choice,
        on:{click:event=>answer(choice,event)}},
        el('span',{class:'ms-radio-circle','aria-hidden':'true'}),span(choice,'ms-choice-text'));
      choices.append(control);
    }
    const back=button(backwardLabel('Back'),()=>{
      if(busy)return;
      const h=session.exportHistory();
      if(!h.length){welcome({focus:true});return;}
      const last=h.pop();
      try{session=adaptive.createSession(h);selected=last.answer;renderQuestion();}
      catch(error){showError(error);}
    },'ms-button ms-quiet',{'data-action':'back'});
    const ui=el('section',{class:'ms-question','aria-labelledby':'ms-question-text'},
      progress(q,history),
      el('div',{class:'ms-question-frame'},questionSizer,
        el('h2',{class:'ms-question-text',id:'ms-question-text',tabindex:-1,'data-ms-focus':'','data-question-id':q.questionId},q.question)),
      choices,
      selected?p('Previous answer marked. Choose any answer to continue.','ms-fine ms-previous-note'):null,
      el('div',{class:'ms-question-footer'},back,button('Restart',restart,'ms-button ms-quiet ms-restart',{'data-action':'restart-in-progress'}))
    );
    setView('question',ui,true);
  }
  function complete(){
    try{const report=generator.generate(outcome.evaluate(session.exportHistory()));showReport(report);}
    catch(error){showError(error);}
  }

  const reportSources=report=>new Map(report.sections[6].sourceRegistry.map(s=>[s.id,s]));
  const refs=(ids,sourceMap)=>{
    const unique=[...new Set(ids??[])].filter(id=>sourceMap.has(id));
    if(!unique.length)return null;
    return el('p',{class:'ms-refs'},unique.map((id,i)=>[i?' · ':null,link(sourceMap.get(id).title,sourceMap.get(id).url)]));
  };
  function axisBlock(axis,sourceMap){
    const children=[el('h3',{class:'ms-axis-label'},axis.title)];
    const supported=axis.supported;
    if(supported.length){
      for(const c of supported){
        children.push(el('div',{class:'ms-standpoint'},el('div',{class:'ms-standpoint-row'},el('h4',{class:'ms-standpoint-name'},c.name),status('supported','Supported')),p(c.definition,'ms-definition'),
          details('Why this standpoint?',[
            p(c.scopeNote,'ms-small'),
            p(c.reasons.join(' '),'ms-small'),
            ...c.supportingArguments.map(arg=>el('div',{class:'ms-reading-item'},el('strong',{},arg.title),p(arg.text,'ms-small'),refs(arg.source_ids,sourceMap))),
            refs(c.sourceIds.slice(0,2),sourceMap)
          ],{print:false,cls:'ms-compact-details'})
        ));
      }
      if(axis.opposedSupportedPairs.length)children.push(p('These attributions have unresolved contrasts; they are not an established hybrid.','ms-notice'));
    }else{
      const label=axis.status==='undetermined'?'Undetermined':axis.status==='tentative'?'No specific position established':axis.headline;
      children.push(el('h4',{class:'ms-standpoint-name ms-unassigned'},label));
      children.push(p(axis.explanation,'ms-small'));
      if(axis.familyOrientations.length)children.push(el('ul',{class:'ms-plain-list'},axis.familyOrientations.map(f=>el('li',{},f.name,span(' · '+pretty(f.status),'ms-small')))));
    }
    if(axis.tentative.length){
      const possible=el('ul',{class:'ms-plain-list ms-tentative-list'},axis.tentative.map(c=>el('li',{},el('div',{class:'ms-standpoint-row'},el('strong',{},c.name),status(c.status,c.statusLabel)),p(c.definition,'ms-small'))));
      const other=axis.totalTentative-axis.tentative.length;
      if(other>0)possible.append(el('li',{class:'ms-small'},other+' further candidate(s) in the complete affinities.'));
      children.push(supported.length?details('Additional positions to explore ('+axis.totalTentative+')',possible,{print:false,cls:'ms-compact-details'}):el('div',{class:'ms-tentative'},p('To explore · not assigned','ms-small'),possible));
    }
    if(axis.determinacy?.label)children.push(p(axis.determinacy.label,'ms-determinacy'));
    return el('div',{class:'ms-axis'+(axis.key==='ontology'?' ms-axis-primary':'')},children);
  }
  function compactStandpoints(profile,sourceMap){
    const candidateName=c=>{
      const source=c.sourceIds?.map(id=>sourceMap.get(id)).find(r=>r?.url?.startsWith('https://plato.stanford.edu/entries/'));
      return el('span',{class:'ms-compact-name'},source?link(c.name,source.url):c.name);
    };
    return el('div',{class:'ms-compact-standpoints'},profile.axes.map(axis=>{
      const rows=axis.supported.map(c=>el('li',{class:'ms-compact-standpoint'},candidateName(c),status('supported','Supported')));
      const tentative=axis.tentative.map(c=>el('li',{class:'ms-compact-standpoint'},candidateName(c),status(c.status,c.statusLabel)));
      return el('div',{class:'ms-compact-axis'},el('h4',{class:'ms-axis-label'},axisLabel[axis.axis]),
        rows.length?el('ul',{class:'ms-plain-list'},rows):p(axis.status==='undetermined'?'Undetermined':'No specific position established','ms-small'),
        tentative.length?el('ul',{class:'ms-plain-list ms-compact-tentative'},tentative):null,
        axis.totalTentative>tentative.length?p((axis.totalTentative-tentative.length)+' further candidates in all affinities.','ms-fine'):null,
        axis.opposedSupportedPairs.length?p('Unresolved contrasts between supported positions.','ms-fine'):null);
    }));
  }
  function metric(value,kind){
    return el('div',{class:'ms-metric'},el('span',{class:'ms-metric-track','aria-hidden':'true'},el('span',{class:'ms-metric-fill ms-'+kind,style:{'--ms-fill':(value===null?0:value)+'%'}})),span(displayPct(value),'ms-metric-value'));
  }
  function affinityRows(entries){
    if(!entries.length)return null;
    return el('div',{class:'ms-affinity-table',role:'table','aria-label':'Philosophical affinities'},
      el('div',{class:'ms-affinity-head',role:'row'},el('span',{role:'columnheader'},'Standpoint'),el('span',{role:'columnheader'},'Affinity'),el('span',{role:'columnheader'},'Coverage')),
      entries.map(r=>el('div',{class:'ms-affinity-row',role:'row'},
        el('div',{class:'ms-affinity-name',role:'cell'},span(r.name,'ms-affinity-title'),status(r.status,r.statusLabel)),
        el('div',{class:'ms-affinity-cell',role:'cell','aria-label':'Affinity '+displayPct(r.affinityPercent)},metric(r.affinityPercent,'affinity')),
        el('div',{class:'ms-affinity-cell',role:'cell','aria-label':'Coverage '+displayPct(r.coveragePercent)},metric(r.coveragePercent,'coverage')))));
  }
  function groupedAffinities(rows){
    const groups=['Ontology','Explanatory','Complementary'].map(axis=>{
      const values=rows.filter(r=>r.axis===axis);if(!values.length)return null;
      return el('div',{class:'ms-affinity-group'},el('h3',{class:'ms-axis-label'},axisLabel[axis]),affinityRows(values));
    });
    return el('div',{class:'ms-affinity-groups'},groups);
  }
  function beliefRow(b){
    return el('li',{class:'ms-belief'},span(b.answer,'ms-answer ms-answer--'+b.answer.toLowerCase().replaceAll(' ','-')),span(b.question,'ms-belief-text'));
  }
  function contextList(items){
    if(!items?.length)return p('No linked recorded response.','ms-small');
    return el('ul',{class:'ms-plain-list ms-context-list'},items.map(x=>el('li',{},span(x.answer,'ms-answer ms-answer--'+x.answer.toLowerCase().replaceAll(' ','-')),span(x.question))));
  }
  function philosopher(item,sourceMap){
    return el('li',{class:'ms-reading-item'},el('h4',{class:'ms-item-title'},item.name),
      item.associations.map(a=>el('div',{},p(a.connection,'ms-body'),p(a.standpointName+' · '+pretty(a.role)+(a.alignment==='explore_only'?' · for exploration':''),'ms-small'))),
      refs(item.sourceIds??item.associations.flatMap(a=>a.sourceIds??[]),sourceMap));
  }
  function experiment(item,sourceMap){
    return el('li',{class:'ms-reading-item'},el('h4',{class:'ms-item-title'},item.title),
      p(item.scenario,'ms-body'),p(item.question,'ms-reflection'),
      refs(item.source_ids,sourceMap),
      item.selectedFor?p(item.selectedFor.name+(item.selectedFor.mode==='explore_only'?' · for exploration':''),'ms-small'):null);
  }
  function challengeItem(item,sourceMap){
    return el('li',{class:'ms-challenge-item'},
      el('h4',{class:'ms-item-title'},item.title),
      p(item.text,'ms-body'),refs(item.sourceIds,sourceMap),
      item.target?p((item.target.mode==='supported'?'Challenge to ':'Explore: ')+item.target.name,'ms-small'):null,
      item.context.length?details('Related to your answers',contextList(item.context),{print:true,cls:'ms-compact-details'}):null
    );
  }
  // Each item belongs to exactly one list. Preview items retain their sources.
  function previewList(items,limit,noun,render,emptyMessage){
    if(!items.length)return p(emptyMessage,'ms-small');
    const list=entries=>el('ul',{class:'ms-plain-list ms-compact-reading'},entries.map(render));
    const rest=items.slice(limit);
    return [list(items.slice(0,limit)),rest.length?details('Show '+rest.length+' more '+(rest.length===1?noun.replace(/s$/,''):noun),list(rest),{print:true}):null];
  }
  function openIssue(item){
    return el('div',{class:'ms-reading-item'},el('strong',{},item.label),p(item.message,'ms-small'),contextList(item.items??[]));
  }
  function contrastRow(x,sourceMap){
    return el('div',{class:'ms-reading-item'},
      el('strong',{},x.standpoint.name+' / '+x.alternative.name),
      p(pretty(x.status),'ms-small'),p(x.relationshipNote,'ms-body'),p(x.alternativeDefinition,'ms-small'),
      x.items.some(q=>q.question)?contextList(x.items.filter(q=>q.question)):null,
      x.items.some(q=>q.answer==='Not asked')?p(x.items.filter(q=>q.answer==='Not asked').length+' further diagnostic question(s) not asked.','ms-small'):null,refs(x.sourceIds,sourceMap));
  }
  const downloadReport=()=>{
    if(!currentReport)return;
    const data=generator.renderMarkdown(currentReport).replace('## 02 / YOUR PHILOSOPHICAL AFFINITIES',()=>renderPositionMapsMarkdown(currentReport.positionMaps)+'## 02 / YOUR PHILOSOPHICAL AFFINITIES');
    const url=URL.createObjectURL(new Blob([data],{type:'text/markdown;charset=utf-8'}));
    const a=el('a',{href:url,download:currentReport.synthetic?'mindstance-simulated-report.md':'mindstance-report.md'});
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  const svgNS='http://www.w3.org/2000/svg';
  function svgEl(tag,attributes={},text=null){
    const node=document.createElementNS(svgNS,tag);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,String(value));
    if(text!==null)node.textContent=text;
    return node;
  }
  function positionGraphic(map,x,y){
    const point=map.coordinates;
    const description=point
      ? 'X '+point.x+' ('+x.negative+' to '+x.positive+'); Y '+point.y+' ('+y.negative+' to '+y.positive+'). Provisional circular uncertainty region, not a statistical confidence interval.'
      : 'No position plotted: directional evidence is insufficient.';
    const graph=svgEl('svg',{viewBox:'0 0 440 330',role:'img','aria-label':description,class:'ms-map-svg'});
    const label=(tx,ty,content,options={})=>svgEl('text',{x:tx,y:ty,'text-anchor':'middle','font-size':12,'font-weight':600,fill:'var(--ink)',...options},content);
    const vertical={top:['FUNDAMENTAL','Consciousness is a basic feature of reality'],bottom:['DERIVATIVE','Consciousness arises from a more basic reality']};
    graph.append(
      label(220,18,vertical.top[0],{'font-size':13,'font-weight':700}),
      label(220,34,vertical.top[1],{'font-size':10,'font-weight':400,fill:'var(--muted)'}),
      svgEl('line',{x1:98,y1:163,x2:342,y2:163,stroke:'var(--muted)','stroke-width':1.2}),
      svgEl('line',{x1:220,y1:48,x2:220,y2:278,stroke:'var(--muted)','stroke-width':1.2}),
      svgEl('path',{d:'M98 163 l7 -4 v8 Z M342 163 l-7 -4 v8 Z M220 48 l-4 7 h8 Z M220 278 l-4 -7 h8 Z',fill:'var(--muted)'}),
      label(87,157,'MONISM',{'text-anchor':'end','font-size':11,'font-weight':700}),
      label(87,174,'One kind',{'text-anchor':'end','font-size':10,'font-weight':400,fill:'var(--muted)'}),
      label(353,151,'DUALISM /',{'text-anchor':'start','font-size':11,'font-weight':700}),
      label(353,164,'PLURALISM',{'text-anchor':'start','font-size':11,'font-weight':700}),
      label(353,181,'Multiple kinds',{'text-anchor':'start','font-size':10,'font-weight':400,fill:'var(--muted)'}),
      label(220,304,vertical.bottom[0],{'font-size':13,'font-weight':700}),
      label(220,321,vertical.bottom[1],{'font-size':10,'font-weight':400,fill:'var(--muted)'})
    );
    if(point){
      const gradientId='ms-position-halo-'+map.id;
      const defs=svgEl('defs'),gradient=svgEl('radialGradient',{id:gradientId});
      for(const [offset,opacity] of [['0%',0.38],['45%',0.25],['75%',0.1],['100%',0]])gradient.append(svgEl('stop',{offset,'stop-color':'var(--accent)','stop-opacity':opacity}));
      defs.append(gradient);graph.append(defs);
      const cx=220+point.x*.82,cy=163-point.y*.82;
      graph.append(svgEl('circle',{cx,cy,r:map.haloRadius,fill:'url(#'+gradientId+')',class:'ms-map-halo'}),svgEl('circle',{cx,cy,r:4.7,fill:'var(--accent)',class:'ms-map-point'}));
      graph.append(label(cx+(point.x>50?-9:9),cy-9,'You',{'text-anchor':point.x>50?'end':'start','font-size':11}));
    }
    return graph;
  }
  function positionMapsBlock(projection){
    const map=projection.maps[0],x=projection.axes[map.x],y=projection.axes[map.y];
    return el('div',{class:'ms-position-maps','aria-label':'Ontological position map'},
      el('div',{class:'ms-map-card','data-position-map':map.id,'data-map-status':map.status},
        positionGraphic(map,x,y),
        el('div',{class:'ms-map-legend','aria-label':'Map legend'},
          el('span',{class:'ms-map-key'},span('','ms-legend-point'),span('Your position')),
          el('span',{class:'ms-map-key'},span('','ms-legend-halo'),span('Interpretative uncertainty'))),
        map.coordinates?null:p('Insufficient directional evidence · no position plotted.','ms-notice')
      ));
  }
  function positionMapEvidence(projection){
    const map=projection.maps[0],x=projection.axes[map.x],y=projection.axes[map.y];
    const number=a=>a.coordinate===null?'—':(a.coordinate>0?'+':'')+a.coordinate;
    const line=(letter,a)=>el('li',{},el('strong',{},letter+' · '+a.title),p(a.negative+' ↔ '+a.positive,'ms-small'),p('Directional score: '+number(a)+' · Coverage: '+a.coveragePercent+'%','ms-small'));
    return details('Ontological position map · evidence',el('ul',{class:'ms-plain-list ms-map-evidence'},line('X',x),line('Y',y),
      el('li',{},p('Coordinates range from −100 to +100. The map uses a separate, provisional directional matrix. The circular halo represents limited or opposing evidence, not a statistical confidence interval. It does not determine your philosophical classification.','ms-small'))),{print:true,cls:'ms-map-details'});
  }
  // The summary is only a presentation layer. Don't create a new primary
  // attribution: use the existing supported candidate ordering, and refrain
  // from forcing a single lead when substantive rank metrics tie or conflict.
  function headlineForAxis(axis,auditById){
    const supported=axis.supported;
    if(!supported.length)return {title:axis.status==='undetermined'?'Undetermined':'No specific position established',status:'unassigned',note:null};
    if(supported.length===1)return {title:supported[0].name,card:supported[0],status:'supported',note:null};
    if(axis.opposedSupportedPairs.length||axis.status==='multiple_supported_with_conflicting_contrasts')return {title:'No unambiguous leading position',status:'unresolved',note:'See the detailed results for conflicting commitments.'};
    const first=supported[0],second=supported[1];
    const a=auditById.get(first.id)??first,b=auditById.get(second.id)??second;
    if(a.affinity===b.affinity&&a.coverage===b.coverage&&a.positiveItems===b.positiveItems)
      return {title:'No unique leading position',status:'tied',note:'See equally ranked positions in the detailed results.'};
    return {title:first.name,card:first,status:'leading',note:'Leading supported position'};
  }
  function reportSummaryBlock(report){
    const profile=report.sections[0],auditById=new Map(report.audit.outcomeStandpoints.map(r=>[r.id,r])),sources=reportSources(report);
    const leads=[['ontology','01 / ONTOLOGICAL STANDPOINT'],['explanatory','02 / EXPLANATORY STANDPOINT']].map(([key,label])=>{
      const axis=profile.axes.find(a=>a.key===key),lead=headlineForAxis(axis,auditById);
      const sep=lead.card?.sourceIds.map(id=>sources.get(id)).find(r=>r?.url?.startsWith('https://plato.stanford.edu/entries/'));
      return el('div',{class:'ms-summary-lead','data-summary-axis':key,'data-summary-status':lead.status},
        el('p',{class:'eyebrow ms-summary-rubric',role:'heading','aria-level':'3'},label),
        el('p',{class:'ms-summary-position'+(['supported','leading'].includes(lead.status)?'':' ms-summary-unassigned')},lead.title),
        lead.note?p(lead.note,'ms-small ms-summary-note'):null,
        lead.card?p(lead.card.definition,'ms-summary-definition'):null,
        sep?el('p',{class:'ms-summary-reference'},link('SEP — '+sep.title,sep.url)):null);
    });
    return el('div',{class:'ms-profile-summary','aria-label':'Main philosophical results'},
      el('div',{class:'ms-summary-leads'},leads),positionMapsBlock(report.positionMaps));
  }
  // Independent vertical stacks on desktop: opening a card never changes
  // the vertical offsets of cards in the other column. At the mobile breakpoint
  // move the same nodes into numbered reading order; open disclosures survive.
  function independentDetailGrid(cards){
    const grid=el('div',{class:'ms-detail-grid','aria-label':'Detailed results'});
    const left=el('div',{class:'ms-detail-column','data-detail-column':'left'});
    const right=el('div',{class:'ms-detail-column','data-detail-column':'right'});
    const media=typeof window.matchMedia==='function'?window.matchMedia('(max-width: 670px)'):null;
    const arrange=()=>{
      if(media?.matches)grid.replaceChildren(...cards);
      else{
        left.replaceChildren(...cards.filter((_,i)=>i%2===0));
        right.replaceChildren(...cards.filter((_,i)=>i%2===1));
        grid.replaceChildren(left,right);
      }
    };
    arrange();
    if(media?.addEventListener){media.addEventListener('change',arrange);gridCleanup=()=>media.removeEventListener('change',arrange);}
    else if(media?.addListener){media.addListener(arrange);gridCleanup=()=>media.removeListener(arrange);}
    return grid;
  }
  function showReport(report){
    if(report.status!=='completed_report')throw Error('Only completed reports may be displayed');
    gridCleanup();gridCleanup=()=>{};
    report=positionEngine.enrichReport(report);
    currentReport=report;busy=false;
    const [profile,aff,beliefs,people,experiments,challenge,reading]=report.sections;
    const sm=reportSources(report),a=report.assessmentSummary;
    const top=el('div',{class:'ms-report-top'},
      report.synthetic?el('p',{class:'ms-sample-notice',role:'status'},'Simulated profile · not your result'):null,
      el('h2',{class:'ms-title',tabindex:-1,'data-ms-focus':''},'Your philosophical profile')
    );
    const assessment=el('div',{class:'ms-assessment-summary'},
      el('div',{},span(a.questions,'ms-stat-number'),span('Questions','ms-small')),
      el('div',{},span(a.notSure,'ms-stat-number'),span('Not sure','ms-small')),
      el('div',{},span(a.openIssueCount,'ms-stat-number'),span('Flagged issues','ms-small')),
      el('div',{class:'ms-stat-consistency'},span(a.consistencyLabel,'ms-stat-word'),span('Consistency','ms-small'))
    );
    const summary=section(1,'Detailed standpoints',
      compactStandpoints(profile,sm),
      details('Definitions and attribution evidence',[p(profile.summary,'ms-small'),el('div',{class:'ms-axis-grid'},profile.axes.map(x=>axisBlock(x,sm))),p(profile.notice,'ms-fine')],{print:true}),
      positionMapEvidence(report.positionMaps));
    const selectedAffinities=aff.summary.slice(0,4);
    const selectedIds=new Set(selectedAffinities.map(x=>x.id));
    const remainingAffinities=aff.byAxis.flatMap(g=>g.entries).filter(x=>!selectedIds.has(x.id));
    const affinity=section(2,'Philosophical affinities & assessment',
      selectedAffinities.length?affinityRows(selectedAffinities):p(aff.absenceNotice,'ms-small'),
      aff.highlightedDiagnosticConflict&&selectedAffinities.some(x=>x.id===aff.highlightedDiagnosticConflict.id)?p(aff.highlightedDiagnosticConflict.name+' has high affinity but is challenged by a defining commitment.','ms-notice'):null,
      details('Show '+remainingAffinities.length+' more standpoints',[
        aff.generalOrientations.length?el('div',{class:'ms-general-orientation'},span('General orientation','ms-small'),el('div',{},aff.generalOrientations.map(f=>el('div',{class:'ms-orientation-row'},span(f.name),span(pretty(f.status),'ms-small'))))):null,
        groupedAffinities(remainingAffinities),
        p(aff.interpretation,'ms-fine')],{print:false}),
      p('Scores are not probabilities.','ms-fine'),
      el('div',{class:'ms-assessment-inline'},el('h4',{class:'ms-axis-label'},'Assessment details'),assessment,
        details('How to interpret the assessment',p(a.consistencyExplanation,'ms-fine'),{print:true})));
    const core=section(3,'Core beliefs',
      beliefs.beliefs.length?el('ul',{class:'ms-plain-list ms-beliefs'},beliefs.beliefs.slice(0,3).map(beliefRow)):p(beliefs.absenceNotice,'ms-small'),
      beliefs.beliefs.length>3?details('Remaining '+(beliefs.beliefs.length-3)+' core beliefs',el('ul',{class:'ms-plain-list ms-beliefs'},beliefs.beliefs.slice(3).map(beliefRow)),{print:true}):null);
    const peopleSection=section(4,'Philosophers to explore',
      previewList(people.items,3,'philosophers',x=>philosopher(x,sm),people.absenceNotice));
    const expSection=section(5,'Thought experiments',
      previewList(experiments.items,2,'experiments',x=>experiment(x,sm),'No tailored experiment was selected.'));
    const challengeSection=section(6,'Challenge your position',
      previewList(challenge.items,2,'challenges',x=>challengeItem(x,sm),'No tailored challenge was selected.'),
      challenge.contrasts.length?details('Nearby alternatives ('+challenge.contrasts.length+')',challenge.contrasts.map(x=>contrastRow(x,sm)),{print:true}):null,
      challenge.openIssues.length?details('Open issues ('+challenge.openIssues.length+')',challenge.openIssues.map(openIssue),{print:true}):p('No specific issue was flagged by the available checks.','ms-small'));
    const readingRows=entries=>el('ul',{class:'ms-plain-list ms-source-list'},entries.map(r=>el('li',{},link(r.title,r.url),r.authors?span(' · '+r.authors+(r.year?' ('+r.year+')':''),'ms-small'):null)));
    const listedRefIds=new Set([...reading.readingList,...reading.taxonomyAcknowledgements].map(r=>r.id));
    const additionalRefs=reading.sourceRegistry.filter(r=>!listedRefIds.has(r.id));
    const remainingReading=reading.readingList.slice(3);
    const readingSection=section(7,'Further reading',
      readingRows(reading.readingList.slice(0,3)),
      remainingReading.length?details('Show '+remainingReading.length+' more selected references',readingRows(remainingReading),{print:true}):null,
      additionalRefs.length?details('Additional reference index',readingRows(additionalRefs),{print:false}):null,
      reading.taxonomyAcknowledgements.length?el('div',{class:'ms-taxonomy-note'},p('Taxonomy acknowledgements','ms-small'),readingRows(reading.taxonomyAcknowledgements)):null);
    const reportFooter=el('div',{class:'ms-report-footer'},p(report.methodology.disclaimer,'ms-fine'),
      el('div',{class:'ms-actions ms-report-actions'},
        button(backwardLabel('Start again'),()=>welcome({focus:true}),'ms-button ms-quiet',{'data-action':'restart'}),
        button('Download report',downloadReport,'ms-button',{'data-action':'download'}),
        button('Print / save PDF',()=>window.print(),'ms-button ms-primary',{'data-action':'print'})));
    setView('report',el('div',{class:'ms-result'},top,reportSummaryBlock(report),independentDetailGrid([summary,affinity,core,peopleSection,expSection,challengeSection,readingSection]),reportFooter),true);
  }
  // Print educational details even when collapsed in the interactive view.
  const beforePrint=()=>{
    if(root.dataset.view!=='report')return;
    printOpened=[...root.querySelectorAll('details[data-print-expand="true"]:not([open])')];
    for(const d of printOpened)d.open=true;
  };
  const afterPrint=()=>{for(const d of printOpened)d.open=false;printOpened=[];};
  window.addEventListener('beforeprint',beforePrint);window.addEventListener('afterprint',afterPrint);
  welcome();
  return {destroy(){gridCleanup();window.removeEventListener('beforeprint',beforePrint);window.removeEventListener('afterprint',afterPrint);root.replaceChildren();}};
}
