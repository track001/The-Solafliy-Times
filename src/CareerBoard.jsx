import {CompanyAction,CompanyStatus,useCompanyPreferences} from './CompanyPreferences.jsx';
import {limitCompanies} from './companyPreferences.js';
import NewJobBadge from './NewJobBadge.jsx';
import {CareerPreferences,useCareerOwner,savedProfile} from './CareerPreferences.jsx'
import {personalize} from './careerPreferences.js'
import {JobApplicationBadge} from './JobApplicationEditor.jsx';
import {displayTitle,displayProse} from './editorialTypography.js';
import React,{useState} from 'react';
import {REGIONS,REGION_NOTES,TRACKS,STAGES,specialty,stageOf,fitOf,rankJobs,careerGroups,locationLabel,savedJobId,studentTiming,jobPay} from './careerRanking.js';

function Icon({name,size=14}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{name==='pin'?<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>:name==='case'?<><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18"/></>:<><path d="M15 3h6v6M21 3l-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></>}</svg>
}
export function JobCard({job,rank,saved,toggle,region='All'}){
 const pay=jobPay(job,region),timing=studentTiming(job),f=fitOf(job),id=savedJobId(job,saved),active=!!saved[id],priority=timing.status==='mismatch'?'Eligibility mismatch':rank<=3&&f.band==='recommended'&&timing.status==='aligned'?'Apply first':f.band==='recommended'?'Strong match':f.band==='stretch'?'Stretch · lower priority':'Verify fit';
 return <article className="career-card"><div className="career-card-head"><div><div className="career-rank" data-high={rank<=3&&f.band==='recommended'&&timing.status==='aligned'}><b>{String(rank).padStart(2,'0')}</b><span style={{color:timing.status==='mismatch'?'#efaa9a':f.color}}>{priority}</span></div><h3>{displayTitle(job.title)}<NewJobBadge job={job}/></h3><p className="career-company">{job.company}</p>{job.preferenceReason&&<small className="career-match">{job.preferenceReason}</small>}</div><button type="button" className="career-star" aria-pressed={active} aria-label={(active?'Remove saved job: ':'Save job: ')+job.title} onClick={()=>toggle(id,{...job,kind:'job'})}>{active?'★':'☆'}</button></div>
 <p className="career-location"><Icon name="pin"/>{locationLabel(job,region)}</p><p className="career-student-timing" data-status={timing.status}>{timing.label}</p>{pay.kind==='listed'?<p className="career-pay">{pay.label}</p>:<details className="career-pay-estimate compact-disclosure"><summary><span>{pay.label}</span><small>Market estimate</small></summary><p>{displayProse(pay.reason)}</p>{pay.sources?.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} <Icon name="external" size={11}/></a>)}</details>}
 <div className="career-tags"><span>{specialty(job)}</span><span>{stageOf(job)}</span>{job.workplace&&job.workplace!=='Not specified'&&<span>{job.workplace}</span>}{(job.skills||[]).slice(0,2).map(s=><span key={s}>{s}</span>)}</div>
 {job.deadline&&<p className="career-deadline">Apply by {job.deadline}</p>}
 <details className="compact-disclosure career-details"><summary>Company, requirements & source</summary>
 <p><strong>Location:</strong> {job.location}</p><p><strong>Company:</strong> {job.company}{job.companyDescription?' · '+job.companyDescription:''}</p>
 {job.about&&job.about!==job.companyDescription&&<p>{job.about}</p>}
 <p><strong>Timing:</strong> {displayProse(timing.reason)}</p>{!!job.matchedSkills?.length&&<p><strong>Relevant skills:</strong> {job.matchedSkills.join(', ')}</p>}
 {(job.fitCautions||[]).length>0&&<p className="career-caution"><strong>Check:</strong> {job.fitCautions.join(' · ')}</p>}
 <p><strong>Experience:</strong> {Number.isInteger(job.requiredYears)?job.requiredYears+'+ years extracted':stageOf(job)===STAGES[0]?'Student opportunity; review original':'Review original posting'}</p>
 <p><strong>Clearance / eligibility:</strong> {(job.clearance||[]).join(' · ')||'Not extracted'}</p>
 {!!job.requirements?.length&&<><p><strong>Posting requirements:</strong></p><ul>{job.requirements.map((q,i)=><li key={i}>{q}</li>)}</ul></>}
 {!!job.preferredExperience?.length&&<p><strong>Preferred:</strong> {job.preferredExperience.join(' · ')}</p>}
 <p><strong>Skills mentioned:</strong> {(job.skills||[]).join(', ')||'Review employer posting'}</p>
 <p><strong>Source:</strong> {job.source||'Employer listing'} {job.posted?' · Posted '+job.posted:''}{job.referenceUrl&&job.referenceUrl!==job.url&&<> · <a href={job.referenceUrl} target="_blank" rel="noreferrer">Listing details <Icon name="external" size={11}/></a></>}</p></details>
 <CompanyAction company={job.company}/><div className="career-actions"><a href={job.url} target="_blank" rel="noreferrer">{job.leadType==='indexed'?'Verify & apply':'Review & apply'} <Icon name="external" size={12}/></a><small>{job.verified?'Lead '+job.verified:job.checked?(job.leadType==='indexed'?'Indexed ':'Checked ')+job.checked:'Confirm availability'}</small></div>{active&&<JobApplicationBadge job={saved[id]}/>}</article>
}
function ResourcePanel({title,description,links}){
 return <details className="panel career-resource-panel"><summary>{title}</summary><p className="muted">{description}</p><div className="career-resource-links">{links.map(([label,url])=><a key={url} href={url} target="_blank" rel="noreferrer">{label}<Icon name="external" size={12}/></a>)}</div></details>
}
const searchLocation={COS:'Colorado Springs, CO',DEN:'Denver, CO',WA:'Seattle, WA',IL:'Chicago, IL',All:'United States'};
const roleSearch={'All specialties':'entry level electrical engineer FPGA DSP','DSP / RF & Communications':'signal processing RF engineer','FPGA / Digital Design':'FPGA digital design engineer','Embedded / Firmware':'embedded firmware engineer','Electrical / Hardware':'electrical engineer','Systems / Test':'systems test engineer','Quant / Low-latency Engineering':'low latency FPGA quantitative engineer'};
const localEmployers=[['Keysight','https://jobs.keysight.com/students-and-graduates/'],['Infineon','https://jobs.infineon.com/careers?domain=infineon.com&location=Colorado%20Springs'],['SARA','https://sara.com/careers/'],['L3Harris','https://careers.l3harris.com/'],['CACI','https://www.caci.jobs/locations/colorado/jobs/'],['Colorado Springs Utilities','https://www.csu.org/careers'],['Bridgers & Paxton','https://bridgerspaxtonconsultingengineersinc.applytojob.com/apply/'],['Farnsworth Group','https://www.f-w.com/careers']];
const employerLinks=[['Anduril','https://www.anduril.com/careers/'],['Blue Origin','https://www.blueorigin.com/careers'],['SpaceX','https://www.spacex.com/careers/'],['Boeing','https://jobs.boeing.com/'],['Northrop Grumman','https://www.northropgrumman.com/careers'],['Lockheed Martin','https://www.lockheedmartinjobs.com/'],['RTX','https://careers.rtx.com/'],['L3Harris','https://careers.l3harris.com/'],['Leidos','https://careers.leidos.com/'],['CesiumAstro','https://www.cesiumastro.com/careers'],['IonQ','https://ionq.com/careers'],['Optiver','https://optiver.com/working-at-optiver/'],['IMC','https://www.imc.com/us/careers'],['DRW','https://drw.com/work-at-drw/'],['Hudson River Trading','https://www.hudsonrivertrading.com/careers/']];
function BoardLinks({region,track,stage,query}){
 const loc=searchLocation[region],keyword=query.trim()||roleSearch[track],q=encodeURIComponent(keyword+(stage===STAGES[0]?' internship':stage===STAGES[1]?' new grad':' entry level')),l=encodeURIComponent(loc);
 return <ResourcePanel title="Search additional job boards" description={'Targeted searches for '+loc+'. These may require sign-in; search pages are not ranked as open positions.'} links={[
 ['LinkedIn','https://www.linkedin.com/jobs/search/?keywords='+q+'&location='+l],['Indeed','https://www.indeed.com/jobs?q='+q+'&l='+l],['Glassdoor','https://www.glassdoor.com/Job/jobs.htm?sc.keyword='+q+'&locKeyword='+l],['Handshake','https://app.joinhandshake.com/stu/postings'],['ClearanceJobs','https://www.clearancejobs.com/jobs?keywords='+q+'&location='+l],['ZipRecruiter','https://www.ziprecruiter.com/jobs-search?search='+q+'&location='+l],['USAJOBS','https://www.usajobs.gov/Search/Results?k='+q+'&l='+l],['Adzuna','https://www.adzuna.com/search?q='+q+'&where='+l]
 ]}/>
}
export default function CareerBoard(props){
 const owner=useCareerOwner()
 return <PersonalBoard key={owner||'guest'} {...props} owner={owner}/>
}
function PersonalBoard({owner,career,saved={},toggle}){
 const {limited}=useCompanyPreferences();
 const [profile,apply]=useState(()=>owner?savedProfile():null),[paused,pause]=useState(false)
 const personalizeList=(jobs,savedView)=>personalize(jobs,paused?null:profile,specialty,savedView)

 const [view,V]=useState('location'),[region,R]=useState('COS'),[track,T]=useState('All specialties'),[stage,S]=useState('All stages'),[query,Q]=useState(''),[savedOnly,Z]=useState(false);
 const ranked=personalizeList(limitCompanies(rankJobs(career?.jobs),limited,savedOnly||!!query.trim()||paused),savedOnly),groups=careerGroups(ranked,{view,region,track,stage,query,savedOnly,saved});
 return <section className="career-board"><div><h2>Career opportunities</h2><p className="muted">Student-compatible internships, co-ops and 2027 graduate engineering pathways. Colorado Springs is the first priority; Denver Metro is an intermediate option, followed by Seattle / Bellevue and Chicago Metro. On-site and hybrid engineering roles only. Default lists show up to two roles per employer; search by company for more. NEW marks jobs first discovered in the past week.</p><p className="career-collection muted">{career?.updated?'Last collection: '+new Date(career.updated).toLocaleDateString('en-US',{timeZone:'America/Denver'})+' · '+career.checked+'/'+career.total+' employer queries reached':'Awaiting employer board collection.'}</p></div>
 {owner&&<CareerPreferences owner={owner} profile={profile} apply={apply} paused={paused} pause={pause}/>}<CompanyStatus/>
 <div className="career-controls" aria-label="Group opportunities"><button aria-pressed={view==='location'} onClick={()=>V('location')}>By location</button><button aria-pressed={view==='specialty'} onClick={()=>V('specialty')}>By specialty</button></div>
 <div className="career-controls">{[...REGIONS,['All','All locations']].map(([key,name])=><button key={key} aria-pressed={region===key} onClick={()=>R(key)}>{name}</button>)}</div>
 <div className="career-controls career-filters"><select value={track} aria-label="Engineering specialty" onChange={e=>T(e.target.value)}>{['All specialties',...TRACKS].map(t=><option key={t}>{t}</option>)}</select><select value={stage} aria-label="Career stage" onChange={e=>S(e.target.value)}>{['All stages',...STAGES].map(t=><option key={t}>{t}</option>)}</select><input value={query} aria-label="Search career opportunities" placeholder="Company, role, skill…" onChange={e=>Q(e.target.value)}/><button aria-pressed={savedOnly} onClick={()=>Z(x=>!x)}>☆ Saved only</button></div>
 <p className="career-priority-key"><strong>01–03</strong> highest priority · <strong>04–06</strong> next options · <strong>07–10</strong> lower priority. Verify graduate dates, mandatory requirements, and clearance before applying.</p>
 {groups.map(({key,label,rows})=><section className="career-group" key={key}><div className="career-group-heading"><Icon name={view==='location'?'pin':'case'} size={17}/><h3>{label}</h3>{view==='location'&&<span className="career-region-note">{REGION_NOTES[key]}</span>}<small>{rows.length} of up to 10</small></div>{view==='location'&&rows.length<10&&track==='All specialties'&&stage==='All stages'&&!query.trim()&&!savedOnly&&<p className="muted">Showing a balanced shortlist rather than repeating one employer. Search by employer for additional openings; some boards may be unavailable.</p>}{rows.length?<div className="career-grid">{rows.map((job,i)=><JobCard key={job.url} job={job} rank={i+1} saved={saved} toggle={toggle} region={view==='location'?key:region}/>)}</div>:<p className="muted">No suitable individual openings collected for this group.</p>}</section>)}
 {(region==='COS'||region==='All')&&<ResourcePanel title="Colorado Springs · local employer watchlist" description="Start with these local engineering and student pathways if fewer than ten suitable listings are collected. Employer links are not counted as vacancies." links={localEmployers}/>}
 <BoardLinks region={region} track={track} stage={stage} query={query}/>
 <ResourcePanel title="Employer boards & engineering pathways" description="Explore aerospace, defense, hardware, and trading-technology employers. Confirm individual vacancy status and eligibility at the original source." links={employerLinks}/>
 </section>
}
