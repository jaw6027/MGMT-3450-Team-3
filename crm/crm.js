'use strict';
(() => {
  const KEY = 'profitlane-founder-crm-v1';
  const STAGES = ['Research','Ready for Outreach','Contacted','Responded','Discovery Scheduled','Discovery Complete','Pilot Candidate','Pilot Active','Customer','Not Interested'];
  const PRIORITIES = ['A+','A','B+','B','C'];
  const TYPES = ['Independent Dispatcher','Dispatch Company','Owner-Operator','Small Fleet','Other'];
  const TAGS = ['Rate Negotiation','Deadhead','RPM','Lane Planning','Load Profitability','Fuel / Operating Costs','Route Planning','Time / Scheduling','Owner-Operators','Small Fleets','Dispatcher Training','Human-in-Control / No Forced Dispatch','Load Evaluation','Equipment','Broker Communication'];
  const PILOTS = ['Unknown','Open to discussion','Willing to test','Not now','Declined'];
  const RESPONSES = ['Not contacted','Awaiting response','Responded','No response','Declined'];
  const CHANNELS = ['Not listed','Email','Phone','WhatsApp','Website form','Other'];
  const CRITERIA = [
    ['independent',25,'Strong independent-dispatcher fit','Evidence that their work serves independent dispatching. A business does not need to be a solo operator.'],
    ['operators',20,'Serves owner-operators or small fleets','Award once, even if both apply.'],
    ['negotiation',15,'Public emphasis on rate negotiation','Recorded in public service descriptions.'],
    ['economics',15,'Deadhead, lanes, RPM or load profitability','Award once for one or more supported signals.'],
    ['operations',10,'Route planning, timing, fuel or operating costs','Award once for one or more supported signals.'],
    ['human',5,'Human-in-control / no forced dispatch','Explicitly retains the human’s final decision.'],
    ['contact',5,'Accessible public business contact','Public email or phone; a website alone is insufficient.'],
    ['strategic',5,'Documented strategic advantage','California proximity, dispatcher education or another written reason.']
  ];
  const RESEARCH = [
    ['challenge','Biggest negotiation challenge'],['evaluation','How they determine whether a load is worth accepting'],
    ['factors','Most important load-evaluation factors'],['deadhead','How deadhead influences decisions'],
    ['fuel','How they account for diesel / fuel costs'],['timing','How they account for timing / wait time'],
    ['tools','Current tools and processes'],['missingInfo','Information they wish they had during negotiation'],
    ['missingFactors','Missing factors ProfitLane should consider'],['reaction','Reaction to ProfitLane'],
    ['scoreReaction','Reaction to the 1–100 scoring concept'],['pilotFeedback','Pilot feedback'],
    ['features','Requested features'],['concerns','Objections or concerns'],['interviewNotes','General interview notes']
  ];
  const INSIGHTS = [
    ['problems','Negotiation problems','Rate uncertainty; Missing cost information'],
    ['featureTags','Requested features','Fuel estimates; Transparent formula'],
    ['factorTags','Load-evaluation factors','Deadhead; Fuel; Wait time'],
    ['objectionTags','Objections','Data accuracy; Price'],
    ['themeTags','Feedback themes','Human control; Explainability']
  ];
  const $ = s => document.querySelector(s);
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const copy = x => JSON.parse(JSON.stringify(x));
  const score = p => p.scoreOverride !== null && p.scoreOverride !== '' && p.scoreOverride !== undefined ? Number(p.scoreOverride) : calculated(p);
  const calculated = p => CRITERIA.reduce((n,[k,w]) => n + (p.criteria?.[k] ? w : 0),0);
  const band = n => n >= 90 ? 'Exceptional Fit' : n >= 80 ? 'Strong Fit' : n >= 70 ? 'Good Fit' : n >= 60 ? 'Moderate Fit' : 'Lower Priority';
  const today = () => {const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const due = p => !p.nextFollowup ? 'Unscheduled' : p.nextFollowup < today() ? 'Overdue' : p.nextFollowup === today() ? 'Due Today' : 'Upcoming';
  const dateText = d => d ? new Date(`${d}T12:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) : 'Not listed';
  const pill = (s,c='') => `<span class="pill ${c}">${esc(s)}</span>`;
  const stagePill = p => pill(p.stage,`stage-${STAGES.indexOf(p.stage)}`);
  const localBadge = p => p.localPilot ? '<span class="pill local">Local Pilot Prospect · Potential only</span>' : '';
  const text = v => esc(v || 'Not listed');
  const opts = (values,sel,all) => (all !== undefined ? `<option value="">${esc(all)}</option>` : '') + values.map(v=>`<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(v)}</option>`).join('');
  const field = (name,label,value='',type='text',extra='') => `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
  const select = (name,label,values,value='',extra='') => `<label>${esc(label)}<select name="${name}" ${extra}>${opts(values,value)}</select></label>`;
  const area = (name,label,value='',extra='') => `<label ${extra}>${esc(label)}<textarea name="${name}" maxlength="10000">${esc(value)}</textarea></label>`;
  const dl = pairs => `<dl class="detail-grid">${pairs.map(([k,v])=>`<div class="detail-field"><dt>${esc(k)}</dt><dd>${text(v)}</dd></div>`).join('')}</dl>`;
  let records, view='dashboard', activeId=null, returnFocus=null, toastTimer, storageBlocked=false;
  let filters = freshFilters();
  function freshFilters() {return {q:'',priority:'',stage:'',band:'',state:'',type:'',tag:'',pilot:'',followup:'',sort:'score',best:false,metric:''};}
  function warning(message) {const el=$('#storage-warning');el.textContent=message;el.hidden=false;$('#storage-state').textContent='Unsaved — check storage notice';}
  function validRecord(p) {
    return p && typeof p.id==='string' && typeof p.company==='string' && STAGES.includes(p.stage) && PRIORITIES.includes(p.priority) && Array.isArray(p.tags) && p.tags.every(t=>typeof t==='string') && p.criteria && typeof p.criteria==='object' && p.outreach && typeof p.outreach==='object' && p.research && typeof p.research==='object' && (p.scoreOverride===null || (Number.isFinite(p.scoreOverride) && p.scoreOverride>=0 && p.scoreOverride<=100)) && ['lastContact','nextFollowup'].every(k=>typeof p[k]==='string' && (!p[k] || (/^\d{4}-\d{2}-\d{2}$/.test(p[k]) && !isNaN(Date.parse(p[k])))));
  }
  function load() {
    try {
      const raw=localStorage.getItem(KEY);
      if (raw!==null) {
        const saved=JSON.parse(raw);
        if (saved.version!==1 || !Array.isArray(saved.records) || !saved.records.every(validRecord) || new Set(saved.records.map(p=>p.id)).size!==saved.records.length) throw new Error('Invalid saved format');
        return saved.records;
      }
      return copy(window.PROFITLANE_SEEDS);
    } catch(e) {
      storageBlocked=true;
      warning('Saved data could not be read. The original prospects are shown in memory. Existing browser data has not been overwritten. Export any work from this session; Reset Demo Data explicitly replaces the stored data.');
      return copy(window.PROFITLANE_SEEDS);
    }
  }
  function persist() {
    if(storageBlocked) return false;
    try {localStorage.setItem(KEY,JSON.stringify({version:1,records}));$('#storage-warning').hidden=true;$('#storage-state').textContent='Stored in this browser only';return true;}
    catch(e) {warning('Browser storage is unavailable or full. Changes work in this session but will not survive closing or refreshing. Export a backup before leaving.');return false;}
  }
  function toast(message) {clearTimeout(toastTimer);$('#toast').textContent=message;toastTimer=setTimeout(()=>$('#toast').textContent='',5500);}
  function bestEligible(p) {return !['Customer','Not Interested'].includes(p.stage) && (p.stage==='Ready for Outreach' || ['Overdue','Due Today'].includes(due(p)));}
  function ranked(list) {return [...list].sort((a,b)=> ((['A+','A'].includes(b.priority)?1:0)-(['A+','A'].includes(a.priority)?1:0)) || score(b)-score(a) || PRIORITIES.indexOf(a.priority)-PRIORITIES.indexOf(b.priority) || a.company.localeCompare(b.company));}
  function metricMatch(p,m) {
    if(m==='priority') return ['A+','A'].includes(p.priority);
    if(m==='responses') return p.response==='Responded' || ['Responded','Discovery Scheduled','Discovery Complete','Pilot Candidate','Pilot Active','Customer'].includes(p.stage);
    if(m==='calls') return ['Discovery Scheduled','Discovery Complete'].includes(p.stage);
    if(m==='due') return ['Overdue','Due Today'].includes(due(p));
    return !m || p.stage===m;
  }
  function filtered() {
    let list=records.filter(p=>{
      const hay=JSON.stringify(p).toLocaleLowerCase();
      return (!filters.q || hay.includes(filters.q.toLocaleLowerCase())) && (!filters.priority || p.priority===filters.priority) && (!filters.stage || p.stage===filters.stage) && (!filters.band || band(score(p))===filters.band) && (!filters.state || p.state===filters.state) && (!filters.type || p.customerType===filters.type) && (!filters.tag || p.tags.includes(filters.tag)) && (!filters.pilot || p.pilotInterest===filters.pilot) && (!filters.followup || due(p)===filters.followup) && (!filters.best || bestEligible(p)) && metricMatch(p,filters.metric);
    });
    if(filters.best) return ranked(list);
    return list.sort((a,b)=>{
      switch(filters.sort){
        case 'priority':return PRIORITIES.indexOf(a.priority)-PRIORITIES.indexOf(b.priority) || score(b)-score(a);
        case 'company':return a.company.localeCompare(b.company);
        case 'followup':return (a.nextFollowup||'9999').localeCompare(b.nextFollowup||'9999') || a.company.localeCompare(b.company);
        case 'contact':return (b.lastContact||'').localeCompare(a.lastContact||'') || a.company.localeCompare(b.company);
        default:return score(b)-score(a) || a.company.localeCompare(b.company);
      }
    });
  }
  function dashboard() {
    const metrics=[['Total Prospects',records.length,'all','All researched businesses'],['A+ / High-Priority',records.filter(p=>['A+','A'].includes(p.priority)).length,'priority','A+ and A priority'],['Ready for Outreach',records.filter(p=>p.stage==='Ready for Outreach').length,'Ready for Outreach','Verify details, then reach out'],['Contacted',records.filter(p=>p.stage==='Contacted').length,'Contacted','Currently at Contacted stage'],['Responses',records.filter(p=>metricMatch(p,'responses')).length,'responses','Recorded response or later stage'],['Discovery Calls',records.filter(p=>metricMatch(p,'calls')).length,'calls','Scheduled or completed'],['Pilot Candidates',records.filter(p=>p.stage==='Pilot Candidate').length,'Pilot Candidate','Potential early partners'],['Active Pilots',records.filter(p=>p.stage==='Pilot Active').length,'Pilot Active','Explicitly recorded as active'],['Follow-Ups Due',records.filter(p=>metricMatch(p,'due')).length,'due','Overdue or due today']];
    const next=ranked(records.filter(bestEligible)).slice(0,5);
    return `<div class="intro-strip"><strong>Research, not relationships.</strong><p>The 25 original businesses are prospects only. No prior contact, interest or pilot participation is implied.</p></div>
      <div class="stats">${metrics.map(([label,n,key,hint])=>`<button class="stat-card" data-metric="${key}"><span>${label}</span><strong>${n}</strong><small>${hint}</small><i aria-hidden="true">›</i></button>`).join('')}</div>
      <div class="dash-grid"><section class="panel"><div class="panel-head"><div><p class="kicker">START WITH A CONVERSATION</p><h2>Next on your outreach list</h2><p>Internal fit + priority + outreach readiness.</p></div><button class="text-btn" data-best>View best prospects ›</button></div>${next.length ? next.map(p=>`<article class="next-item"><span class="score-tile" aria-label="Internal lead-fit score ${score(p)} out of 100">${score(p)}</span><div><h3><button class="company-btn" data-open="${esc(p.id)}">${esc(p.company)}</button></h3><p>${esc([p.city,p.state].filter(Boolean).join(', ')||p.serviceArea||'Location not listed')} · Priority ${esc(p.priority)}</p>${localBadge(p)}</div>${stagePill(p)}</article>`).join('') : '<div class="empty"><p>No outreach-ready or due prospects. Review the prospect library to plan a next step.</p></div>'}</section>
      <section class="panel"><div class="panel-head"><div><p class="kicker">FROM RESEARCH TO RELATIONSHIP</p><h2>Your pipeline</h2></div></div><div class="pipeline">${STAGES.map(s=>{const n=records.filter(p=>p.stage===s).length;return `<button data-stage="${s}"><span>${s}</span><b>${n}</b><span class="pipeline-meter"><span style="width:${records.length?n/records.length*100:0}%"></span></span></button>`;}).join('')}</div></section></div>
      <section class="callout"><p class="kicker">LISTEN BEFORE YOU BUILD</p><h2>Every conversation can improve the product.</h2><p>Capture how dispatchers evaluate loads, what information they lack, and their reaction to the proposed 1–100 score. Product Insights counts your structured interview tags; it does not infer findings from prospect marketing.</p><button class="text-btn" data-go="insights">Explore Product Insights ›</button></section>`;
  }
  function filterMarkup() {
    const f=(key,label,values,all)=>`<label>${label}<select data-filter="${key}">${opts(values,filters[key],all)}</select></label>`;
    return `<section class="filters" aria-label="Search and filter prospects"><div class="search-row"><label>Search prospects<input id="prospect-search" type="search" placeholder="Company, location, relevance or notes…" value="${esc(filters.q)}"></label><button class="btn ${filters.best?'amber':''}" data-best aria-pressed="${filters.best}">Best Prospects to Contact Next</button><button class="text-btn" id="clear-filters">Clear all</button></div><details${Object.entries(filters).some(([k,v])=>v && !['q','sort','best','metric'].includes(k))?' open':''}><summary>Filter by priority, stage, fit and more</summary><div class="filter-grid">${f('priority','Priority',PRIORITIES,'All priorities')}${f('stage','Pipeline stage',STAGES,'All stages')}${f('band','Fit Score category',['Exceptional Fit','Strong Fit','Good Fit','Moderate Fit','Lower Priority'],'All score categories')}${f('state','State',[...new Set(records.map(p=>p.state).filter(Boolean))].sort(),'All states')}${f('type','Customer type',TYPES,'All customer types')}${f('tag','Relevance signal',TAGS,'All signals')}${f('pilot','Pilot interest',PILOTS,'All pilot interest')}${f('followup','Follow-up status',['Overdue','Due Today','Upcoming','Unscheduled'],'All follow-ups')}</div></details>${filters.best?'<p class="form-hint" style="margin:15px 0 0">Ready for outreach or due/overdue; excludes Customer and Not Interested. A+/A first, then highest internal fit. Other filters still apply.</p>':''}${filters.metric?`<p class="form-hint" style="margin:15px 0 0">Dashboard selection: ${esc(filters.metric)}. Clear all to remove.</p>`:''}</section>`;
  }
  function prospects() {return `${filterMarkup()}<div class="result-bar"><p id="result-count" aria-live="polite"></p><label>Sort by <select id="sort-prospects"${filters.best?' disabled':''}>${[['score','Highest Fit Score'],['priority','Highest Priority'],['company','Company Name'],['followup','Next Follow-Up'],['contact','Recently Contacted']].map(([v,l])=>`<option value="${v}"${filters.sort===v?' selected':''}>${l}</option>`).join('')}</select></label></div><div id="prospect-results"></div>`;}
  function renderResults() {
    const list=filtered();$('#result-count').textContent=`${list.length} of ${records.length} prospects${filters.best?' · Best-contact ranking':''}`;
    $('#prospect-results').innerHTML=list.length?`<div class="table-wrap"><table><caption class="small" style="text-align:left;padding:12px 16px">ProfitLane Internal Lead-Fit Score · internal assessment only</caption><thead><tr><th>Prospect</th><th>Internal fit</th><th>Stage</th><th>Priority</th><th>Follow-up</th></tr></thead><tbody>${list.map(p=>`<tr><td><button class="company-btn" data-open="${esc(p.id)}">${esc(p.company)}</button><small>${text([p.city,p.state].filter(Boolean).join(', ')||p.serviceArea)}</small>${localBadge(p)}</td><td data-label="Internal lead-fit"><b>${score(p)}/100</b><small>${band(score(p))}</small></td><td data-label="Stage">${stagePill(p)}</td><td data-label="Priority">${pill(p.priority,'priority')}</td><td data-label="Follow-up">${p.nextFollowup?`${pill(due(p),due(p)==='Overdue'?'overdue':due(p)==='Due Today'?'today':'upcoming')}<small>${dateText(p.nextFollowup)}</small>`:'Not listed'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="panel empty"><h3>No matching prospects</h3><p>Try another search or clear the filters. Your records are still here.</p><button class="text-btn" id="empty-clear">Clear all filters</button></div>';
  }
  function followups() {
    return `<div class="intro-strip"><strong>A plan, not an automation.</strong><p>Dates use your browser’s local calendar. Nothing sends emails, texts or reminders. Terminal stages can still have follow-ups if you explicitly set a date.</p></div>${['Overdue','Due Today','Upcoming','Unscheduled'].map(status=>{
      const list=records.filter(p=>due(p)===status).sort((a,b)=>(a.nextFollowup||'').localeCompare(b.nextFollowup||'') || score(b)-score(a));
      return `<section class="followup-group"><h2>${status} <span class="pill">${list.length}</span></h2>${status==='Unscheduled'?`<div class="panel empty"><p>${list.length} prospects have no follow-up date. No dates or previous interactions are invented.</p><button class="text-btn" data-unscheduled>Review unscheduled prospects ›</button></div>`:list.length?list.map(p=>`<article class="followup-card"><div class="followup-date">${dateText(p.nextFollowup)}<small>${status}</small></div><div><h3><button class="company-btn" data-open="${esc(p.id)}">${esc(p.company)}</button></h3><p><strong>Next:</strong> ${text(p.nextAction)}</p><p>Last contact: ${dateText(p.lastContact)} · Channel: ${text(p.channel)}</p><p>${text(p.notes)}</p>${stagePill(p)}</div><button class="btn" data-open="${esc(p.id)}">Review prospect</button></article>`).join(''):`<div class="panel empty"><p>No ${status.toLowerCase()} follow-ups.</p></div>`}</section>`;
    }).join('')}`;
  }
  function insights() {
    const interviewed=records.filter(p=>RESEARCH.some(([k])=>p.research[k]?.trim()) || INSIGHTS.some(([k])=>p.research[k]?.trim()));
    const willing=records.filter(p=>p.pilotInterest==='Willing to test');
    return `<div class="intro-strip"><strong>Count what people actually tell you.</strong><p>Only entered discovery tags contribute to themes. Prospect relevance signals and public marketing do not count as interview findings. Counts are prospects, not tag mentions.</p></div><div class="stats"><div class="stat-card"><span>Prospects with research notes</span><strong>${interviewed.length}</strong><small>Out of ${records.length} prospects</small></div><div class="stat-card"><span>Willing to test</span><strong>${willing.length}</strong><small>Explicitly recorded pilot interest</small></div><div class="stat-card"><span>Score-concept reactions</span><strong>${records.filter(p=>p.research.scoreReaction?.trim()).length}</strong><small>Written feedback captured</small></div></div><div class="insights-grid">${INSIGHTS.map(([key,label])=>{
      const counts=new Map();
      records.forEach(p=>{const unique=new Set((p.research[key]||'').split(';').map(v=>v.trim().toLocaleLowerCase()).filter(Boolean));unique.forEach(t=>{if(!counts.has(t)) counts.set(t,[]);counts.get(t).push(p);});});
      const rows=[...counts].sort((a,b)=>b[1].length-a[1].length || a[0].localeCompare(b[0]));
      return `<section class="panel"><div class="panel-head"><h2>${label}</h2></div>${rows.length?`<div class="insight-list">${rows.map(([tag,ps])=>`<div class="insight-row"><div><strong>${esc(tag)}</strong><b>${ps.length} prospect${ps.length===1?'':'s'}</b></div><small>${ps.map(p=>`<button class="text-btn" data-open="${esc(p.id)}">${esc(p.company)}</button>`).join(' · ')}</small></div>`).join('')}</div>`:`<div class="empty"><h3>No findings recorded yet</h3><p>Open a prospect → Edit prospect → Product research. Add semicolon-separated tags after a real conversation.</p></div>`}</section>`;
    }).join('')}<section class="panel"><div class="panel-head"><h2>Willing to test</h2></div>${willing.length?`<div class="insight-list">${willing.map(p=>`<p><button class="text-btn" data-open="${esc(p.id)}">${esc(p.company)}</button></p>`).join('')}</div>`:'<div class="empty"><h3>No commitments recorded</h3><p>A high internal fit score does not imply interest or willingness to test.</p></div>'}</section></div>`;
  }
  function render(focus=false) {
    const titles={dashboard:['BUILD RELATIONSHIPS. LEARN WHAT MATTERS.','Your next move, in view.','Meet the dispatchers who can help shape ProfitLane.'],prospects:['CUSTOMER ACQUISITION','The right conversations start here.','Research businesses, plan outreach and record what comes next.'],followups:['KEEP THE CONVERSATION GOING','Make the next step clear.','A practical follow-up list, managed by you.'],insights:['PRODUCT RESEARCH','Listen. Learn. Build with dispatchers.','Turn recorded conversations into transparent, useful counts.']};
    const [k,t,d]=titles[view];$('#page-kicker').textContent=k;$('#page-title').textContent=t;$('#page-description').textContent=d;
    document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    $('#nav-count').textContent=records.length;
    $('#view-content').innerHTML=({dashboard,prospects,followups,insights})[view]();
    if(view==='prospects') renderResults();
    if(focus) $('#main').focus({preventScroll:true});
  }
  function navigate(v) {view=v;render(true);window.scrollTo(0,0);}
  function openDialog(id) {const d=$('#'+id);returnFocus=document.activeElement;if(!d.open)d.showModal();d.scrollTop=0;}
  function closeDialog(id) {$('#'+id).close();if(returnFocus?.isConnected)returnFocus.focus();}
  function safeUrl(value) {try {const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
  function contactLinks(p) {
    const web=safeUrl(p.website),source=safeUrl(p.source);
    return `<div class="contact-links">${web?`<a class="btn" href="${esc(web)}" target="_blank" rel="noopener noreferrer">Website ›</a>`:''}${p.email?`<a class="btn" href="mailto:${esc(encodeURIComponent(p.email))}">Email ›</a>`:''}${p.phone?`<a class="btn" href="tel:${esc(p.phone.replace(/[^\d+]/g,''))}">Phone ›</a>`:''}${source?`<a class="btn" href="${esc(source)}" target="_blank" rel="noopener noreferrer">Research source ›</a>`:''}</div>`;
  }
  function detail(id) {
    const p=records.find(p=>p.id===id);if(!p)return;activeId=id;
    $('#dialog-content').innerHTML=`<div class="dialog-head"><div><p class="kicker">PROSPECT RECORD · ${esc(p.priority)} PRIORITY</p><h2 id="dialog-title">${esc(p.company)}</h2>${localBadge(p)}</div><button class="icon-btn" data-close="prospect-dialog" aria-label="Close prospect">×</button></div><div class="dialog-body"><div class="detail-score"><strong>${score(p)}<small>/100</small></strong><div><b>ProfitLane Internal Lead-Fit Score</b><p>${band(score(p))} · ${p.scoreOrigin==='supplied'?'Supplied assessment':p.scoreOverride!==null?'Manual assessment':'Calculated from criteria'}</p><p>Internal assessment, not a business rating or purchase prediction.</p></div></div>${stagePill(p)} ${pill('Pilot interest: '+p.pilotInterest)}${contactLinks(p)}${dl([['Public business email',p.email],['Public business phone',p.phone],['Phone context',p.phoneNote],['City',p.city],['State',p.state],['Service area',p.serviceArea],['Customer type',p.customerType],['Equipment types',p.equipment],['Website',p.website],['Source / Research URL',p.source]])}
      <section class="detail-section"><h3>Why this prospect may fit</h3><div class="tags">${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')||'Not listed'}</div><p class="small" style="margin-top:15px">${text(p.notes)}</p><details><summary>Review internal scoring evidence</summary><p class="small">Criteria total: ${calculated(p)}/100. ${text(p.scoreReason)}</p>${CRITERIA.map(([k,w,label])=>`<p class="small">${p.criteria[k]?'✓':'—'} ${label}: ${p.criteria[k]?w:0}/${w}</p>`).join('')}<p class="small">Strategic reason: ${text(p.strategicReason)}</p><p class="small">Seed criteria reflect only the supplied descriptions, not independent live verification. Missing evidence earns no points. Manual scores may differ.</p></details></section>
      <section class="detail-section"><h3>Contact & follow-up</h3>${dl([['Last contact',p.lastContact?dateText(p.lastContact):''],['Next follow-up',p.nextFollowup?`${dateText(p.nextFollowup)} · ${due(p)}`:''],['Next action',p.nextAction],['Preferred outreach channel',p.channel],['Response status',p.response],['Pilot interest',p.pilotInterest]])}</section>
      <section class="detail-section"><h3>Outreach support</h3><p class="form-hint">Suggested discovery prompts, not evidence of contact or verified personalized claims.</p>${dl([['Why this prospect may care',p.outreach.why],['Suggested discovery angle',p.outreach.angle],['Questions to ask',p.outreach.questions],['Relevant proposed capability',p.outreach.capability],['Outreach notes',p.outreach.notes]])}</section>
      <section class="detail-section"><h3>Product research / discovery</h3>${dl([...RESEARCH.map(([k,l])=>[l,p.research[k]]),...INSIGHTS.map(([k,l])=>[l+' · counted tags',p.research[k]])])}</section></div><div class="dialog-actions"><button class="btn danger" data-delete="${esc(id)}">Delete prospect</button><button class="btn" data-close="prospect-dialog">Close</button><button class="btn primary" data-edit="${esc(id)}">Edit prospect</button></div>`;
    openDialog('prospect-dialog');
  }
  function emptyRecord() {return {id:'',company:'',website:'',email:'',phone:'',phoneNote:'',city:'',state:'',serviceArea:'',customerType:'Independent Dispatcher',equipment:'',priority:'B',stage:'Research',tags:[],criteria:{},strategicReason:'',scoreOverride:null,scoreOrigin:'calculated',scoreReason:'',localPilot:false,lastContact:'',nextFollowup:'',nextAction:'',channel:'Not listed',response:'Not contacted',pilotInterest:'Unknown',notes:'',outreach:{},research:{}};}
  function edit(id) {
    const p=id?records.find(p=>p.id===id):emptyRecord();if(!p)return;activeId=id||null;
    $('#dialog-content').innerHTML=`<form id="prospect-form"><div class="dialog-head"><div><p class="kicker">${id?'UPDATE YOUR RESEARCH':'BUILD A NEW RELATIONSHIP'}</p><h2 id="dialog-title">${id?'Edit prospect':'Add prospect'}</h2></div><button type="button" class="icon-btn" data-cancel aria-label="Cancel editing">×</button></div><div class="dialog-body"><p class="form-hint">Record public business information only. Leave unavailable fields blank; they display as “Not listed.” Nothing is sent to this business.</p>
      <fieldset class="edit-section"><legend>Business & contact details</legend><div class="form-grid">${field('company','Company Name *',p.company,'text','required maxlength="200"')}${select('customerType','Customer Type',TYPES,p.customerType)}${field('website','Website',p.website,'url','placeholder="https://…"')}${field('source','Source / Research URL',p.source,'url','placeholder="https://…"')}${field('email','Public Business Email',p.email,'email')}${field('phone','Public Business Phone',p.phone,'tel')}${field('phoneNote','Phone context (e.g. WhatsApp)',p.phoneNote)}${field('city','City',p.city)}${field('state','State (full name)',p.state,'text','list="state-names"')}<datalist id="state-names">${[...new Set(records.map(p=>p.state).filter(Boolean))].map(s=>`<option value="${esc(s)}">`).join('')}</datalist>${field('serviceArea','Service Area',p.serviceArea)}${field('equipment','Equipment Types',p.equipment)}</div></fieldset>
      <fieldset class="edit-section"><legend>Pipeline & priority</legend><p class="form-hint">Update stages and interest only when supported by actual activity. Priority is independent of contact status.</p><div class="form-grid">${select('priority','Priority',PRIORITIES,p.priority)}${select('stage','Pipeline Stage',STAGES,p.stage)}${select('response','Response Status',RESPONSES,p.response)}${select('pilotInterest','Would they test ProfitLane? / Pilot Interest',PILOTS,p.pilotInterest)}</div></fieldset>
      <fieldset class="edit-section"><legend>Relevance signals</legend><div class="check-grid">${TAGS.map(t=>`<label class="check-label"><input type="checkbox" name="tag" value="${esc(t)}"${p.tags.includes(t)?' checked':''}>${esc(t)}</label>`).join('')}</div></fieldset>
      <fieldset class="edit-section"><legend>ProfitLane Internal Lead-Fit Score</legend><p class="form-hint">Internal outreach assessment only, not an objective business rating or purchase prediction. Review evidence before awarding points. Relevance tags alone do not change this checklist.</p><div class="check-grid">${CRITERIA.map(([k,w,l])=>`<label class="check-label"><input type="checkbox" name="criterion" value="${k}"${p.criteria[k]?' checked':''}>${w} pts · ${l}</label>`).join('')}</div><p class="small" style="margin-top:16px"><strong id="calculated-score">Criteria total: ${calculated(p)}/100</strong></p><div class="form-grid">${field('strategicReason','Documented strategic reason',p.strategicReason)}${field('scoreOverride','Manual score (optional, 0–100)',p.scoreOverride??'','number','min="0" max="100" step="1"')}${area('scoreReason','Reason for manual score',p.scoreReason,'class="span-2"')}</div><p class="form-hint">Leave manual score blank to use the checklist total. An override requires a reason. The first 11 seed scores are supplied assessments.</p><label class="check-label"><input type="checkbox" name="localPilot"${p.localPilot?' checked':''}>Flag as Local Pilot Prospect (potential only, no relationship implied)</label></fieldset>
      <fieldset class="edit-section"><legend>Follow-up plan</legend><div class="form-grid">${field('lastContact','Last Contact Date',p.lastContact,'date',`max="${today()}"`)}${field('nextFollowup','Next Follow-Up Date',p.nextFollowup,'date')}${select('channel','Preferred Outreach Channel',CHANNELS,p.channel)}${field('nextAction','Next Action',p.nextAction)}</div></fieldset>
      <fieldset class="edit-section"><legend>Outreach support</legend><p class="form-hint">Customer discovery, not a finished-product sales promise. Ask experienced dispatchers for feedback on a proposed 1–100 decision-support concept. Keep the dispatcher in control.</p><div class="form-grid">${area('outreach.why','Why this prospect may care',p.outreach.why)}${area('outreach.angle','Suggested discovery angle',p.outreach.angle)}${area('outreach.questions','Questions to ask',p.outreach.questions)}${area('outreach.capability','Most relevant proposed capability',p.outreach.capability)}${area('outreach.notes','Outreach Notes',p.outreach.notes,'class="span-2"')}</div></fieldset>
      <h3 style="margin-bottom:15px">Product research / discovery</h3><p class="form-hint">Enter what they actually said. A blank field means no finding recorded. Research does not automatically advance the pipeline.</p><details class="research-section" open><summary>Load evaluation & negotiation</summary><div class="form-grid">${RESEARCH.slice(0,9).map(([k,l])=>area('research.'+k,l,p.research[k])).join('')}</div></details><details class="research-section" open><summary>Product reaction & pilot feedback</summary><div class="form-grid">${RESEARCH.slice(9).map(([k,l])=>area('research.'+k,l,p.research[k])).join('')}</div></details><details class="research-section" open><summary>Structured tags for Product Insights</summary><div class="form-grid"><p class="form-hint span-2">Separate tags with semicolons. Reuse the same wording across interviews. Counts ignore case, trim spaces and count a prospect once per tag. Examples below are prompts, not findings.</p>${INSIGHTS.map(([k,l,example])=>`<label>${l}<input name="research.${k}" value="${esc(p.research[k]||'')}" placeholder="e.g. ${example}" maxlength="2000"></label>`).join('')}</div></details>
      <fieldset class="edit-section"><legend>General notes</legend>${area('notes','Notes',p.notes)}</fieldset><p id="form-error" class="alert" role="alert" hidden></p></div><div class="dialog-actions"><button class="btn" type="button" data-cancel>Cancel</button><button class="btn primary" type="submit">Save prospect locally</button></div></form>`;
    openDialog('prospect-dialog');
  }
  function saveForm(form) {
    const d=new FormData(form);const prior=records.find(p=>p.id===activeId);const p=prior?copy(prior):emptyRecord();
    const fail=msg=>{$('#form-error').textContent=msg;$('#form-error').hidden=false;$('#form-error').scrollIntoView({block:'center'});};
    ['company','website','email','phone','phoneNote','city','state','serviceArea','equipment','customerType','priority','stage','response','pilotInterest','strategicReason','scoreReason','lastContact','nextFollowup','channel','nextAction','source','notes'].forEach(k=>p[k]=String(d.get(k)||'').trim());
    if(!p.company)return fail('Enter a company name.');
    if([p.website,p.source].some(u=>u&&!safeUrl(u)))return fail('Use an http:// or https:// website or source URL.');
    if(p.phone && !/\d{3}/.test(p.phone.replace(/[^\d]/g,'')))return fail('Enter a business phone containing a number, or leave it blank.');
    p.tags=d.getAll('tag');p.criteria={};const selected=d.getAll('criterion');CRITERIA.forEach(([k])=>p.criteria[k]=selected.includes(k));
    if(p.criteria.strategic&&!p.strategicReason)return fail('Add a documented reason for the strategic-advantage points, or uncheck that criterion.');
    const override=String(d.get('scoreOverride')).trim();p.scoreOverride=override===''?null:Number(override);
    if(p.scoreOverride!==null&&(!Number.isInteger(p.scoreOverride)||p.scoreOverride<0||p.scoreOverride>100))return fail('Manual score must be a whole number from 0 to 100.');
    if(p.scoreOverride!==null&&!p.scoreReason)return fail('Add a reason for the manual internal lead-fit score.');
    p.scoreOrigin=p.scoreOverride===null?'calculated':prior?.scoreOrigin==='supplied'&&p.scoreOverride===prior.scoreOverride&&p.scoreReason===prior.scoreReason?'supplied':'manual';
    p.localPilot=d.has('localPilot');
    ['why','angle','questions','capability','notes'].forEach(k=>p.outreach[k]=String(d.get('outreach.'+k)||'').trim());
    [...RESEARCH,...INSIGHTS].forEach(([k])=>p.research[k]=String(d.get('research.'+k)||'').trim());
    if(!p.id)p.id=globalThis.crypto?.randomUUID?.()||`local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if(!validRecord(p))return fail('Please review the record fields before saving.');
    if(prior)records[records.findIndex(r=>r.id===p.id)]=p;else records.push(p);
    const saved=persist();closeDialog('prospect-dialog');render();toast(saved?'Prospect saved in this browser.':'Changed in this session only. Export a backup before leaving.');
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.view){navigate(b.dataset.view);return;}
    if(b.dataset.go){navigate(b.dataset.go);return;}
    if(b.dataset.open){detail(b.dataset.open);return;}
    if(b.dataset.edit){edit(b.dataset.edit);return;}
    if(b.hasAttribute('data-cancel')){if(!confirm('Discard unsaved edits to this prospect?'))return;if(activeId)detail(activeId);else closeDialog('prospect-dialog');return;}
    if(b.dataset.close){closeDialog(b.dataset.close);return;}
    if(b.dataset.delete){if(confirm('Delete this prospect and all its locally stored notes? This cannot be undone.')){records=records.filter(p=>p.id!==b.dataset.delete);const saved=persist();closeDialog('prospect-dialog');render();toast(saved?'Prospect deleted locally.':'Deleted in this session only; browser storage was not updated.');}return;}
    if(b.hasAttribute('data-best')){filters=freshFilters();filters.best=true;navigate('prospects');return;}
    if(b.hasAttribute('data-stage')){filters=freshFilters();filters.stage=b.dataset.stage;navigate('prospects');return;}
    if(b.hasAttribute('data-metric')){filters=freshFilters();filters.metric=b.dataset.metric==='all'?'':b.dataset.metric;navigate('prospects');return;}
    if(b.hasAttribute('data-unscheduled')){filters=freshFilters();filters.followup='Unscheduled';navigate('prospects');return;}
    if(['clear-filters','empty-clear'].includes(b.id)){filters=freshFilters();render();return;}
    if(b.id==='add-prospect'){edit();return;}
    if(b.id==='score-help'){openDialog('help-dialog');return;}
    if(b.id==='reset-data'){
      if(!confirm('Reset Demo Data? This replaces ALL locally saved prospects, edits and interview notes with the original 25 records. Export a backup first.'))return;
      records=copy(window.PROFITLANE_SEEDS);storageBlocked=false;const saved=persist();filters=freshFilters();render();toast(saved?'Original 25 prospects restored.':'Reset in this session only. Browser storage could not be updated.');return;
    }
    if(b.id==='export-data'){
      const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),records},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`profitlane-crm-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup downloaded. Keep it private; it includes your notes.');
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='prospect-search'){filters.q=e.target.value;renderResults();}
    if(e.target.name==='criterion'){
      const total=[...$('#prospect-form').querySelectorAll('[name=criterion]:checked')].reduce((n,c)=>n+CRITERIA.find(([k])=>k===c.value)[1],0);$('#calculated-score').textContent=`Criteria total: ${total}/100`;
    }
  });
  document.addEventListener('change',e=>{
    if(e.target.dataset.filter){filters[e.target.dataset.filter]=e.target.value;renderResults();}
    if(e.target.id==='sort-prospects'){filters.sort=e.target.value;renderResults();}
  });
  document.addEventListener('submit',e=>{if(e.target.id==='prospect-form'){e.preventDefault();saveForm(e.target);}});
  $('#prospect-dialog').addEventListener('cancel',e=>{if($('#prospect-form')){e.preventDefault();if(confirm('Discard unsaved edits to this prospect?')){if(activeId)detail(activeId);else closeDialog('prospect-dialog');}}});
  window.addEventListener('storage',e=>{if(e.key===KEY){storageBlocked=true;warning('This CRM changed in another tab. This tab will not overwrite those changes. Export unsaved work, then refresh to load the latest saved records.');}});
  $('#score-criteria').innerHTML=CRITERIA.map(([,w,l,h])=>`<div class="criterion"><b>${w} pts</b><div><strong>${l}</strong><p>${h}</p></div></div>`).join('');
  records=load();render();
})();
