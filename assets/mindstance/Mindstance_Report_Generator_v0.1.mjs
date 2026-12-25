/**
 * Mindstance v0.1 — deterministic educational report generator (browser/Node ES module).
 * Pass the Knowledge Base and a completed Outcome Engine report.
 * No network, runtime LLM, telemetry, score recalculation, or changes to attribution.
 */
const AXES=[['ontology','Ontology','Ontological standpoint'],['explanatory','Explanatory','Explanatory standpoints'],['complementary','Complementary','Complementary commitments']];
const STATES={supported:'Supported',tentative:'Tentative',exploratory:'Exploratory',unresolved:'Unresolved',challenged:'Challenged',unassessed:'Unassessed'};
const PHASES=['Orientation','Specification','Verification'];
const OUTCOME_STATES=new Set(['specific_supported','multiple_supported','multiple_supported_with_conflicting_contrasts','broad_orientation','multiple_broad_orientations','tentative','undetermined']);
const DEFAULTS=Object.freeze({maxFocusCards:4,maxTentativePerAxis:2,maxAffinitiesInSummary:8,maxPhilosophers:5,maxExperiments:3,maxChallenges:4,maxOpenIssuesInSummary:3,maxFurtherReading:8});
const SECTION_TITLES=['Your philosophical standpoint','Your philosophical affinities','Your core beliefs','Philosophers to explore','Thought experiments','Challenge your position','Further reading'];
const SECTION_IDS=['standpoint','affinities','core-beliefs','philosophers','thought-experiments','challenge','further-reading'];
const CONSISTENCY={
  not_assessable:['Not assessable','No direct consistency check was applicable to these responses.'],
  limited_evidence:['Limited evidence','Too few direct consistency checks were applicable for a stronger description. No unresolved direct tension was detected in those checks.'],
  unresolved_tensions:['Unresolved tensions','Some answers appear to be in tension under a literal reading. This may reflect ambiguity, rather than inconsistency in your considered beliefs.'],
  no_direct_tension_detected:['No direct tension detected','No tension was detected in the applicable checks. This is not proof of complete logical consistency.']
};
const DETERMINACY={
  undetermined_or_tentative:'Undetermined or tentative',
  specific_support_with_untested_contrasts:'Specific support; some contrasts not tested',
  specific_support_with_tested_contrasts:'Specific support; tested contrasts',
  supported_with_unresolved_contrasts:'Support with unresolved contrasts',
  specific_support_within_assessed_dimension:'Specific support within the assessed dimension'
};
const AXIS_EXPLANATIONS={
 specific_supported:'A specific standpoint meets the provisional attribution criteria. It is not necessarily the only possible interpretation.',
 multiple_supported:'More than one standpoint meets the criteria. These are separate commitments; the report does not assert that they form a fully consistent hybrid.',
 multiple_supported_with_conflicting_contrasts:'Several standpoints meet individual attribution criteria, but their contrasts remain unresolved. No single integrated position is asserted.',
 broad_orientation:'An overall orientation is provisionally indicated; a narrower standpoint has not been established.',
 multiple_broad_orientations:'Several preliminary orientations are indicated. Their relationship has not been resolved.',
 tentative:'Some positions are worth exploring, but no specific standpoint meets the criteria.',
 undetermined:'No specific standpoint is established from the available answers.'
};
// Editorial relevance links: challenge index (0/1) => existing question IDs.
// They select educational material ONLY, not inference weights or compatibility.
const tags={
 O01:[['S08.2','S10.2','S01.1'],['V03.1','V01.1','S01.1']],
 O02:[['S15.1','V01.2','S09.2'],['S01.1','S01.2','V02.1']],
 O03:[['S02.1','S02.2'],['S02.1','S02.2']],
 O04:[['S03.1','Q02'],['S03.1','S03.2']],
 O05:[['S03.2','Q02'],['S03.2','Q03']],
 O06:[['Q03','S04.1'],['S04.1','S09.1','V04.2']],
 O07:[['S04.2','S05.2','S05.1'],['S04.2','S04.3']],
 O08:[['S04.3','Q03'],['S04.3','S06.1','S06.2']],
 O09:[['S05.1','S15.1','V01.2'],['S05.1','S15.2','V04.1']],
 O10:[['S05.2','S15.1','V01.2'],['S05.2','V01.1','V03.1']],
 O11:[['Q05','S06.1','S06.3'],['Q05','S06.1','V04.2']],
 O12:[['S06.2','S09.1','V04.2'],['S06.2','V03.1']],
 O13:[['S06.3','S06.1'],['S06.3','Q05']],
 O14:[['S07.1','S07.2'],['S07.1','S07.2','Q04']],
 E01:[['S08.2','S10.2'],['S08.1','V02.2','V03.1']],
 E02:[['S09.1','V04.2','V03.1'],['S09.2','S15.1','V01.2']],
 E03:[['S09.3','V01.2'],['S09.3','S09.1']],
 E04:[['V03.2','S10.2','S16.1'],['S10.1','S10.2']],
 E05:[['S11.1','S11.2'],['S11.2','S13.1','V03.2']],
 E06:[['S12.1','S12.2','S16.1'],['S12.1','S12.2']],
 E07:[['S13.1','S11.2'],['S13.2','S10.2']],
 E08:[['S14.1','S14.2'],['S14.1','S11.1']],
 C01:[['S15.1','V01.2','Q04'],['S15.1','S15.2','S05.1']],
 C02:[['S15.1','S15.2','S16.1'],['S15.1','S15.2']],
 C03:[['S15.3','S15.1','S15.2'],['S15.3','S15.1']],
 C04:[['S16.2','S16.1'],['S16.2','V03.1','V03.2']],
 C05:[['S16.1','S16.2'],['S16.1','Q04']],
 C06:[['S17.1','V05.2'],['S17.1','S17.2']],
 C07:[['S17.2','V05.2'],['V05.2','S17.2']]
};
const expTags={
 T_MARY:['V03.1','S01.1','S01.2','V01.1'],T_ZOMBIE:['V01.1','V03.2','Q01','S05.2'],T_LIFE:['S09.1','S09.2','S09.3','V04.2'],T_SILICON:['S10.2','S08.2','S13.2','V03.2'],T_ROOM:['S11.1','S11.2','S13.1'],T_SPECTRUM:['S12.2','V03.2','S16.1','S10.1'],T_WHISTLE:['S15.1','S15.2'],T_CLOCKS:['S15.3','S15.1','S15.2'],T_ROOM_EMPTY:['S03.1','S03.2','Q02'],T_TWO_VIEWS:['Q03','S04.2','S05.2','S08.1','V02.2','Q04'],T_STRUCT:['S04.3','V01.1','S06.2'],T_GROUP:['S06.1','Q05','S06.3'],T_PROTO:['S06.2','V04.2','S04.1'],T_COSMOS:['S06.3','Q05'],T_THREE:['S07.1','S07.2'],T_NOVEL:['S09.3','V01.2'],T_ACTION:['S15.1','S15.2','V01.2','S09.2','S09.3'],T_REPLACE:['S02.1','S02.2'],T_CONTENT:['S12.1','S12.2'],T_REACH:['S14.1','S14.2'],T_INTRO:['S16.1','S16.2'],T_LIMIT:['S17.1','V05.2'],T_SUSPEND:['S17.2','V05.2']
};
const unique=arr=>[...new Set(arr)];
const copy=obj=>JSON.parse(JSON.stringify(obj));
const validText=v=>typeof v==='string'&&v.trim()!=='';
const check=(condition,message)=>{if(!condition)throw new Error(message);};
const statusText=s=>STATES[s]??s;
const section=(n,content)=>({number:n,id:SECTION_IDS[n-1],title:SECTION_TITLES[n-1],...content});
const modeOf=status=>status==='supported'?'supported':'explore_only';
const questionSort=(a,b)=>a.questionId.localeCompare(b.questionId,'en',{numeric:true});
export {DEFAULTS as REPORT_DEFAULTS};

export function createReportGenerator(knowledge,options={}){
 const kb=copy(knowledge);
 const cfg={...DEFAULTS,...options};
 for(const key of Object.keys(options))check(Object.hasOwn(DEFAULTS,key),'Unknown report option: '+key);
 for(const [key,value] of Object.entries(cfg))check(Number.isInteger(value)&&value>=1, 'Invalid report limit: '+key);
 check(kb.version==='0.1'&&kb.inference_database_version==='0.1'&&kb.language==='en','Incompatible Knowledge Base');
 const cards=kb.standpoints,exps=kb.thought_experiments,sources=kb.sources;
 check(Object.keys(cards).length===kb.standpoint_count&&kb.standpoint_count===29,'Incomplete Knowledge Base');
 for(const id of Object.keys(cards)){
   check(tags[id]?.length===cards[id].counterarguments.length,'Missing editorial challenge tags: '+id);
   for(const eid of cards[id].thought_experiment_ids)check(exps[eid]&&expTags[eid],'Unknown experiment: '+eid);
 }
 const refObjects=ids=>unique(ids).map(id=>{check(sources[id],'Unknown source: '+id);return {id,...sources[id]};});

 function generate(input){
  // This is a consumer of an already-authoritative completed evaluation, not a
  // replacement for Outcome Engine replay. It rejects provisional/malformed results.
  const outcome=copy(input);
  check(outcome.version===kb.inference_database_version&&outcome.status==='completed_assessment','A compatible completed outcome is required');
  const rr=outcome.philosophicalAffinities;
  check(Array.isArray(rr)&&rr.length===kb.standpoint_count,'Expected all 29 outcome standpoints');
  const results=new Map(rr.map(r=>[r.id,r]));
  check(results.size===rr.length,'Duplicate result ID');
  const responseMap=new Map(outcome.responses.map(r=>[r.questionId,r]));
  check(responseMap.size===outcome.responses.length,'Duplicate response ID');
  check(outcome.responses.length===outcome.assessmentSummary.questions&&outcome.responses.length<=20,'Invalid answer total');
  const unsure=outcome.responses.filter(r=>r.answer==='Not sure').length;
  check(unsure===outcome.assessmentSummary.notSure&&outcome.responses.length-unsure===outcome.assessmentSummary.definedAnswers,'Invalid defined/uncertain answer counts');
  check(outcome.responses.every(r=>['Agree','Disagree','Not sure'].includes(r.answer)&&validText(r.question)&&PHASES.includes(r.stage)),'Invalid response');
  check(outcome.openIssues.length===outcome.assessmentSummary.openIssueCount,'Invalid open issue count');
  for(const r of rr){
    check(cards[r.id]?.name===r.name&&cards[r.id]?.axis===r.axis&&Object.hasOwn(STATES,r.status),'Unrecognized outcome standpoint: '+r.id);
    check(r.affinity===null||Number.isFinite(r.affinity)&&r.affinity>=0&&r.affinity<=1,'Invalid affinity: '+r.id);
    check(Number.isFinite(r.coverage)&&r.coverage>=0&&r.coverage<=1,'Invalid coverage: '+r.id);
    check(r.affinityPercent===(r.affinity===null?null:Math.round(r.affinity*100))&&r.coveragePercent===Math.round(r.coverage*100),'Inconsistent metric fields: '+r.id);
    check(r.status!=='supported'||cards[r.id].specific_assignment!=='exploratory_only','Exploratory standpoint cannot be supported');
    for(const e of r.evidence)check(responseMap.get(e.questionId)?.answer===e.answer,'Evidence not backed by a response: '+e.questionId);
  }
  const datasetRefs=new Set();
  const remember=ids=>{for(const id of ids??[])datasetRefs.add(id);return ids;};
  const focus=[];
  const statusMode=r=>({id:r.id,name:r.name,status:r.status,mode:modeOf(r.status)});
  const mini=r=>({id:r.id,name:r.name,axis:r.axis,family:r.family,status:r.status,statusLabel:statusText(r.status),affinity:r.affinity,affinityPercent:r.affinityPercent,coverage:r.coverage,coveragePercent:r.coveragePercent,determinacy:r.determinacy.level});
  function describe(r){
    const card=cards[r.id];
    remember(card.source_ids);
    return {...mini(r),definition:card.definition,scopeNote:card.scope_note,corePropositions:card.core_propositions,diagnosticQuestions:r.diagnosticQuestions,reasons:r.reasons,scopeNotes:r.scope.notes,supportingArguments:card.supporting_arguments.map(a=>({...a,source_ids:remember(a.source_ids)})),sourceIds:card.source_ids};
  }
  const axes=AXES.map(([key,axis,title])=>{
    const a=outcome[key];
    check(a.axis===axis&&OUTCOME_STATES.has(a.status),'Invalid axis: '+axis);
    const actualSupported=rr.filter(r=>r.axis===axis&&r.status==='supported').map(r=>r.id);
    const actualTentative=rr.filter(r=>r.axis===axis&&['tentative','exploratory'].includes(r.status)).map(r=>r.id);
    check(JSON.stringify(a.supportedIds)===JSON.stringify(actualSupported),'Supported ID mismatch: '+axis);
    check(JSON.stringify(a.tentativeIds)===JSON.stringify(actualTentative),'Tentative ID mismatch: '+axis);
    check(a.primaryId=== (a.status==='specific_supported'?actualSupported[0]:null),'Invalid primary ID: '+axis);
    check(a.status!=='specific_supported'||actualSupported.length===1,'Invalid specific attribution: '+axis);
    check(!a.status.startsWith('multiple_supported')||actualSupported.length>1,'Missing multiple supported positions: '+axis);
    check(actualSupported.length===0||['specific_supported','multiple_supported','multiple_supported_with_conflicting_contrasts'].includes(a.status),'Axis hides supported positions: '+axis);
    return {key,axis,title,status:a.status,headline:a.headline,primaryId:a.primaryId,
      explanation:AXIS_EXPLANATIONS[a.status],supported:actualSupported.map(id=>describe(results.get(id))),
      tentative:actualTentative.slice(0,cfg.maxTentativePerAxis).map(id=>describe(results.get(id))),
      totalTentative:actualTentative.length,familyOrientations:copy(a.familyOrientations),
      determinacy:{code:a.determinacyLevel,label:DETERMINACY[a.determinacyLevel]??a.determinacyLevel,contrastSummary:a.contrastSummary},
      opposedSupportedPairs:a.opposedSupportedPairs.map(p=>({...p,standpointNames:p.standpoints.map(id=>cards[id].name)}))};
  });
  // The most strongly attributed position on each axis has first claim on space;
  // then remaining supported positions; then tentative positions where an axis lacks support.
  const addFocus=id=>{if(focus.length<cfg.maxFocusCards&&!focus.some(x=>x.id===id)){const r=results.get(id);focus.push({...statusMode(r),axis:r.axis});}};
  for(const a of axes)if(a.supported.length)addFocus(a.supported[0].id);
  for(const a of axes)for(const c of a.supported.slice(1))addFocus(c.id);
  for(const a of axes)if(!a.supported.length&&a.tentative.length)addFocus(a.tentative[0].id);
  for(const a of axes)if(!a.supported.length)for(const c of a.tentative.slice(1))addFocus(c.id);
  const named=axes.flatMap(a=>a.supported);
  const tentative=axes.flatMap(a=>a.tentative);
  const allUnknown=outcome.assessmentSummary.definedAnswers===0;
  const branches=axes[0].familyOrientations;
  let summary;
  if(allUnknown)summary='No specific position can be inferred: every answer was Not sure. This does not establish metaphysical agnosticism.';
  else if(named.length)summary='The report identifies '+named.length+' supported '+(named.length===1?'standpoint':'standpoints')+' across the assessed dimensions. These attributions are provisional and may coexist with unanswered or disputed commitments.';
  else if(branches.length)summary='The answers indicate preliminary ontological orientations, but do not establish a specific philosophical position.';
  else if(tentative.length)summary='Some specific theories merit exploration, but none meets the attribution criteria.';
  else summary='The answers do not establish a specific philosophical position. This is an open result, not an error.';
  const standpointSection=section(1,{summary,axes,educationalFocus:focus,notice:'Ontology, explanatory views and complementary commitments are not exclusive alternatives; no combined label or probability is calculated.'});
  // Preserve the ranking and numeric output from the Outcome Engine, while exposing all 29 on demand.
  const fullByAxis=AXES.map(([,axis,title])=>({axis,title,entries:rr.filter(r=>r.axis===axis).map(mini)}));
  const affinitySummary=[];
  const addAffinity=r=>{if(!affinitySummary.some(x=>x.id===r.id))affinitySummary.push(mini(r));};
  for(const r of axes.flatMap(a=>a.supported))addAffinity(results.get(r.id));
  // A large set of supported positions is never truncated, even if it exceeds summary limits.
  for(const f of focus)if(affinitySummary.length<cfg.maxAffinitiesInSummary)addAffinity(results.get(f.id));
  // Surface a high score with challenged diagnostic commitments to teach what affinity cannot mean.
  const scoredChallenge=rr.filter(r=>r.status==='challenged'&&r.affinity!==null&&r.affinity>=0.75).sort((a,b)=>b.affinity-a.affinity||b.coverage-a.coverage||a.id.localeCompare(b.id))[0];
  if(scoredChallenge&&affinitySummary.length<cfg.maxAffinitiesInSummary)addAffinity(scoredChallenge);
  for(const r of rr)if(r.affinity!==null&&affinitySummary.length<cfg.maxAffinitiesInSummary)addAffinity(r);
  const affinitySection=section(2,{generalOrientations:branches,orientationNotice:'Broad orientations are shown qualitatively. This engine does not calculate family-level percentages.',
    summary:affinitySummary,highlightedDiagnosticConflict:scoredChallenge?{...mini(scoredChallenge),reasons:scoredChallenge.reasons,constitutiveContradictions:scoredChallenge.constitutiveContradictions}:null,byAxis:fullByAxis,unassessedCount:rr.filter(r=>r.affinity===null).length,total:rr.length,
    interpretation:'Affinity is agreement with assessed theoretical commitments; coverage is assessed conceptual weight. Neither is a probability, and scores do not sum to 100%. A high affinity does not override diagnostic conflicts.',absenceNotice:affinitySummary.length?'':'No determinate directional affinity is available.'});
  const beliefs=outcome.coreBeliefs.map(b=>{
    const original=responseMap.get(b.questionId);
    check(original?.answer===b.answer&&original.question===b.question&&b.answer!=='Not sure','Core belief not supported by original response');
    return {...b,relatedStandpoints:b.standpoints.map(id=>({...statusMode(results.get(id))})),interpretation:'Verbatim statement and recorded response; the associations are not additional inferred beliefs.'};
  });
  const beliefsSection=section(3,{beliefs,absenceNotice:beliefs.length?'':'No definite core belief was identified from the responses.',notice:'These are the actual statements and answers, not stronger philosophical propositions inferred from them.'});
  // Educational relevance compares only the explicitly tagged responses. All tagged
  // answers remain visible in context, including disagree and not sure.
  const flagged=new Set(outcome.openIssues.flatMap(i=>i.items.map(x=>x.questionId)));
  const context=(ids,theory)=>{
    const r=theory?results.get(theory):null;
    const evidence=new Map((r?.evidence??[]).map(e=>[e.questionId,e]));
    return ids.filter(id=>responseMap.has(id)).map(id=>{
      const x=responseMap.get(id),e=evidence.get(id);
      const strength=x.answer==='Not sure'?2:e?.evidence>0?4+Math.abs(e.evidence):e?.evidence<0?3:1;
      return {questionId:id,question:x.question,answer:x.answer,reference:x.reference,flagged:flagged.has(id),evidenceDirection:e?.evidence>0?'supports_candidate':e?.evidence<0?'challenges_candidate':'not_directional',priority:strength+(flagged.has(id)?3:0)};
    }).sort((a,b)=>b.priority-a.priority||questionSort(a,b));
  };
  const ctxScore=c=>c.length?c[0].priority+0.2*Math.min(2,c.length-1):0;
  const publicContext=c=>c.slice(0,2).map(({priority,...x})=>x);
  const why=c=>c.length?(c.some(x=>x.flagged)?'Linked to a response involved in an open issue.':'Linked to a recorded response on this topic.'): 'Relevant to the standpoint as an educational topic; this distinction was not directly tested by the linked questions.';
  // Keep all named positions in section 1; cap only the pedagogical recommendations.
  const peopleMap=new Map();
  function addPerson(p,f){
    const current=peopleMap.get(p.name);
    if(current){
      if(!current.associations.some(x=>x.standpointId===f.id))current.associations.push({standpointId:f.id,standpointName:f.name,alignment:f.mode,role:p.role,connection:p.connection,sourceIds:remember(p.source_ids)});
      current.sourceIds=unique([...current.sourceIds,...p.source_ids]);return;
    }
    if(peopleMap.size>=cfg.maxPhilosophers)return;
    peopleMap.set(p.name,{name:p.name,associations:[{standpointId:f.id,standpointName:f.name,alignment:f.mode,role:p.role,connection:p.connection,sourceIds:remember(p.source_ids)}],sourceIds:p.source_ids});
  }
  // Round-robin by focus; one author per focus before second authors.
  const peopleFor=f=>[...cards[f.id].philosophers].sort((a,b)=>Number(b.role==='representative')-Number(a.role==='representative'));
  for(let i=0;i<2;i++)for(const f of focus){const p=peopleFor(f)[i];if(p)addPerson(p,f);}
  const peopleSection=section(4,{items:[...peopleMap.values()],absenceNotice:focus.length?'':'No philosophy-specific author has been selected. Start with the introductory readings below.',notice:'Authors are connected to the selected theories in the stated roles; inclusion does not mean endorsement of every claim or that the author shares your beliefs.'});
  // Prefer one distinct experiment per educational focus, then fill remaining places
  // from additional experiments. An unassigned respondent gets neutral exploratory prompts.
  const experiments=[],usedExps=new Set();
  const expForFocus=f=>cards[f.id].thought_experiment_ids.map((eid,i)=>{const c=context(expTags[eid],f.id);return {eid,c,score:ctxScore(c),i};}).sort((a,b)=>b.score-a.score||a.i-b.i);
  const addExperiment=(eid,f,c)=>{
    if(experiments.length>=cfg.maxExperiments||usedExps.has(eid))return;
    usedExps.add(eid);
    const e=exps[eid];
    const otherFocus=focus.filter(x=>cards[x.id].thought_experiment_ids.includes(eid)).map(x=>({...x}));
    experiments.push({...e,source_ids:remember(e.source_ids),relatedStandpoints:otherFocus,selectedFor:f??null,context:publicContext(c),selectionReason:f?why(c):'General educational prompt; no philosophical standpoint is attributed.'});
  };
  for(const f of focus){const e=expForFocus(f).find(e=>!usedExps.has(e.eid));if(e)addExperiment(e.eid,f,e.c);}
  for(const f of focus)for(const e of expForFocus(f))addExperiment(e.eid,f,e.c);
  if(!focus.length)for(const eid of ['T_TWO_VIEWS','T_SUSPEND'])addExperiment(eid,null,allUnknown?[]:context(expTags[eid],null));
  const experimentsSection=section(5,{items:experiments,notice:'Thought experiments are opportunities for reflection. They are not new questionnaire items, empirical evidence or demonstrations that a particular theory is true.'});
  const challenges=[],challengeKeys=new Set();
  const optionsFor=f=>cards[f.id].counterarguments.map((a,i)=>{const c=context(tags[f.id][i],f.id);return {a,i,c,score:ctxScore(c)};}).sort((a,b)=>b.score-a.score||a.i-b.i);
  function addChallenge(f,entry){
    const key=f.id+':'+entry.i;
    if(challenges.length>=cfg.maxChallenges||challengeKeys.has(key))return;
    challengeKeys.add(key);
    challenges.push({id:key,kind:f.mode==='supported'?'counterargument':'exploratory_question',target:f,
      title:entry.a.title,text:entry.a.text,sourceIds:remember(entry.a.source_ids),context:publicContext(entry.c),
      selectionReason:why(entry.c),openProblem:cards[f.id].open_problem});
  }
  for(const f of focus){const choice=optionsFor(f)[0];if(choice)addChallenge(f,choice);}
  for(const f of focus)for(const choice of optionsFor(f))addChallenge(f,choice);
  if(!focus.length){
    challenges.push({id:'general:criteria',kind:'general_reflection',target:null,title:'What would distinguish an explanation?',
      text:'What kind of argument or evidence would help you distinguish a claim about what consciousness is from a claim about how it works?',context:[],sourceIds:remember(['SEP_CON']),selectionReason:'General reflection, not a challenge to an attributed position.'});
    if(cfg.maxChallenges>1)challenges.push({id:'general:uncertainty',kind:'general_reflection',target:null,title:'What would justify choosing?',
      text:'Imagine that two accounts fit the available evidence. What additional reasons would justify preferring one, and what would justify withholding judgment?',context:[],sourceIds:remember(['SEP_SKE']),selectionReason:'General reflection, not an attribution of metaphysical agnosticism.'});
  }
  const contrasts=[],contrastIds=new Set();
  for(const f of focus.filter(x=>x.mode==='supported')){
    const r=results.get(f.id),card=cards[f.id];
    const peers=r.determinacy.comparisons.peers.filter(p=>p.questionIds.length);
    const candidates=peers.map(p=>{
      const other=results.get(p.rivalId);
      const editorial=card.related_theories.find(x=>x.standpoint_id===p.rivalId&&x.relationship==='contrast');
      const unresolved=['not_tested','mixed','favours_rival'].includes(p.status);
      return {p,other,editorial,rank:(unresolved?8:0)+(editorial?4:0)+(other.status==='supported'?8:0)+(other.affinity??0)};
    }).sort((a,b)=>b.rank-a.rank||a.p.rivalId.localeCompare(b.p.rivalId));
    const c=candidates.find(c=>!contrastIds.has([f.id,c.p.rivalId].sort().join(':')));
    if(!c||contrasts.length>=2)continue;
    contrastIds.add([f.id,c.p.rivalId].sort().join(':'));
    const p=c.p,other=c.other;
    // No claim that the two complete theories are mutually exclusive; this is a
    // documented question-level contrast inherited from the Outcome Engine.
    const details=p.questionIds.map(id=>({id,answer:responseMap.get(id)?.answer??'Not asked',question:responseMap.get(id)?.question??null,reference:responseMap.get(id)?.reference??null,
      direction:p.supportingQuestions.includes(id)?'favours_current':p.challengingQuestions.includes(id)?'favours_alternative':'not_determined'}));
    contrasts.push({kind:'question_level_contrast',standpoint:f,alternative:mini(other),alternativeDefinition:cards[other.id].definition,
      relationshipNote:c.editorial?.note??'The operational predictions differ on at least one diagnostic question. This is not a claim of global incompatibility.',
      status:p.status,items:details,sourceIds:remember(unique([r.reference,other.reference].map(url=>Object.keys(sources).find(id=>sources[id].url===url)).filter(Boolean)))});
  }
  const issueLabels={direct_tension:'Direct tension',interpretive_check:'Interpretive question',scope:'Scope clarification',unresolved_anchor:'Unconfirmed commitment',uncertain_response:'Uncertain response',unresolved_contrasts:'Unresolved contrasts'};
  const issuePriority={direct_tension:0,scope:1,interpretive_check:2,unresolved_anchor:3,unresolved_contrasts:4,uncertain_response:5};
  const issues=outcome.openIssues.map((i,n)=>({...i,label:issueLabels[i.kind]??i.kind,originalOrder:n})).sort((a,b)=>(issuePriority[a.kind]??9)-(issuePriority[b.kind]??9)||a.originalOrder-b.originalOrder).map(({originalOrder,...i})=>i);
  const challengeSection=section(6,{items:challenges,contrasts,openIssues:issues,openIssueSummary:issues.slice(0,cfg.maxOpenIssuesInSummary),
    notice:'Objections are invitations to examine your commitments, not refutations. A tentative or exploratory theory is a topic for reflection, not your assigned position.'});
  const preferred=[];
  const addReading=id=>{if(id&&sources[id]&&!preferred.includes(id))preferred.push(id);};
  // Main academic reference for each focus's result (already verified in the KB).
  // Then selected primary papers, counterarguments and thought experiments; no duplicate URLs.
  for(const f of focus){const url=results.get(f.id).reference;addReading(Object.keys(sources).find(id=>sources[id].url===url));}
  for(const f of focus)for(const id of cards[f.id].source_ids.filter(id=>sources[id].type==='primary_philosophical_literature'))addReading(id);
  for(const c of challenges)for(const id of c.sourceIds)addReading(id);
  for(const e of experiments)for(const id of e.source_ids)addReading(id);
  for(const p of peopleSection.items)for(const id of p.sourceIds)addReading(id);
  for(const f of focus)for(const id of cards[f.id].source_ids)addReading(id);
  if(!focus.length)for(const id of ['SEP_CON','SEP_PHY','SEP_DUA','SEP_IDE','SEP_NEU','SEP_SKE'])addReading(id);
  for(const b of beliefs){const id=Object.keys(sources).find(id=>sources[id].url===b.reference);if(id)addReading(id);}
  const readingList=refObjects(preferred.slice(0,cfg.maxFurtherReading));
  remember(readingList.map(r=>r.id));
  const taxonomy=refObjects(kb.methodology.taxonomy_acknowledgements);
  taxonomy.forEach(s=>datasetRefs.add(s.id));
  const registry=refObjects([...datasetRefs]).sort((a,b)=>a.id.localeCompare(b.id));
  // A small number of question-bank links may be outside the Knowledge Base source registry.
  // Preserve them verbatim rather than pretend to have new bibliographic metadata.
  const additionalQuestionReferences=unique(outcome.responses.map(r=>r.reference).filter(validText)).filter(url=>!registry.some(s=>s.url===url));
  const readingSection=section(7,{readingList,sourceRegistry:registry,additionalQuestionReferences,taxonomyAcknowledgements:taxonomy,editorialStatus:kb.status,
    notice:'The listed sources provide academic context. Definitions, challenges and selection rules are editorial syntheses, not direct quotations or validated philosophical classifications.'});
  const cc=CONSISTENCY[outcome.consistency.status];
  check(cc,'Unknown consistency state');
  const assessmentSummary={...outcome.assessmentSummary,consistencyLabel:cc[0],consistencyExplanation:cc[1],
    testedConsistencyChecks:outcome.consistency.testedChecks,availableConsistencyChecks:outcome.consistency.availableChecks,
    unresolvedDirectTensions:outcome.consistency.unresolvedDirectTensions,
    determinacy:axes.map(a=>({axis:a.axis,...a.determinacy})),screeningNotice:outcome.consistency.interpretation};
  return {project:'Mindstance',version:'0.1',language:'en',status:'completed_report',sourceOutcomeVersion:outcome.version,
    knowledgeBaseVersion:kb.version,synthetic:outcome.synthetic===true,description:outcome.synthetic===true?outcome.description??'Synthetic example, not a human result.':null,
    reportTitle:'Your philosophical profile',sections:[standpointSection,affinitySection,beliefsSection,peopleSection,experimentsSection,challengeSection,readingSection],
    assessmentSummary,methodology:{limits:cfg,selection:'Deterministic editorial relevance tags: supported positions are prioritized; tentative or exploratory positions are explicitly marked. Tagged answers and flagged issues rank challenges and experiments within their target cards. The generator does not recalculate inference.',
      attribution:outcome.methodology,knowledgeBase:kb.methodology,disclaimer:'Mindstance v0.1 is an educational tool and unvalidated philosophical assessment. Its results are provisional interpretations, not a diagnosis, probability of truth or judgment of a person.'},
    audit:{responses:outcome.responses,uncertainResponses:outcome.uncertainResponses,
      consistencyChecks:outcome.consistency.checks,contextualFlags:outcome.consistency.contextualFlags,
      // preserve the actual evidence and decisions for all candidates, not just the display shortlist
      outcomeStandpoints:outcome.philosophicalAffinities,openIssues:outcome.openIssues}};
 }
 return {generate,renderMarkdown};
}

// Portable, human-readable reference rendering. The frontend can use structured sections
// instead; this renderer is not the final visual UI. Escape Markdown metacharacters in prose.
const esc=s=>String(s??'').replace(/[\\`*_\[\]<>|]/g,'\\$&').replace(/[\r\n]+/g,' ');
const urlOK=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!/[\s()<>]/.test(s)?s:null;}catch{return null;}};
const mdLink=(name,url)=>{const valid=urlOK(url);return valid?'['+esc(name)+']('+valid+')':esc(name);};
const pct=n=>n===null?'—':n+'%';
const roleLabel=x=>x.replaceAll('_',' ');
export function renderMarkdown(report,options={}){
 const {includeFullAffinities=false,includeAllOpenIssues=false}=options;
 check(report.status==='completed_report'&&report.sections.length===7,'A completed educational report is required');
 const [profile,aff,beliefs,people,experiments,challenge,reading]=report.sections;
 const refs=new Map(reading.sourceRegistry.map(s=>[s.id,s]));
 const cite=ids=>unique(ids??[]).filter(id=>refs.has(id)).map(id=>mdLink(refs.get(id).title,refs.get(id).url)).join(' · ');
 const out=['# MINDSTANCE.','','*Explore the philosophy behind your mind.*',''];
 if(report.synthetic)out.push('**SIMULATED EXAMPLE — not a human assessment.**','',esc(report.description),'');
 const heading=s=>out.push('## '+String(s.number).padStart(2,'0')+' / '+s.title.toUpperCase(),'');
 const renderContext=c=>{if(c.length)for(const x of c)out.push('- '+esc(x.question)+' — **'+esc(x.answer)+'** ('+esc(x.questionId)+')');else out.push('- No linked recorded response; a general educational prompt.');};
 heading(profile);
 out.push(esc(profile.summary),'');
 for(const a of profile.axes){
   out.push('### '+esc(a.title),'');
   if(a.status!=='specific_supported')out.push('**'+esc(a.headline)+'**','');
   out.push(esc(a.explanation),'');
   for(const card of a.supported){
     out.push('**'+esc(card.name)+'** — Supported','',esc(card.definition),'','*Scope:* '+esc(card.scopeNote),'');
     if(card.supportingArguments.length)out.push('A reason to consider this view: '+esc(card.supportingArguments[0].text)+' ('+cite(card.supportingArguments[0].source_ids)+')','');
   }
   if(a.familyOrientations.length)out.push('General orientation: '+a.familyOrientations.map(f=>esc(f.name)+' ('+roleLabel(f.status)+')').join('; '),'');
   if(a.tentative.length){
     out.push('**Additional positions to explore (not assigned):**');
     for(const x of a.tentative)out.push('- '+esc(x.name)+' — '+statusText(x.status)+'. '+esc(x.definition));
     if(a.totalTentative>a.tentative.length)out.push('- '+(a.totalTentative-a.tentative.length)+' further tentative/exploratory candidate(s) in the complete data.');
     out.push('');
   }
   out.push('Determinacy: '+esc(a.determinacy.label),'');
 }
 out.push('*'+esc(profile.notice)+'*','');
 heading(aff);
 out.push(esc(aff.interpretation),'');
 if(aff.generalOrientations.length){
    out.push('**General ontological orientation**');
    for(const f of aff.generalOrientations)out.push('- '+esc(f.name)+': '+roleLabel(f.status));
    out.push('',esc(aff.orientationNotice),'');
 }
 const table=entries=>{
    if(!entries.length)return;
    out.push('| Standpoint | Affinity | Coverage | Status |','|---|---:|---:|---|');
    for(const r of entries)out.push('| '+esc(r.name)+' | '+pct(r.affinityPercent)+' | '+pct(r.coveragePercent)+' | '+r.statusLabel+' |');
    out.push('');
 };
 if(includeFullAffinities){for(const a of aff.byAxis){out.push('**'+esc(a.title)+'**','');table(a.entries);}}
 else if(aff.summary.length){table(aff.summary);out.push('Showing '+aff.summary.length+' of '+aff.total+' standpoints; '+aff.unassessedCount+' have no directional evidence. Full rankings are available in the structured report.','');}
 else out.push(esc(aff.absenceNotice),'');
 if(aff.highlightedDiagnosticConflict&&aff.summary.some(r=>r.id===aff.highlightedDiagnosticConflict.id)){
   const c=aff.highlightedDiagnosticConflict;out.push('**Why high affinity is not enough:** '+esc(c.name)+' has '+pct(c.affinityPercent)+' affinity but is Challenged. '+esc(c.reasons[0]??'The assignment criteria are not met.'),'');
 }
 heading(beliefs);
 out.push(esc(beliefs.notice),'');
 for(const b of beliefs.beliefs){out.push('- **'+esc(b.answer)+'** — '+esc(b.question)+' ('+esc(b.questionId)+')'+(urlOK(b.reference)?' · '+mdLink('Reference',b.reference):''));}
 if(!beliefs.beliefs.length)out.push(esc(beliefs.absenceNotice));
 out.push('');
 heading(people);
 out.push(esc(people.notice),'');
 for(const p of people.items){
   out.push('**'+esc(p.name)+'**');
   for(const a of p.associations)out.push('- '+esc(a.standpointName)+' ('+roleLabel(a.role)+', '+(a.alignment==='supported'?'supported standpoint':'exploratory reading')+'): '+esc(a.connection)+' — '+cite(a.sourceIds));
   out.push('');
 }
 if(!people.items.length)out.push(esc(people.absenceNotice),'');
 heading(experiments);
 out.push(esc(experiments.notice),'');
 for(const e of experiments.items){
   out.push('### '+esc(e.title),'',esc(e.scenario),'','**'+esc(e.question)+'**','');
   if(e.selectedFor)out.push('Selected for: '+esc(e.selectedFor.name)+(e.selectedFor.mode==='supported'?'':' (exploration only)')+'.','');
   out.push(esc(e.selectionReason),'');
   renderContext(e.context);out.push('',cite(e.source_ids),'');
 }
 heading(challenge);
 out.push(esc(challenge.notice),'');
 for(const item of challenge.items){
   out.push('### '+esc(item.title),'');
   if(item.target)out.push((item.target.mode==='supported'?'Challenge to ':'Question to explore: ')+esc(item.target.name),'');
   out.push(esc(item.text),'');
   renderContext(item.context);
   out.push('',cite(item.sourceIds),'');
 }
 if(challenge.contrasts.length){
   out.push('### Nearby alternatives','');
   for(const c of challenge.contrasts){
     out.push('**'+esc(c.standpoint.name)+' / '+esc(c.alternative.name)+'** — '+roleLabel(c.status),'',esc(c.relationshipNote),'',esc(c.alternativeDefinition),'');
     for(const q of c.items)if(q.question)out.push('- '+esc(q.question)+' — **'+esc(q.answer)+'** ('+roleLabel(q.direction)+')');
     const unasked=c.items.filter(q=>q.answer==='Not asked').length;
     if(unasked)out.push('- '+unasked+' further diagnostic '+(unasked===1?'question was':'questions were')+' not asked.');
     if(c.sourceIds.length)out.push('',cite(c.sourceIds));
     out.push('');
   }
 }
 const show=includeAllOpenIssues?challenge.openIssues:challenge.openIssueSummary;
 out.push('### Open issues','');
 if(!show.length)out.push('No specific open issue was flagged by the available checks. This does not imply that every philosophical distinction has been settled.','');
 for(const i of show){
   out.push('**'+esc(i.label)+'** — '+esc(i.message),'');
   for(const q of i.items)out.push('- '+esc(q.question)+' — **'+esc(q.answer)+'** ('+esc(q.questionId)+')');
   out.push('');
 }
 if(show.length<challenge.openIssues.length)out.push((challenge.openIssues.length-show.length)+' additional flagged issue(s) are retained in the structured report.','');
 heading(reading);
 for(const r of reading.readingList)out.push('- '+mdLink(r.title,r.url)+(r.authors?' — '+esc(r.authors):'')+(r.year?' ('+r.year+')':''));
 out.push('','**Taxonomy acknowledgements**','');
 for(const r of reading.taxonomyAcknowledgements)out.push('- '+mdLink(r.title,r.url)+(r.year?' ('+r.year+')':''));
 out.push('',esc(reading.notice),'','---','','## ASSESSMENT SUMMARY','');
 const a=report.assessmentSummary;
 out.push('| Measure | Result |','|---|---|','| Questions | '+a.questions+' |','| Defined answers | '+a.definedAnswers+' |','| Not sure | '+a.notSure+' |','| Consistency | '+esc(a.consistencyLabel)+' |','| Applicable direct checks | '+a.testedConsistencyChecks+' / '+a.availableConsistencyChecks+' |','| Flagged issues | '+a.openIssueCount+' |','',esc(a.consistencyExplanation),'',esc(a.openIssueInterpretation),'','*'+esc(report.methodology.disclaimer)+'*','');
 return out.join('\n');
}
