/** Mindstance position projection v0.1.
 * A separate, unvalidated heuristic; does not change adaptive routing or philosophical attribution.
 * All code and data are local. No dependencies or network operations.
 */
const ANSWERS=['Agree','Disagree','Not sure'];
const DEFAULTS=Object.freeze({minAxisCoverage:0.15,minDirectionalGroups:1,minRadius:9,maxRadius:43,directTensionFloor:0.5});
const clamp=x=>Math.max(0,Math.min(1,x));
const ratio=(a,b)=>b>0?a/b:null;
const pct=x=>x===null?null:Math.round(x*100);
const round=x=>x===null?null:Math.round(x*1000)/1000;
const check=(ok,message)=>{if(!ok)throw Error('Position Map Engine: '+message)};
const clone=x=>JSON.parse(JSON.stringify(x));
const sum=xs=>xs.reduce((a,b)=>a+b,0);

export function createPositionMapEngine(matrix,inferenceDatabase,overrides={}){
  const db=clone(matrix),config={...DEFAULTS,...overrides};
  for(const k of Object.keys(overrides))check(Object.hasOwn(DEFAULTS,k),'Unknown option '+k);
  check(db.version==='0.1'&&db.inferenceDatabaseVersion===inferenceDatabase.version,'Incompatible versions');
  check(config.minAxisCoverage>0&&config.minAxisCoverage<=1&&Number.isInteger(config.minDirectionalGroups)&&config.minDirectionalGroups>=1,'Invalid axis eligibility settings');
  check(Number.isFinite(config.minRadius)&&Number.isFinite(config.maxRadius)&&config.minRadius>0&&config.maxRadius>=config.minRadius,'Invalid halo range');
  check(Number.isFinite(config.directTensionFloor)&&config.directTensionFloor>=0&&config.directTensionFloor<=1,'Invalid tension floor');
  const axisIds=Object.keys(db.axes);
  check(axisIds.length===2&&db.axisCount===2&&db.maps.length===1&&db.maps[0].id==='ontology'&&db.maps[0].x==='ontology_structure'&&db.maps[0].y==='consciousness_status','Expected one ontological map and its two axes');
  check(new Set(db.maps.map(m=>m.id)).size===db.maps.length&&db.maps.every(m=>axisIds.includes(m.x)&&axisIds.includes(m.y)&&m.x!==m.y),'Invalid map axes');
  const inference=new Map(inferenceDatabase.questions.map(q=>[q.id,q]));
  const questions=new Map(db.questions.map(q=>[q.questionId,q]));
  check(questions.size===db.questions.length&&questions.size===db.questionCount&&questions.size===inference.size,'Incomplete or duplicate matrix questions');
  const potential=new Map(axisIds.map(a=>[a,new Map()]));
  for(const q of db.questions){
    check(inference.get(q.questionId)?.question===q.question&&inference.get(q.questionId)?.phase===q.phase,'Question mismatch '+q.questionId);
    check(Object.keys(q.directions).length===axisIds.length,'Missing axis '+q.questionId);
    for(const a of axisIds){
      const r=q.directions[a];
      check(r&&ANSWERS.every(n=>Number.isInteger(r[n])&&Math.abs(r[n])<=2)&&r['Not sure']===0,'Invalid directional weight '+q.questionId+'/'+a);
      check(typeof r.rationale==='string'&&r.rationale.length>0,'Missing rationale');
      const possible=Math.max(Math.abs(r.Agree),Math.abs(r.Disagree));
      check(possible?typeof r.group==='string'&&r.group.length>0:r.group===null,'Invalid evidence group');
      if(possible){
        const g=potential.get(a);
        g.set(r.group,Math.max(g.get(r.group)||0,possible));
      }
    }
  }
  check(axisIds.every(a=>potential.get(a).size>0),'An axis has no directional criteria');
  function evaluate(responses,{consistencyChecks=[]}={}){
    check(Array.isArray(responses)&&responses.length<=inferenceDatabase.limits.session_max,'Invalid response history');
    check(Array.isArray(consistencyChecks),'Invalid consistency checks');
    const history=new Map();
    for(const r of responses){
      check(r&&questions.has(r.questionId)&&ANSWERS.includes(r.answer)&&!history.has(r.questionId),'Unknown, duplicate or invalid response');
      if(r.question!==undefined)check(r.question===questions.get(r.questionId).question,'Question text mismatch');
      history.set(r.questionId,r.answer);
    }
    function axis(a){
      const groups=new Map([...potential.get(a)].map(([id,availableWeight])=>[id,{id,availableWeight,support:0,opposition:0,coveredWeight:0,questionIds:[],uncertainQuestionIds:[],nonDirectionalQuestionIds:[]}]));
      const trace=[];
      for(const q of db.questions){
        const r=q.directions[a];
        if(!r.group)continue;
        const answer=history.get(q.questionId)??'Not asked',g=groups.get(r.group);
        const score=answer==='Not asked'?0:r[answer];
        if(score){
          g.support=Math.max(g.support,score,0);
          g.opposition=Math.max(g.opposition,-score,0);
          g.coveredWeight=Math.max(g.coveredWeight,Math.abs(score));
          g.questionIds.push(q.questionId);
        }else if(answer==='Not sure')g.uncertainQuestionIds.push(q.questionId);
        else if(answer!=='Not asked')g.nonDirectionalQuestionIds.push(q.questionId);
        trace.push({questionId:q.questionId,answer,group:r.group,score,rationale:r.rationale,counted:false});
      }
      // Count the strongest item per group and per direction once, resolving ties by matrix order.
      const best=new Map();
      for(const t of trace){
        if(!t.score)continue;const key=t.group+':'+Math.sign(t.score),old=best.get(key);
        if(!old||Math.abs(t.score)>Math.abs(old.score))best.set(key,t);
      }
      for(const t of best.values())t.counted=true;
      const entries=[...groups.values()];
      const P=sum(entries.map(g=>g.support)),N=sum(entries.map(g=>g.opposition));
      const availableWeight=sum(entries.map(g=>g.availableWeight)),coveredWeight=sum(entries.map(g=>g.coveredWeight));
      const coverage=ratio(coveredWeight,availableWeight),directionalGroups=entries.filter(g=>g.coveredWeight>0).length;
      const balance=ratio(P-N,P+N),oppositionIndex=ratio(2*Math.min(P,N),P+N);
      // An opposing indication is NOT necessarily a logical inconsistency. Only relevant,
      // unresolved literal checks with actual opposite mapped answers raise the floor.
      const scoreById=new Map(trace.filter(t=>t.score!==0).map(t=>[t.questionId,t.score]));
      const relevantChecks=consistencyChecks.filter(c=>{
        if(c?.status!=='unresolved_direct_tension'||!Array.isArray(c.questionIds))return false;
        const values=c.questionIds.map(id=>scoreById.get(id)??0);
        return values.some(v=>v>0)&&values.some(v=>v<0);
      }).map(c=>c.id);
      const tensionPenalty=Math.max(oppositionIndex??0,relevantChecks.length?config.directTensionFloor:0);
      const uncertainty=clamp(1-coverage*(1-tensionPenalty));
      const eligible=balance!==null&&directionalGroups>=config.minDirectionalGroups&&coverage>=config.minAxisCoverage;
      return {id:a,...db.axes[a],status:eligible?'estimated':balance===null?'no_directional_evidence':'insufficient_coverage',
        coordinate:eligible?Math.round(100*balance):null,balance:round(balance),coverage:round(coverage),coveragePercent:pct(coverage),
        support:P,opposition:N,availableWeight,coveredWeight,directionalGroups,totalGroups:groups.size,
        oppositionIndex:round(oppositionIndex),uncertainty:round(uncertainty),unresolvedRelevantChecks:relevantChecks,
        groups:entries,trace};
    }
    const axes=Object.fromEntries(axisIds.map(a=>[a,axis(a)]));
    const maps=db.maps.map(m=>{
      const x=axes[m.x],y=axes[m.y],eligible=x.status==='estimated'&&y.status==='estimated';
      // Single circular halo, conservative with respect to the less resolved axis.
      const uncertainty=Math.max(x.uncertainty,y.uncertainty);
      const radius=eligible?Math.round(config.minRadius+(config.maxRadius-config.minRadius)*uncertainty):null;
      return {...m,status:eligible?'estimated':'insufficient_evidence',coordinates:eligible?{x:x.coordinate,y:y.coordinate}:null,
        uncertainty:eligible?round(uncertainty):null,haloRadius:radius,
        message:eligible?'Provisional directional estimate, not a probability or a confidence interval.':'Insufficient directional evidence on one or both axes; no position plotted.'};
    });
    return {project:'Mindstance',version:db.version,status:'provisional_projection',maps,axes,methodology:{config,
      balance:'100 × (P − N)/(P + N) using the strongest evidence per group and direction. If P + N = 0, no coordinate.',
      coverage:'Sum of strongest observed absolute weights per group / sum of potential maximum absolute weights per group. Zero-scored or uncertain answers do not cover a directional criterion.',
      uncertainty:'Axis U = 1 − coverage × (1 − max(oppositionIndex, applicable direct-tension floor)); oppositionIndex = 2 min(P,N)/(P+N). Opposing directions increase ambiguity, not necessarily logical inconsistency. Map U = max(Ux,Uy).',
      radius:'Fixed circular visual radius interpolated between minRadius and maxRadius using map U. Not a statistical confidence interval, error bound or validated score.',
      safeguards:'No point if either axis lacks qualifying directional evidence. Opposing nonzero evidence can yield a central point with large uncertainty. Weights, groupings and thresholds are provisional; classification and adaptive routing are unchanged.'}};
  }
  function enrichReport(report){
    check(report?.status==='completed_report'&&Array.isArray(report.audit?.responses),'Completed report with answer audit required');
    return {...report,positionMaps:evaluate(report.audit.responses,{consistencyChecks:report.audit.consistencyChecks??[]})};
  }
  return {evaluate,enrichReport};
}
export function renderPositionMapsMarkdown(projection){
  if(!projection)return '';
  const lines=['### Ontological position map','',projection.methodology.safeguards,'',
    '| Map | X | X coverage | Y | Y coverage |','|---|---:|---:|---:|---:|'];
  for(const m of projection.maps){
    const x=projection.axes[m.x],y=projection.axes[m.y];
    const format=a=>a.coordinate===null?'Unassessed':String(a.coordinate>=0?'+'+a.coordinate:a.coordinate);
    lines.push('| '+m.title+' | '+format(x)+' | '+x.coveragePercent+'% | '+format(y)+' | '+y.coveragePercent+'% |');
  }
  lines.push('','- Coordinates range from −100 (negative endpoint) to +100 (positive endpoint); they are not probabilities.');
  for(const m of projection.maps){
    const x=projection.axes[m.x],y=projection.axes[m.y];
    lines.push('- '+m.title+': X = '+x.negative+' ↔ '+x.positive+'; Y = '+y.negative+' ↔ '+y.positive+'. '+m.message);
  }
  lines.push('- Halo: indicative, unvalidated interpretation of sparse or opposing directional evidence, not a statistical confidence interval.','','');
  return lines.join('\n');
}
export {DEFAULTS as POSITION_MAP_DEFAULTS};
