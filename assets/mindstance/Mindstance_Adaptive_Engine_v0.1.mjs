/** Mindstance v0.1 — adaptive routing and provisional evidence engine.
 *  Browser/Node ES module; no dependencies, telemetry, or network operations.
 *  Weights and routing thresholds are explicit, unvalidated design heuristics.
 */
const STAGES = ['Orientation','Specification','Verification'];
const ANSWERS = Object.freeze({'Agree':1,'Disagree':-1,'Not sure':0});
const AXES = ['Ontology','Explanatory','Complementary'];
const DEFAULTS = Object.freeze({
  minSpecification:{Ontology:3,Explanatory:4,Complementary:1},
  maxReactivated:2, maxComplementary:2, minVerificationUtility:0.36, minSpecificationUtility:0.24,
  // Intended for transparent tuning, not calibrated probability estimates.
  routeFloor:0.28, duplicateFactor:0.12, uncertainRepeatFactor:0.62,
  oppositionWeight:0.5, anchorWeight:0.3, quotaBonus:0.16
});
const FOCUS = Object.freeze({1:['O01','O02'],2:['O03'],3:['O04','O05'],4:['O06','O07','O08'],5:['O09','O10'],6:['O11','O12','O13'],7:['O14'],8:['E01'],9:['E02','E03'],10:['E04'],11:['E05'],12:['E06'],13:['E07'],14:['E08'],15:['C01','C02','C03'],16:['C04','C05'],17:['C06','C07']});
const FAMILY_MAP = Object.freeze({O01:[0],O02:[0],O03:[0],O04:[1],O05:[1],O06:[2],O07:[2],O08:[0,1,2,4],O09:[3],O10:[3],O11:[4],O12:[2,4],O13:[],O14:[5]});
// Each outer element is a required criterion; inner alternatives mean OR.
// These are routing anchors only, not sufficient philosophical definitions.
const ANCHORS = Object.freeze({
 O01:[[['Q01',1]],[['S01.1',1]]],O02:[[['Q01',1]],[['S01.1',-1]]],O03:[[['Q01',1]],[['S02.2',1]]],
 O04:[[['Q02',1]],[['S03.1',1]]],O05:[[['Q02',1]],[['S03.2',1]]],O06:[[['Q03',1],['S04.1',1]]],
 O07:[[['S04.2',1]]],O08:[[['S04.3',1]]],O09:[[['S05.1',1]]],O10:[[['S05.2',1]]],O11:[[['Q05',1]]],
 O12:[[['S06.2',1]]],O13:[[['S06.3',1]]],O14:[[['S07.1',1],['S07.2',1]]],
 E01:[[['S08.1',1]]],E02:[[['S09.1',1],['V04.2',1]],[['S09.2',1]]],E03:[[['S09.3',1]]],
 E04:[[['S10.1',1]]],E05:[[['S11.1',1]]],E06:[[['S12.1',1]]],E07:[[['S13.1',1]]],E08:[[['S14.1',1]]],
 C01:[[['S15.1',1]],[['S15.2',1]],[['Q04',1],['S05.1',1],['S05.2',1]]],
 C02:[[['S15.1',-1]],[['S15.2',1]]],C03:[[['S15.1',-1]],[['S15.2',-1]],[['S15.3',1]]],
 C04:[[['S16.2',1]]],C05:[[['S16.1',1]]],C06:[[['S17.1',1]]],C07:[[['S17.2',1],['V05.2',1]]]
});
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const isDefined=v=>v===1||v===-1;
const specAxis=q=>{const n=Number(q.id.slice(1,3));return n<=7?'Ontology':n<=14?'Explanatory':'Complementary';};
const stableSort=(a,b)=>b.utility-a.utility||a.q.id.localeCompare(b.q.id, 'en', {numeric:true});

export function createAdaptiveEngine(db, overrides={}) {
  if (!db || !Array.isArray(db.questions) || !Array.isArray(db.standpoints)) throw Error('Invalid inference database');
  const config={...DEFAULTS,...overrides,minSpecification:{...DEFAULTS.minSpecification,...(overrides.minSpecification||{})}};
  const questions=new Map(db.questions.map(q=>[q.id,q]));
  const standpoints=new Map(db.standpoints.map(s=>[s.id,s]));
  const limits={Orientation:db.limits.orientation,Specification:db.limits.specification_max,Verification:db.limits.verification_max,total:db.limits.session_max};
  if(questions.size!==53||standpoints.size!==29||limits.Orientation!==5||limits.Specification!==10||limits.Verification!==5||limits.total!==20) throw Error('Expected Mindstance v0.1: 53 questions, 29 standpoints and 5–10–5 caps');
  if(Object.keys(config.minSpecification).some(a=>!AXES.includes(a))||Object.values(config.minSpecification).some(v=>!Number.isInteger(v)||v<0)||Object.values(config.minSpecification).reduce((s,v)=>s+v,0)>limits.Specification) throw Error('Invalid specification quota');
  if(!Number.isInteger(config.maxComplementary)||config.maxComplementary<config.minSpecification.Complementary||config.maxComplementary>limits.Specification)throw Error('Invalid complementary cap');
  for(const key of ['routeFloor','duplicateFactor','uncertainRepeatFactor','oppositionWeight','anchorWeight','quotaBonus','minVerificationUtility','minSpecificationUtility'])if(!Number.isFinite(config[key])||config[key]<0||config[key]>1)throw Error(`Invalid tuning value ${key}`);
  if (!Number.isInteger(config.maxReactivated)||config.maxReactivated<0||config.maxReactivated>limits.Verification) throw Error('Invalid reactivation cap');
  const orient=db.orientation_family_matrix;
  const orientation=orient.question_ids.map(id=>questions.get(id));
  if(orientation.some(q=>!q||q.phase!=='Orientation')) throw Error('Invalid orientation order');
  const specs=db.questions.filter(q=>q.phase==='Specification');
  const verifies=db.questions.filter(q=>q.phase==='Verification');
  // An independent conceptual criterion, not a count of raw items, owns coverage.
  const potential=new Map([...standpoints.keys()].map(id=>[id,new Map()]));
  for(const q of db.questions) for(const r of q.relations){
    if(!standpoints.has(r.standpoint_id)||![-2,-1,1,2].includes(r.weight)||q.weights[r.standpoint_id]!==r.weight) throw Error(`Invalid matrix cell ${q.id}/${r.standpoint_id}`);
    if(q.id==='S15.3') continue; // combined test is not an additional causal direction
    const m=potential.get(r.standpoint_id);m.set(r.evidence_group,Math.max(m.get(r.evidence_group)||0,Math.abs(r.weight)));
  }

  function validateHistory(history){
    if(!Array.isArray(history)||history.length>limits.total) throw Error('Invalid history');
    const seen=new Set();let prior=-1;const counts={Orientation:0,Specification:0,Verification:0};
    for(const h of history){
      if(!h||!questions.has(h.questionId)||seen.has(h.questionId)||!Object.hasOwn(ANSWERS,h.answer)||!STAGES.includes(h.stage)) throw Error('Invalid, duplicate or missing history entry');
      const q=questions.get(h.questionId),stageIndex=STAGES.indexOf(h.stage);
      if(stageIndex<prior||++counts[h.stage]>limits[h.stage])throw Error('Invalid stage progression or budget');
      if(h.stage==='Orientation'&&(q.id!==orientation[counts.Orientation-1].id))throw Error('Orientation must follow Q01–Q05');
      if(h.stage!=='Orientation'&&counts.Orientation!==limits.Orientation)throw Error('Orientation is incomplete');
      if(h.stage==='Specification'&&q.phase!=='Specification')throw Error('Invalid specification question');
      if(h.stage==='Verification'&&!['Verification','Specification'].includes(q.phase))throw Error('Invalid verification question');
      prior=stageIndex;seen.add(q.id);
    }
    if(history.filter(h=>h.stage==='Verification'&&questions.get(h.questionId).phase==='Specification').length>config.maxReactivated)throw Error('Reactivation cap exceeded');
    return counts;
  }
  function buildState(history){
    const counts=validateHistory(history);
    const responses=new Map(history.map(h=>[h.questionId,ANSWERS[h.answer]]));
    const value=id=>responses.get(id);
    const known=id=>isDefined(value(id));
    const agree=id=>value(id)===1, disagree=id=>value(id)===-1;
    const uncertain=id=>value(id)===0;
    const either=(ids,val=1)=>ids.some(id=>value(id)===val);
    const grouped=new Map([...standpoints.keys()].map(id=>[id,new Map()]));
    for(const h of history){const q=questions.get(h.questionId),a=value(q.id);
      if(q.id==='S15.3'&&known('S15.1')&&known('S15.2'))continue;
      for(const r of q.relations){const groups=grouped.get(r.standpoint_id);const g=groups.get(r.evidence_group)||{positive:0,negative:0,answeredWeight:0,uncertain:0,items:[]};
        if(isDefined(a)){const e=a*r.weight;g.positive=Math.max(g.positive,e,0);g.negative=Math.max(g.negative,-e,0);g.answeredWeight=Math.max(g.answeredWeight,Math.abs(r.weight));}
        else if(a===0)g.uncertain++;
        g.items.push({questionId:q.id,answer:h.answer,weight:r.weight});groups.set(r.evidence_group,g);
      }
    }
    function anchorStates(id){return (ANCHORS[id]||[]).map(alts=>({alternatives:alts.map(([id,a])=>({questionId:id,expected:a===1?'Agree':'Disagree'})),status:alts.some(([id,a])=>value(id)===a)?'satisfied':alts.every(([id,a])=>isDefined(value(id))&&value(id)!==a)?'challenged':'unresolved'}));}
    const assessments=[...standpoints.values()].map(s=>{
      const groups=grouped.get(s.id),anchors=anchorStates(s.id),total=[...potential.get(s.id).values()].reduce((a,b)=>a+b,0);
      let support=0,conflict=0,covered=0;const tensions=[];let relevantDeterminate=0;
      for(const [g,x] of groups){support+=x.positive;conflict+=x.negative;if(potential.get(s.id).has(g))covered+=Math.min(x.answeredWeight,potential.get(s.id).get(g));if(x.positive&&x.negative)tensions.push(g);relevantDeterminate+=x.items.filter(i=>i.answer!=='Not sure').length;}
      return {id:s.id,name:s.name,axis:s.axis,family:s.family,affinity:support+conflict?support/(support+conflict):null,coverage:total?covered/total:0,support,conflict,groupTensions:tensions,anchors,relevantDeterminate,specificAssignment:s.specific_assignment,
        anchorState:anchors.some(a=>a.status==='challenged')?'challenged':anchors.every(a=>a.status==='satisfied')?'satisfied':'unresolved'};
    });
    const assessmentById=new Map(assessments.map(x=>[x.id,x]));
    const routes=orient.families.map((name,j)=>{let pos=0,neg=0;orient.question_ids.forEach((id,i)=>{const a=value(id),w=orient.weights[i][j];if(isDefined(a)){const e=a*w;pos+=Math.max(e,0);neg+=Math.max(-e,0);}});return {name,support:pos,conflict:neg,balance:pos+neg?(pos-neg)/(pos+neg):null};});
    const dualDistinct=either(['Q04','S05.1','S05.2']);
    const priorFor=id=>{
      const s=assessmentById.get(id),fams=FAMILY_MAP[id]||[];
      let base=0.70;
      if(s.axis==='Ontology'){
        // Broad routes affect exploration, never exclude a standpoint.
        const f=fams.length?fams.map(j=>routes[j].balance??0):[0];
        const signal=f.length>1?(Math.max(...f)*0.55+f.reduce((x,y)=>x+y,0)/f.length*0.45):f[0];
        base=config.routeFloor+(1-config.routeFloor)*(signal+1)/2;
        // Cosmic consciousness need not be pervasive in constituents. Q05 changes routing interest only.
        if(id==='O13')base=agree('Q05')?0.78:disagree('Q05')?0.37:0.55;
      }
      const balance=s.affinity===null?0:2*s.affinity-1;
      base*=0.84+0.16*balance;
      if(s.anchorState==='challenged')base*=0.56;
      if(s.groupTensions.length)base=Math.max(base,0.44);
      if(!dualDistinct){if(id==='C01')base*=0.60;if(id==='C02'||id==='C03')base*=0.72;}
      return clamp(base,0.12,1);
    };
    const flags=[];const add=(id,severity,detail,targets)=>flags.push({id,severity,detail,targets});
    // These are interpretive tensions, not automatically logical inconsistencies.
    if(agree('Q01')&&either(['Q02','Q03','Q04','S05.1','S05.2','S09.3','V01.1']))add('physical_ground_tension',1.3,'Physical sufficiency coexists with a prima-facie conflicting metaphysical answer. Clarify the intended scope.',['V01.1','V02.2','V01.2','S05.1','S05.2']);
    if(agree('Q02')&&agree('Q03'))add('ground_priority_tension',1.1,'Mind-first and neutral-ground statements both endorsed. Distinguish meanings of fundamental.',['S03.1','S03.2','S04.1','S04.2','V02.2']);
    if(agree('Q03')&&agree('Q04'))add('neutral_distinction_tension',1.1,'Neutral common ground and irreducible mental/physical distinction both endorsed. Distinguish aspects from substances.',['S04.2','S05.1','S05.2','V02.2']);
    if((agree('S09.2')&&agree('S09.3'))||(agree('S09.3')&&agree('V01.2')))add('causal_novelty_tension',1.25,'Absence and presence of independent novel causal powers, or causal closure, need clarification.',['V01.2','S09.2','S09.3']);
    if(agree('Q01')&&disagree('S01.1'))add('reduction_scope',0.85,'Physical constitution and rejection of reduction may concern ontology or explanation.',['V02.1','S01.2']);
    if(agree('V02.1')&&disagree('S01.1'))add('reduction_disambiguation',0.95,'The user distinguishes physical constitution from explanation; low reduction affinity does not alone prove ontological nonreduction.',['S01.2']);
    if(agree('S15.3')&&either(['S15.1','S15.2']))add('causal_pattern_tension',1.25,'Parallelism wording conflicts with an endorsed direction of causation.',['S15.1','S15.2','S15.3','V01.2']);
    if(agree('S16.1')&&agree('S16.2'))add('phenomenal_scope',1.05,'Subjective qualities may have been interpreted differently across realism and illusionism items.',['S16.1','S16.2','V03.1']);
    if(agree('S10.2')&&agree('V03.2'))add('functional_scope',0.95,'Same mental-state kinds and phenomenal consciousness may have been interpreted as different targets.',['S10.1','S11.2','S13.1']);
    if(agree('Q05')&&either(['S09.1','V04.2']))add('emergence_scope',0.72,'Fundamental consciousness and possible emergence may be hybrid or modal claims; no automatic inconsistency.',['V04.2','V05.1','S06.1','S06.2','S09.2']);
    if(agree('V02.2')&&agree('Q04'))add('description_vs_ontology',0.9,'Conceptual distinction is not necessarily substance/property distinction.',['S05.1','S05.2','S04.2']);
    if(agree('V03.1'))add('knowledge_argument_scope',0.7,'New knowledge need not correspond to a new nonphysical fact.',['V02.1','V01.1']);
    return {history,counts,responses,value,known,agree,disagree,uncertain,either,grouped,assessments,assessmentById,routes,priorFor,dualDistinct,flags};
  }
  function directUtility(q,state,axis=null,focus=null){
    const rels=q.relations.filter(r=>(!axis||standpoints.get(r.standpoint_id).axis===axis)&&(!focus||focus.includes(r.standpoint_id)));
    const items=rels.map(r=>{
      const p=state.priorFor(r.standpoint_id),g=state.grouped.get(r.standpoint_id).get(r.evidence_group),s=state.assessmentById.get(r.standpoint_id);
      let novelty=1;
      if(g?.positive&&g?.negative)novelty=0.85;
      else if(g?.answeredWeight)novelty=Math.abs(r.weight)>g.answeredWeight?0.42:config.duplicateFactor;
      else if(g?.uncertain)novelty=g.uncertain===1?config.uncertainRepeatFactor:0.30;
      if(q.id==='S15.3'&&state.known('S15.1')&&state.known('S15.2'))novelty*=0.15;
      const anchor=(s.anchors||[]).some(a=>a.status==='unresolved'&&a.alternatives.some(x=>x.questionId===q.id));
      return {r,p,novelty,signal:p*(Math.abs(r.weight)/2)*novelty,anchor};
    });
    const signals=items.map(i=>i.signal).sort((a,b)=>b-a);
    const novelty=signals[0]||0;
    const extra=(signals[1]||0)*0.12;
    const anchor=Math.max(0,...items.filter(i=>i.anchor).map(i=>i.signal));
    // Opposing predictions aid discrimination only if both are nonzero.
    // Zero is uninformative, never a prediction of Not sure or disagreement.
    let opposition=0;
    for(const a of items)for(const b of items){if(a.r.standpoint_id===b.r.standpoint_id||a.r.weight*b.r.weight>=0)continue;
      // The ontology is not a forced exclusive partition: this only tests the conflicting commitment.
      if(standpoints.get(a.r.standpoint_id).axis!==standpoints.get(b.r.standpoint_id).axis)continue;
      opposition=Math.max(opposition,Math.min(a.signal,b.signal));}
    return {utility:novelty+extra+config.oppositionWeight*opposition+config.anchorWeight*anchor,novelty,opposition,anchor};
  }
  function eligibleSpec(q,state){
    const {known,agree,disagree,responses}=state;
    if(['S09.2','S09.3'].includes(q.id)){const e=state.value('S09.1')??state.value('V04.2');if(e===undefined||e===-1)return false;}
    if(q.id==='S08.2'&&(!responses.has('S08.1')||disagree('S08.1')))return false;
    if(q.id==='S10.2'&&(!responses.has('S10.1')||disagree('S10.1')))return false;
    if(q.id==='S12.2'&&(!responses.has('S12.1')||disagree('S12.1')))return false;
    if(q.id==='S11.2'&&!['S11.1','S10.1','S13.1'].some(id=>responses.has(id)))return false;
    if(q.id==='S15.3'&&!['S15.1','S15.2'].some(id=>responses.has(id)))return false;
    if(q.id==='S13.2'&&!(agree('S13.1')||disagree('S11.2')))return false;
    return true;
  }
  function assessSpec(q,state){
    const axis=specAxis(q);const focus=FOCUS[Number(q.id.slice(1,3))];const detail=directUtility(q,state,axis,focus);
    let utility=detail.utility+0.08*directUtility(q,state,axis).utility;
    // Lookahead: the origin item unlocks the two genuinely discriminating emergence items.
    if(q.id==='S09.1')utility+=0.40+(state.agree('Q01')&&state.disagree('S01.1')?0.30:0)-(state.agree('Q05')?0.10:0);
    const {agree,disagree,uncertain,known}=state;
    if(q.id==='S13.2')utility=agree('S13.1')||disagree('S11.2')?0.66:0;
    if(q.id==='S15.3'&&known('S15.1')&&known('S15.2'))utility*=0.35;
    if(q.id==='S17.2'&&state.history.filter(h=>h.answer==='Not sure').length>=3)utility+=0.22;
    if(q.id==='S04.1'&&state.responses.has('Q03')&&!state.flags.some(f=>f.targets.includes(q.id)))utility*=0.45;
    const paraphrase={'S07.1':'S07.2','S07.2':'S07.1','S02.1':'S02.2','S02.2':'S02.1'}[q.id];
    if(paraphrase&&state.responses.has(paraphrase)&&!state.flags.some(f=>f.targets.includes(q.id)))utility*=0.18;
    // Do not assume neutral ontology from rejection of physicalism; these routes remain possible.
    return {q,axis,utility,detail};
  }
  function pickSpec(state){
    const {counts,responses}=state;const remaining=limits.Specification-counts.Specification;
    if(remaining<=0)return null;
    const used=Object.fromEntries(AXES.map(a=>[a,state.history.filter(h=>h.stage==='Specification'&&specAxis(questions.get(h.questionId))===a).length]));
    const deficit=Object.fromEntries(AXES.map(a=>[a,Math.max(0,config.minSpecification[a]-used[a])]));
    const totalDeficit=Object.values(deficit).reduce((a,b)=>a+b,0);
    const mustFill=remaining<=totalDeficit;
    const candidates=specs.filter(q=>!responses.has(q.id)&&eligibleSpec(q,state)&&!(specAxis(q)==='Complementary'&&used.Complementary>=config.maxComplementary)).map(q=>assessSpec(q,state))
      .filter(x=>!mustFill||deficit[x.axis]>0)
      .map(x=>({...x,utility:x.utility+config.quotaBonus*deficit[x.axis]})).sort(stableSort);
    const pick=candidates[0];
    if(!pick||(!totalDeficit&&pick.utility<config.minSpecificationUtility))return null;
    return {...pick,reason:mustFill?'Reserved axis coverage':pick.detail.opposition>0.2?'Discriminates competing commitments':'Clarifies an open or under-covered commitment'};
  }
  function verificationBase(q,state){
    const {agree,disagree,uncertain,known,either}=state;
    let trigger=0;const notes=[];
    const increase=(n,why)=>{trigger=Math.max(trigger,n);notes.push(why);};
    for(const f of state.flags)if(f.targets.includes(q.id))increase(f.severity,f.detail);
    const unclear=state.history.filter(h=>h.answer==='Not sure').length;
    switch(q.id){
      case 'V01.1':if(agree('Q01')||agree('Q04'))increase(0.42,'Interrogate physical sufficiency.');break;
      case 'V01.2':if(agree('S09.3')||agree('S15.1')&&state.dualDistinct)increase(0.75,'Check the causal-closure boundary.');break;
      case 'V02.1':if(agree('Q01')&&(disagree('S01.1')||uncertain('S01.1')))increase(0.9,'Distinguish explanatory from ontological reduction.');break;
      case 'V02.2':if(agree('Q04')||agree('S08.1'))increase(0.48,'Separate two descriptions from two entities.');break;
      case 'V03.1':if(agree('Q01')||agree('S16.1'))increase(0.46,'Test the new-knowledge intuition without direct score.');break;
      case 'V03.2':if(either(['S10.1','S10.2','S11.2'])||agree('S13.1'))increase(0.71,'Test phenomenal sufficiency of functional organization.');break;
      case 'V04.1':if(state.dualDistinct||agree('S05.1')||agree('S05.2'))increase(0.76,'Distinguish the necessity of an embodied mind from independent existence.');break;
      case 'V04.2':if(agree('Q05')||agree('S06.2')||uncertain('S09.1'))increase(0.63,'Test emergence from nonconscious constituents.');break;
      case 'V05.1':if(agree('Q05')&&either(['S10.1','S09.1','S09.2','S11.1','S14.1']))increase(0.89,'Test the possibility of combined ontological and explanatory commitments.');break;
      case 'V05.2':if(unclear>=3||agree('S17.2')||uncertain('Q01')&&uncertain('Q02'))increase(0.55+Math.min(0.5,unclear*0.05),'Distinguish uncertainty from reflective suspension of judgment.');break;
    }
    return {trigger,notes};
  }
  function pickVerification(state){
    const remaining=limits.Verification-state.counts.Verification;if(remaining<=0)return null;
    const used=new Set(state.history.filter(h=>h.stage==='Verification'&&questions.get(h.questionId).phase==='Verification').map(h=>h.questionId.split('.')[0]));
    const candidates=verifies.filter(q=>!state.responses.has(q.id)).map(q=>{
      const t=verificationBase(q,state),d=directUtility(q,state);let utility=(t.trigger>0?t.trigger+0.30*d.utility:0);
      if(used.has(q.id.split('.')[0]))utility*=0.65;
      return {q,utility,reason:t.notes.join(' ')||'No active verification trigger',reactivated:false};
    });
    const reactivated=state.history.filter(h=>h.stage==='Verification'&&questions.get(h.questionId).phase==='Specification').length;
    // Reactivate an unused Specification question only when a relevant anchor or
    // an explicit interpretive tension remains unresolved. It consumes Verification, not Specification budget.
    if(reactivated<config.maxReactivated){
      for(const q of specs.filter(q=>!state.responses.has(q.id)&&eligibleSpec(q,state))){
        const d=assessSpec(q,state),specificFlag=state.flags.filter(f=>f.targets.includes(q.id));
        const explicit=Math.max(0,...specificFlag.map(f=>f.severity));
        const missing=state.assessments.filter(s=>s.anchorState==='unresolved'&&s.affinity!==null&&s.affinity>=0.65&&s.support>0&&state.priorFor(s.id)>=0.44&&s.anchors.some(a=>a.status==='unresolved'&&a.alternatives.some(x=>x.questionId===q.id)));
        if(!explicit&&!missing.length)continue;
        const affinity=Math.max(0,...missing.map(s=>state.priorFor(s.id)));
        const utility=explicit>0?0.72*explicit+0.36*d.detail.utility:0.62*affinity+0.35*d.detail.utility;
        if(d.utility<=0)continue;
        candidates.push({q,utility,reactivated:true,reason:explicit?specificFlag.map(f=>f.detail).join(' '):'An outstanding specific diagnostic anchor belongs to a still-compatible standpoint.'});
      }
    }
    const pick=candidates.sort(stableSort)[0];
    return pick&&pick.utility>=config.minVerificationUtility?pick:null;
  }
  function toPublic(p,stage,state){
    return {status:'question',stage,sourcePhase:p.q.phase,questionId:p.q.id,question:p.q.question,options:Object.keys(ANSWERS),reactivated:stage==='Verification'&&p.q.phase==='Specification',number:state.history.length+1,stageNumber:state.counts[stage]+1,stageMaximum:limits[stage],sessionMaximum:limits.total};
  }
  function select(history=[]){
    const state=buildState(history),{counts}=state;
    if(history.length>=limits.total)return {public:{status:'complete',reason:'Question limit reached'},decision:null,state};
    if(counts.Orientation<limits.Orientation){const q=orientation[counts.Orientation];return {public:toPublic({q},'Orientation',state),decision:{reason:'Fixed orientation',utility:null},state};}
    if(!counts.Verification&&counts.Specification<limits.Specification){const pick=pickSpec(state);if(pick)return {public:toPublic(pick,'Specification',state),decision:{reason:pick.reason,utility:pick.utility,axis:pick.axis,details:pick.detail},state};}
    const pick=pickVerification(state);if(pick)return {public:toPublic(pick,'Verification',state),decision:{reason:pick.reason,utility:pick.utility,reactivated:pick.reactivated},state};
    return {public:{status:'complete',reason:counts.Verification>=limits.Verification?'Verification limit reached':'No sufficiently informative remaining verification question'},decision:null,state};
  }
  function nextQuestion(history=[]){return select(history).public;}
  function diagnoseNext(history=[]){const x=select(history);return {...x.public,decision:x.decision};}
  // Provisional assessment, intended for internal routing and future report work;
  // NO final labels or claims of validated consistency/determinacy.
  function assess(history=[]){const x=buildState(history);return {counts:x.counts,answered:history.length,notSure:history.filter(h=>h.answer==='Not sure').length,orientation:x.routes,standpoints:x.assessments,interpretiveFlags:x.flags};}
  function createSession(initial=[]){
    const history=initial.map(h=>({...h}));validateHistory(history);
    for(let i=0;i<history.length;i++){const predicted=nextQuestion(history.slice(0,i));if(predicted.status!=='question'||predicted.questionId!==history[i].questionId||predicted.stage!==history[i].stage)throw Error('Initial history does not match the adaptive route for this database/configuration');}
    const submitAnswer=answer=>{if(!Object.hasOwn(ANSWERS,answer))throw Error('Answer must be Agree, Disagree or Not sure');const q=nextQuestion(history);if(q.status==='complete')throw Error('Session is complete');history.push({questionId:q.questionId,stage:q.stage,answer});return nextQuestion(history);};
    return {nextQuestion:()=>nextQuestion(history),submitAnswer,exportHistory:()=>history.map(h=>({...h})),assess:()=>assess(history),diagnoseNext:()=>diagnoseNext(history)};
  }
  return {nextQuestion,assess,diagnoseNext,createSession,limits:Object.freeze({...limits})};
}
export {ANSWERS,DEFAULTS};
