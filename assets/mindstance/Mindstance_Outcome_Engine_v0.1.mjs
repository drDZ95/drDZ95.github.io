/** Mindstance v0.1 — outcome attribution and report data, not a validated instrument.
 *  Browser/Node ES module. No dependencies beyond the adaptive engine and database.
 *  No network, telemetry, author-generated probabilities, or forced label.
 */
import {createAdaptiveEngine,ANSWERS} from './Mindstance_Adaptive_Engine_v0.1.mjs';
const AXES=['Ontology','Explanatory','Complementary'];
const DEFAULTS=Object.freeze({minAffinity:0.75,minCoverage:0.50,minPositiveItems:2,minKnownConsistencyChecks:3});
// Explicit diagnostic anchors (OR alternatives), separate from generic evidence from rejecting rivals.
const SPECIFIC=Object.freeze({O01:['S01.1'],O02:['S01.1'],O03:['S02.2'],O04:['S03.1'],O05:['S03.2'],O06:['Q03','S04.1'],O07:['S04.2'],O08:['S04.3'],O09:['S05.1'],O10:['S05.2'],O11:['Q05'],O12:['S06.2'],O13:['S06.3'],O14:['S07.1','S07.2'],E01:['S08.1'],E02:['S09.2'],E03:['S09.3'],E04:['S10.1'],E05:['S11.1'],E06:['S12.1'],E07:['S13.1'],E08:['S14.1'],C01:['S15.1','S15.2'],C02:['S15.1','S15.2'],C03:['S15.3'],C04:['S16.2'],C05:['S16.1'],C06:['S17.1'],C07:['S17.2','V05.2']});
const LEVEL={supported:5,tentative:4,exploratory:3,unresolved:2,challenged:1,unassessed:0};
const PERCENT=v=>v===null?null:Math.round(v*100);
const unique=arr=>[...new Set(arr)];
const isDefined=v=>v===1||v===-1;

export function createOutcomeEngine(db,options={}){
  const {adaptiveOverrides={},...tuning}=options;
  const config={...DEFAULTS,...tuning};
  for(const k of ['minAffinity','minCoverage'])if(!Number.isFinite(config[k])||config[k]<0||config[k]>1)throw Error(`Invalid ${k}`);
  for(const k of ['minPositiveItems','minKnownConsistencyChecks'])if(!Number.isInteger(config[k])||config[k]<1)throw Error(`Invalid ${k}`);
  const adaptive=createAdaptiveEngine(db,adaptiveOverrides);
  const qs=new Map(db.questions.map(q=>[q.id,q]));
  const st=new Map(db.standpoints.map(s=>[s.id,s]));
  if(Object.keys(SPECIFIC).length!==st.size||[...st.keys()].some(id=>!SPECIFIC[id]))throw Error('Unexpected standpoint IDs');
  for(const items of Object.values(SPECIFIC))for(const id of items)if(!qs.has(id))throw Error(`Unknown anchor ${id}`);
  // Direct contrasts: strict opposite predictions on an operational constitutive proposition.
  // A contrast is specific to a proposition, not proof of global mutual exclusivity.
  const contrasts=new Map([...st.keys()].map(id=>[id,[]]));
  for(const a of st.values())for(const b of st.values())if(a.id!==b.id&&a.axis===b.axis){
    const boundaries=db.questions.filter(q=>Math.abs(q.weights[a.id])===2&&q.weights[a.id]===-q.weights[b.id]);
    if(boundaries.length)contrasts.get(a.id).push({rivalId:b.id,questionIds:boundaries.map(q=>q.id)});
  }
  const availableGroups=new Map([...st.keys()].map(id=>[id,new Set(db.questions.flatMap(q=>q.relations.filter(r=>r.standpoint_id===id&&r.weight!==0).map(r=>r.evidence_group))).size]));
  const compare=(a,b)=>LEVEL[b.status]-LEVEL[a.status]||(b.affinity??-1)-(a.affinity??-1)||b.coverage-a.coverage||b.positiveItems-a.positiveItems||a.id.localeCompare(b.id);

  function createReport(history,provisional){
    const assessment=adaptive.assess(history); // validated shape, chronology and hard budget
    const answerMap=new Map(history.map(h=>[h.questionId,ANSWERS[h.answer]]));
    const historyMap=new Map(history.map(h=>[h.questionId,h]));
    const agree=id=>answerMap.get(id)===1,disagree=id=>answerMap.get(id)===-1,known=id=>isDefined(answerMap.get(id));
    const answerLabel=id=>historyMap.get(id)?.answer??'Not asked';
    const itemInfo=id=>({questionId:id,question:qs.get(id).question,answer:answerLabel(id),reference:qs.get(id).sep_reference});
    const directChecks=[];
    const check=(id,ids,evaluable,conflicting,message)=>directChecks.push({id,questionIds:ids,status:!evaluable?'not_tested':conflicting?'unresolved_direct_tension':'no_direct_tension_detected',message});
    // Intentionally few high-precision, literal-reading checks. Do not confuse divergence
    // from a theory or compatibility with different philosophies with inconsistency.
    check('physical_vs_nonphysical_entity',['Q01','S05.1'],known('Q01')&&known('S05.1'),agree('Q01')&&agree('S05.1'),'Physical sufficiency and a distinct nonphysical entity cannot both be affirmed literally in the same scope.');
    check('neutral_ground_restatement',['Q03','S04.1'],known('Q03')&&known('S04.1'),known('Q03')&&known('S04.1')&&answerMap.get('Q03')!==answerMap.get('S04.1'),'The two neutral-ground formulations received opposite answers; they may have been understood differently.');
    check('physical_vs_neutral_ground',['Q01','Q03','S04.1'],known('Q01')&&(known('Q03')||known('S04.1')),agree('Q01')&&(agree('Q03')||agree('S04.1')),'An exclusively physical fundamental ground and an intrinsically nonphysical/nonmental common ground are in literal tension.');
    check('causal_novelty',['S09.2','S09.3'],known('S09.2')&&known('S09.3'),agree('S09.2')&&agree('S09.3'),'Both absence and presence of genuinely new fundamental mental causal powers were endorsed.');
    check('parallelism_cross_causation',['S15.3','S15.1','S15.2'],known('S15.3')&&(known('S15.1')||known('S15.2')),agree('S15.3')&&(agree('S15.1')||agree('S15.2')),'Absence of cross-domain causation was affirmed along with at least one cross-domain causal direction.');
    const tested=directChecks.filter(c=>c.status!=='not_tested'),tensions=tested.filter(c=>c.status==='unresolved_direct_tension');
    const consistency={status:tensions.length?'unresolved_tensions':!tested.length?'not_assessable':tested.length<config.minKnownConsistencyChecks?'limited_evidence':'no_direct_tension_detected',
      testedChecks:tested.length,availableChecks:directChecks.length,unresolvedDirectTensions:tensions.length,screeningAgreement:tested.length?(tested.length-tensions.length)/tested.length:null,checks:directChecks,
      contextualFlags:assessment.interpretiveFlags,interpretation:'Screening agreement is a fraction of applicable checks passed, not a validated measure of logical consistency. Absence of a detected tension is not proof of consistency. Contextual flags are not counted as contradictions.'};

    function scopeChecks(id){
      const issues=[],notes=[];
      const block=(code,questionIds,message)=>issues.push({code,questionIds,message});
      const note=(code,questionIds,message)=>notes.push({code,questionIds,message});
      if(id==='O02'&&agree('Q01')&&disagree('S01.1')){
        if(!agree('S01.2'))block('reduction_scope',['S01.1','S01.2','V02.1'],'Rejection of reduction may refer to explanation rather than constitution; the nonreductive physicalist interpretation still needs corroboration.');
        else if(agree('V02.1'))note('reduction_scope',['S01.1','S01.2','V02.1'],'Physical constitution and explanatory autonomy are distinguished; the nonreductive attribution uses the operational scope, not a strict thesis of ontological irreducibility.');
      }
      if(id==='O07'&&agree('S04.2')&&agree('S05.1'))block('aspects_vs_substances',['S04.2','S05.1'],'Two aspects of one reality and a distinct nonphysical entity require clarification before a specific monist attribution.');
      if(id==='O08'&&agree('S04.3'))note('compound_anchor',['S04.3'],'The structural/intrinsic-nature anchor is compound; direct confirmation of both clauses remains limited.');
      if(id==='O10'&&agree('S05.2')){if(!agree('Q04')||!disagree('S05.1'))block('property_only_scope',['Q04','S05.1','S05.2'],'A possibility claim does not establish actual property-only dualism; confirm fundamental distinction and reject a separate nonphysical entity.');else note('property_only_scope',['Q04','S05.1','S05.2'],'The modal item is corroborated by the distinct mental/physical and property-only reading; attribution remains operational.');}
      if(id==='E02'&&disagree('V01.2'))block('causal_closure',['S09.2','V01.2'],'Weak emergence is endorsed but physical causal closure is explicitly rejected; clarify the scope of that rejection.');
      if(id==='E03'&&agree('V01.2'))block('causal_closure',['S09.3','V01.2'],'Novel powers and physical causal closure appear in tension; a special causal interpretation could reconcile them.');
      if(id==='E01'&&disagree('S08.2'))note('type_identity',['S08.1','S08.2'],'Type identity is rejected; a broader state/token identity view remains possible.');
      if(id==='E04'&&eitherKnownPositive(['S10.1','S10.2'])&&agree('V03.2'))note('phenomenal_functionalism',['S10.1','V03.2'],'Functional role and phenomenal sufficiency are distinct. The stronger sufficiency claim is challenged.');
      if(id==='E05'&&disagree('S11.2'))note('computational_scope',['S11.2'],'Computational cognition does not entail computational sufficiency for consciousness; the stronger claim is rejected.');
      if(id==='E06'&&disagree('S12.2'))note('representational_scope',['S12.2'],'The stronger claim that identical representational content fixes phenomenal character is rejected.');
      if(id==='E07'&&known('S13.2'))note('substrate_scope',['S13.1','S13.2'],agree('S13.2')?'Causal-power reproduction in a nonbiological substrate is accepted; this is not biological exclusivism.':'Nonbiological causal realization is rejected; the item alone does not prove biological exclusivism.');
      if(id==='C01'&&agree('S15.1')&&agree('S15.2')&&agree('Q01'))block('dualist_interactionism_scope',['Q01','Q04','S05.1','S05.2'],'Bidirectional mental efficacy does not establish dualist interactionism within a physically grounded account; ontological scope is unresolved.');
      if(['C04','C05'].includes(id)&&agree('S16.1')&&agree('S16.2'))block('phenomenal_scope',['S16.1','S16.2'],'Genuine and apparently special subjective qualities may have different interpretations; clarify the intended kind of quality.');
      if(id==='C07'&&agree('S17.2')&&!known('V05.2'))note('agnostic_scope',['S17.2','V05.2'],'An explicit reason for withholding endorsement is present; distinguish reflective suspension from ordinary uncertainty if needed.');
      return {issues,notes};
    }
    function eitherKnownPositive(ids){return ids.some(agree);}
    function boundaryAssessment(id){
      const peers=(contrasts.get(id)||[]).map(c=>{
        const favour=[],challenge=[],notDeterminate=[];
        for(const qid of c.questionIds){const a=answerMap.get(qid);if(!isDefined(a)){notDeterminate.push(qid);continue;}
          const e=a*qs.get(qid).weights[id];(e>0?favour:challenge).push(qid);
        }
        return {rivalId:c.rivalId,rivalName:st.get(c.rivalId).name,questionIds:c.questionIds,status:favour.length&&challenge.length?'mixed':favour.length?'favours_current':challenge.length?'favours_rival':'not_tested',supportingQuestions:favour,challengingQuestions:challenge,notDeterminate};
      });
      return {peers,tested:peers.filter(p=>p.status!=='not_tested').length,favourCurrent:peers.filter(p=>p.status==='favours_current').length,mixed:peers.filter(p=>p.status==='mixed').length,unresolved:peers.filter(p=>p.status==='not_tested').length};
    }
    function evidenceTrace(id){
      const trace=[];const groupBest=new Map();
      for(const h of history){const q=qs.get(h.questionId),a=answerMap.get(q.id),r=q.relations.find(r=>r.standpoint_id===id);if(!r)continue;
        const e=isDefined(a)?r.weight*a:0;
        const row={...itemInfo(q.id),stage:h.stage,evidenceGroup:r.evidence_group,weight:r.weight,evidence:e,rationale:r.rationale,counted:false,reason:!isDefined(a)?'not_sure':q.id==='S15.3'&&known('S15.1')&&known('S15.2')?'combined_causal_check_nonadditive':'same_group_not_strongest'};
        trace.push(row);
        if(!isDefined(a)||row.reason==='combined_causal_check_nonadditive')continue;
        const key=r.evidence_group+':'+Math.sign(e);const old=groupBest.get(key);
        if(!old||Math.abs(e)>Math.abs(old.evidence))groupBest.set(key,row);
      }
      for(const r of groupBest.values()){r.counted=true;r.reason='strongest_in_group_and_direction';}
      return trace;
    }
    const candidates=assessment.standpoints.map(a=>{
      const theory=st.get(a.id),evidence=evidenceTrace(a.id),scope=scopeChecks(a.id),boundary=boundaryAssessment(a.id);
      const positive=evidence.filter(x=>x.evidence>0),strongConflict=evidence.filter(x=>x.evidence===-2),direct=evidence.filter(e=>SPECIFIC[a.id].includes(e.questionId)&&e.evidence>0);
      const positiveGroups=unique(positive.filter(x=>x.counted).map(x=>x.evidenceGroup));
      const requiredPositiveGroups=Math.min(config.minPositiveItems,availableGroups.get(a.id));
      // Core conflict detected even if a compound verification was deliberately nonadditive.
      const directCoreTensions=tensions.filter(t=>t.questionIds.some(id=>evidence.some(r=>r.questionId===id&&r.evidence!==0)));
      const reasons=[];let status;
      if(a.affinity===null){status='unassessed';reasons.push('No determinate directional evidence.');}
      else if(a.anchorState==='challenged'){status='challenged';reasons.push('At least one required diagnostic criterion was rejected; this is not a permanent exclusion.');}
      else if(!direct.length){status=a.conflict>0&&a.support===0?'challenged':'unresolved';reasons.push('Evidence does not include positive endorsement of a specific diagnostic anchor.');}
      else if(theory.specific_assignment==='exploratory_only'){status='exploratory';reasons.push('This standpoint has insufficiently discriminating questions for specific attribution in v0.1.');}
      else {
        if(a.anchorState!=='satisfied')reasons.push('Required diagnostic anchors are not all satisfied.');
        if(positive.length<config.minPositiveItems)reasons.push('Insufficient corroborating positive responses beyond a single item.');
        if(positiveGroups.length<requiredPositiveGroups)reasons.push('Insufficient corroboration across available distinct conceptual groups.');
        if(a.affinity<config.minAffinity)reasons.push('Affinity is below the provisional threshold.');
        if(a.coverage<config.minCoverage)reasons.push('Coverage is below the provisional threshold.');
        if(strongConflict.length)reasons.push('One or more constitutive predictions are challenged.');
        if(a.groupTensions.length)reasons.push('Opposite evidence remains within the same conceptual group.');
        if(directCoreTensions.length)reasons.push('A literal-reading tension affects evidence used for this standpoint.');
        if(scope.issues.length)reasons.push('Scope or interpretation requires clarification.');
        status=reasons.length?'tentative':'supported';if(status==='supported')reasons.push('Specific anchors, corroboration, affinity and coverage meet provisional gates; no unresolved constitutive conflict was detected.');
      }
      const boundaryMixedOrRival=boundary.peers.some(p=>p.status==='mixed'||p.status==='favours_rival');
      const determinacy={level:status==='supported'?(boundaryMixedOrRival?'supported_with_boundary_tension':boundary.peers.length===0?'supported_within_assessed_dimension':boundary.unresolved?'specific_support_with_untested_contrasts':'specific_support_with_tested_contrasts'):['tentative','exploratory'].includes(status)?'tentative_specific':'undetermined',
        anchorCount:a.anchors.length,satisfiedAnchors:a.anchors.filter(x=>x.status==='satisfied').length,comparisons:boundary,interpretation:'Determinacy describes the specificity and contrast coverage of evidence, not the probability that the doctrine is the user’s true view.'};
      return {id:a.id,name:a.name,axis:a.axis,family:a.family,status,affinity:a.affinity,affinityPercent:PERCENT(a.affinity),coverage:a.coverage,coveragePercent:PERCENT(a.coverage),support:a.support,conflict:a.conflict,positiveItems:positive.length,positiveGroups,requiredPositiveGroups,availableGroups:availableGroups.get(a.id),diagnosticQuestions:direct.map(e=>e.questionId),anchorState:a.anchorState,anchors:a.anchors,groupTensions:a.groupTensions,constitutiveContradictions:strongConflict.map(e=>e.questionId),directTensions:directCoreTensions.map(t=>t.id),determinacy,reasons,scope,definition:theory.operational_scope,reference:theory.sep_reference,evidence};
    }).sort(compare);
    const byId=new Map(candidates.map(s=>[s.id,s]));
    // Broad family fallback is based on an affirmative orientation/diagnostic proposition,
    // never on a high ratio obtained solely by rejecting alternatives.
    // Alternative monism and panpsychism remain cross-family; cosmic consciousness does not imply pervasive consciousness.
    const families=[
      {id:'PHY',name:'Physicalism',anchorIds:['Q01'],standpointIds:['O01','O02','O03']},
      {id:'IDE',name:'Idealism',anchorIds:['Q02'],standpointIds:['O04','O05']},
      {id:'MON',name:'Alternative Monism',anchorIds:['Q03','S04.1','S04.2','S04.3'],standpointIds:['O06','O07','O08']},
      {id:'DUA',name:'Dualism',anchorIds:['Q04','S05.1','S05.2'],standpointIds:['O09','O10']},
      {id:'PAN',name:'Panpsychist / fundamental-consciousness orientation',anchorIds:['Q05','S06.1'],standpointIds:['O11','O12','O13']},
      {id:'PLU',name:'Pluralism',anchorIds:['S07.1','S07.2'],standpointIds:['O14']}
    ].map(f=>{const anchors=f.anchorIds.filter(agree),related=f.standpointIds.map(id=>byId.get(id));const supporting=related.filter(s=>s.status==='supported');const tension=related.every(s=>s.status==='challenged')&&anchors.length>0||tensions.some(t=>t.questionIds.some(q=>anchors.includes(q)));return {...f,anchorQuestions:anchors,status:supporting.length?'supported_by_specific_standpoint':anchors.length?tension?'tentative_with_tension':'preliminary_orientation':'not_established'};});

    function axisReport(axis){
      const list=candidates.filter(x=>x.axis===axis),confirmed=list.filter(x=>x.status==='supported');
      const pending=list.filter(x=>['tentative','exploratory'].includes(x.status));
      // If two qualifying labels have directly opposed constitutive predictions, both must
      // remain individually visible rather than being presented as an integrated hybrid.
      const pairs=[];for(let i=0;i<confirmed.length;i++)for(let j=i+1;j<confirmed.length;j++){const a=confirmed[i],b=confirmed[j],c=a.determinacy.comparisons.peers.find(x=>x.rivalId===b.id);if(c)pairs.push({standpoints:[a.id,b.id],status:c.status,questionIds:c.questionIds});}
      const eligibleFamily=axis==='Ontology'?families.filter(f=>f.status!=='not_established'):[];
      let status,headline;
      if(confirmed.length===1){status='specific_supported';headline=confirmed[0].name;}
      else if(confirmed.length>1){status=pairs.length?'multiple_supported_with_conflicting_contrasts':'multiple_supported';headline=pairs.length?'Multiple candidates with unresolved contrasts':'Multiple supported commitments';}
      else if(axis==='Ontology'&&eligibleFamily.length===1){status='broad_orientation';headline=eligibleFamily[0].name;}
      else if(axis==='Ontology'&&eligibleFamily.length>1){status='multiple_broad_orientations';headline='Multiple preliminary ontological orientations';}
      else if(pending.length){status='tentative';headline='Tentative orientations';}
      else {status='undetermined';headline=axis==='Ontology'?'Ontological standpoint undetermined':axis==='Explanatory'?'Explanatory standpoint undetermined':'No specific complementary commitment established';}
      const contrastSummary={tested:confirmed.reduce((n,c)=>n+c.determinacy.comparisons.tested,0),untested:confirmed.reduce((n,c)=>n+c.determinacy.comparisons.unresolved,0),mixedOrOpposed:confirmed.reduce((n,c)=>n+c.determinacy.comparisons.peers.filter(p=>p.status==='mixed'||p.status==='favours_rival').length,0)};
      const determinacyLevel=!confirmed.length?'undetermined_or_tentative':pairs.length||contrastSummary.mixedOrOpposed?'supported_with_unresolved_contrasts':contrastSummary.untested?'specific_support_with_untested_contrasts':contrastSummary.tested?'specific_support_with_tested_contrasts':'specific_support_within_assessed_dimension';
      return {axis,status,headline,primaryId:status==='specific_supported'?confirmed[0].id:null,supportedIds:confirmed.map(x=>x.id),tentativeIds:pending.map(x=>x.id),familyOrientations:eligibleFamily,opposedSupportedPairs:pairs,determinacyLevel,contrastSummary,assessedCandidates:list.map(x=>x.id)};
    }
    const ontology=axisReport('Ontology'),explanatory=axisReport('Explanatory'),complementary=axisReport('Complementary');
    const activeIds=unique([...(ontology.supportedIds.length?ontology.supportedIds:ontology.tentativeIds.slice(0,2)),...(explanatory.supportedIds.length?explanatory.supportedIds:explanatory.tentativeIds.slice(0,2)),...complementary.supportedIds]);
    // Preserve actual answers, never invent or overstate beliefs.
    const beliefMap=new Map();for(const id of activeIds){const r=byId.get(id);for(const item of r.evidence){if(item.evidence<=0)continue;const current=beliefMap.get(item.questionId)||{...itemInfo(item.questionId),standpoints:[],priority:0};current.standpoints.push(id);current.priority=Math.max(current.priority,Math.abs(item.weight)+(item.counted?1:0));beliefMap.set(item.questionId,current);}}
    if(!beliefMap.size)for(const h of history.filter(h=>h.stage==='Orientation'&&h.answer!=='Not sure'))beliefMap.set(h.questionId,{...itemInfo(h.questionId),standpoints:[],priority:0});
    const beliefs=[...beliefMap.values()].sort((a,b)=>b.priority-a.priority||a.questionId.localeCompare(b.questionId,'en',{numeric:true})).slice(0,8).map(({priority,...b})=>b);
    const open=[];
    for(const t of tensions)open.push({kind:'direct_tension',id:t.id,message:t.message,items:t.questionIds.map(itemInfo)});
    for(const f of assessment.interpretiveFlags)if(!open.some(x=>x.id===f.id)&&!(['reduction_scope','reduction_disambiguation'].includes(f.id)&&agree('S01.2'))&&!(f.id==='physical_ground_tension'&&tensions.some(t=>['physical_vs_nonphysical_entity','physical_vs_neutral_ground'].includes(t.id))))open.push({kind:'interpretive_check',id:f.id,message:f.detail,items:f.targets.filter(id=>qs.has(id)).map(itemInfo)});
    for(const id of activeIds){const c=byId.get(id);for(const issue of c.scope.issues)open.push({kind:'scope',id:`${id}:${issue.code}`,standpointId:id,message:issue.message,items:issue.questionIds.map(itemInfo)});
      for(const a of c.anchors.filter(a=>a.status!=='satisfied'))open.push({kind:'unresolved_anchor',id:`${id}:${a.alternatives.map(e=>e.questionId).join('/')}`,standpointId:id,message:`A required diagnostic commitment for ${c.name} is not confirmed.`,items:a.alternatives.map(e=>({...itemInfo(e.questionId),expected:e.expected}))});}
    const uncertain=history.filter(h=>h.answer==='Not sure').map(h=>itemInfo(h.questionId));
    for(const item of uncertain)if(!open.some(o=>o.items.some(i=>i.questionId===item.questionId)))open.push({kind:'uncertain_response',id:item.questionId,message:'The respondent explicitly chose Not sure; this is not a negative answer.',items:[item]});
    for(const id of [...ontology.supportedIds,...explanatory.supportedIds,...complementary.supportedIds]){
      const c=byId.get(id),unresolved=c.determinacy.comparisons.peers.filter(p=>p.status==='not_tested'||p.status==='mixed'||p.status==='favours_rival');
      if(unresolved.length)open.push({kind:'unresolved_contrasts',id:id+':contrasts',standpointId:id,message:'Some constitutive contrasts remain untested or unresolved; the supported attribution is not necessarily unique.',rivalIds:unresolved.map(p=>p.rivalId),items:unique(unresolved.flatMap(p=>p.questionIds)).map(itemInfo)});
    }
    // Full flags and anchors are retained; report UI can choose how many to show.
    const refs=unique(activeIds.map(id=>byId.get(id).reference).concat(beliefs.map(b=>b.reference)));
    return {version:'0.1',status:provisional?'provisional_preview':'completed_assessment',
      assessmentSummary:{questions:history.length,definedAnswers:history.length-uncertain.length,notSure:uncertain.length,phaseCounts:assessment.counts,consistency:consistency.status,openIssueCount:open.length,openIssueInterpretation:'Number of flagged issues, not a count of independent philosophical questions or all unasked possible distinctions.'},
      ontology,explanatory,complementary,determinacy:{ontology:ontology.determinacyLevel,explanatory:explanatory.determinacyLevel,complementary:complementary.determinacyLevel,interpretation:'Specific support is reported per axis and may coexist with unresolved further distinctions; no combined probability.'},consistency,philosophicalAffinities:candidates,coreBeliefs:beliefs,openIssues:open,uncertainResponses:uncertain,responses:history.map(h=>({...itemInfo(h.questionId),stage:h.stage,sourcePhase:qs.get(h.questionId).phase})),references:refs,
      methodology:{thresholds:{...config},weightStatus:'Heuristic operational draft; not empirically calibrated or philosophically validated.',note:'Affinity is directional agreement with assessed commitments, not a probability. Coverage is assessed conceptual weight. A label is never assigned solely from rejection of competitors. Corroboration requires at least two positive items and, where the model contains multiple groups, distinct positive conceptual groups under default settings. Single-group commitments remain limited to their assessed dimension. Compatible axes are not normalized to 100%. Direct tensions are provisional literal-reading checks.'}};
  }
  function evaluate(history){
    // Enforce completed replay: no skipped or substituted questions and no prematurely finalized result.
    const session=adaptive.createSession(history);
    if(session.nextQuestion().status!=='complete')throw Error('Assessment is incomplete; use preview(history) for non-final data');
    return createReport(session.exportHistory(),false);
  }
  function preview(history=[]){return createReport(history,true);}
  return {evaluate,preview};
}
export {DEFAULTS as OUTCOME_DEFAULTS};
