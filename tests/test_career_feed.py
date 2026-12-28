import datetime, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from career_feed import regions_for,track,stage,make,evaluate,select,legacy_rows,required_years,experience_data,posting_from_page,job_order
TODAY=datetime.date(2026,12,17)
def row(i,location='Colorado Springs, CO',title=None,stage_value=None):
    return dict(title=title or f'Electrical Engineer I - Team {i}',company='Company '+str(i),location=location,workplace='Remote' if 'Remote' in location else 'On-site',url=f'https://example.com/jobs/{i}',about='Electrical hardware testing',requirements=['Bachelor’s in electrical engineering'],experience=['0–2 years of experience'],requiredYears=0,skills=['DSP','PCB design'],checked=TODAY.isoformat(),leadType='direct',**({'stage':stage_value} if stage_value else {}))
class CareerTests(unittest.TestCase):
    def test_locations(self):
        self.assertEqual(regions_for('Washington, District of Columbia, United States'),[])
        self.assertEqual(regions_for('Seattle, WA; Washington, D.C.; Denver, CO'),['DEN','WA'])
        self.assertEqual(regions_for('Louisville, Kentucky'),[])
        self.assertEqual(regions_for('Aurora, Illinois'),['IL'])
        self.assertEqual(regions_for('Remote, United States','Remote'),[])
        self.assertEqual(regions_for('Remote, Canada','Remote'),[])
        self.assertEqual(regions_for('Remote sensing engineer, Denver, CO'),['DEN'])
    def test_exact_metros_and_hybrid(self):
        self.assertEqual(regions_for('Colorado Springs, CO; Broomfield, CO; Bellevue, WA; Chicago, IL'),['COS','DEN','WA','IL'])
        self.assertEqual(regions_for('Colorado Springs, CO','Remote'),[])
        self.assertEqual(regions_for('Colorado Springs, CO','Hybrid'),['COS'])
        self.assertEqual(regions_for('Denver, Colorado'),['DEN'])
        self.assertEqual(regions_for('Fort Collins, Colorado'),[])
        self.assertEqual(regions_for('Colorado, United States'),[])
        self.assertEqual(regions_for('Washington, United States'),[])
        self.assertEqual(regions_for('Aurora, CO'),['DEN'])
        self.assertEqual(regions_for('Aurora, IL'),['IL'])
        self.assertEqual(regions_for('Rockford, IL'),[])
    def test_recruiters_and_non_engineering_never_leak(self):
        titles=['Technical Recruiter – Hardware','Technical Sourcer – Hardware','Marketing Systems Engineer','Desktop Systems Engineer','Hardware Sales Engineer','Mechanical Development Test Engineer, Satellites']
        for i,title in enumerate(titles):
            self.assertIsNone(track(title))
            old=dict(row(i,title=title),track='Electrical / Hardware')
            self.assertEqual(evaluate(old)['fitBand'],'exclude')
            self.assertEqual(select([old],TODAY),[])
            self.assertIsNone(make(title,'Company','Denver, CO','https://example.com/job/1','Electrical engineering degree, technical skills','Employer',mode='On-site'))
        platform=dict(row(10,title='Systems Engineer - Global Development Platform'),about='Enterprise desktop infrastructure',requirements=['Computer science'],skills=[])
        self.assertEqual(select([platform],TODAY),[])
        true_test=dict(row(11,title='Systems Test Engineer'),about='RF electronics testing')
        self.assertEqual(len(select([true_test],TODAY)),1)
    def test_relevant_tracks(self):
        self.assertEqual(track('DSP Engineer I'),'DSP / RF & Communications')
        self.assertEqual(track('FPGA Engineer Intern'),'FPGA / Digital Design')
        self.assertEqual(track('Firmware Engineer'),'Embedded / Firmware')
        self.assertEqual(stage('FPGA Engineer Intern 2027'),'Internship / co-op')
    def test_fit_and_eligibility(self):
        base=evaluate(dict(row(1),title='Electrical Engineer I (2027 Starts)'));self.assertEqual(base['fitBand'],'recommended')
        self.assertEqual(evaluate(dict(row(2),requiredYears=3))['fitBand'],'stretch')
        self.assertEqual(evaluate(dict(row(3),requiredYears=4))['fitBand'],'exclude')
        self.assertEqual(evaluate(dict(row(4),title='Senior FPGA Engineer'))['fitBand'],'exclude')
        cohort=evaluate(dict(row(5),title='Graduate FPGA Engineer',requirements=['Graduating December 2027 to June 2028']))
        self.assertEqual(cohort['fitBand'],'stretch')
        self.assertEqual(cohort['studentTiming']['status'],'mismatch')
        self.assertIn('Confirm graduation/start-date eligibility',cohort['fitCautions'])
    def test_resume_student_timing_and_documented_skills(self):
        graduate=evaluate(dict(row(1),title='Graduate FPGA Engineer',requirements=['Graduation December 2026–June 2027'],skills=['FPGA','Verilog','Vivado','Python','VHDL','ASIC']))
        self.assertEqual(graduate['studentTiming']['status'],'aligned')
        self.assertEqual(graduate['matchedSkills'],['FPGA','Verilog','Vivado','Python'])
        wrong=evaluate(dict(row(2),title='FPGA Engineer Intern Summer 2027',requirements=['Graduation December 2027–June 2028']))
        self.assertEqual(wrong['studentTiming']['status'],'mismatch')
        later=evaluate(dict(row(3),title='FPGA Engineer Intern Summer 2027',requirements=['Must return to school after internship']))
        self.assertEqual(later['studentTiming']['status'],'mismatch')
        school=evaluate(dict(row(4),title='FPGA Engineer Intern Spring 2027',requirements=['Currently enrolled in electrical engineering']))
        self.assertEqual(school['studentTiming']['status'],'aligned')
        master=evaluate(dict(row(5),title='FPGA Engineer Intern',requirements=['Must be currently pursuing a Master’s degree']))
        self.assertEqual(master['studentTiming']['status'],'mismatch')
        limited=evaluate(dict(row(6),title='Graduate FPGA Engineer',requirements=['Graduation December 2026–June 2027'],skills=['ASIC','VHDL']))
        self.assertGreater(graduate['profileScore'],limited['profileScore'])
    def test_ten_independent_pools(self):
        rows=[row(i,loc,title=f'{title} - Team {i}') for i,(loc,title) in enumerate((loc,title) for loc in ['Colorado Springs, CO','Denver, CO','Seattle, WA','Chicago, IL'] for title in ['FPGA Engineer I','Electrical Engineer I','DSP Engineer I'] for _ in range(14))]
        result=select(rows,TODAY)
        for state in ['COS','DEN','WA','IL']:
            for cat in ['FPGA / Digital Design','Electrical / Hardware','DSP / RF & Communications']:
                self.assertEqual(sum(state in j['states'] and j['track']==cat for j in result),12)
    def test_filter_out_expired_and_directories(self):
        valid=row(1)
        self.assertEqual(len(select([valid,dict(row(2),deadline='2026-12-16'),dict(row(3),leadType='directory'),dict(row(4),checked='2026-10-01'),row(5,'Washington, District of Columbia')],TODAY)),1)
    def test_student_internship_and_experience(self):
        desc='<h3>Required Qualifications</h3><p>Currently enrolled in electrical engineering.</p><p>0–2 years of experience.</p><h3>Preferred Qualifications</h3><p>4 years of experience with VHDL.</p>'
        req,pref=experience_data(desc)
        self.assertEqual(required_years(req),0)
        self.assertEqual(required_years(pref),4)
        j=make('FPGA Engineer Intern','Test Co','Seattle, WA','https://example.com/job/1',desc,'Employer',mode='On-site')
        self.assertIsNotNone(j);self.assertEqual(j['stage'],'Internship / co-op');self.assertEqual(j['requiredYears'],0)
    def test_local_specialties_and_entry_level_language(self):
        self.assertEqual(track('Graduate - Applications Engineer','Electrical engineering degree, FPGA and Verilog'), 'FPGA / Digital Design')
        self.assertEqual(track('STEM Intern','Electrical engineering student for R&D'), 'Electrical / Hardware')
        self.assertIsNone(track('STEM Intern','Business administration internship'))
        self.assertIsNone(track('Technical Recruiter - Electronic Systems','Electrical engineering degree'))
        self.assertEqual(track('R&D Software Engineer, Electronic Measurement Systems'),'Electrical / Hardware')
        self.assertEqual(stage('R&D Software Engineer, Electronic Measurement Systems','Upcoming or recent graduate with EE degree'),'Graduate / entry level')
        self.assertEqual(required_years(['0 to 5 years of industry experience']),0)
    def test_static_local_employer_page(self):
        title='Associate, Systems Engineering'
        url='https://jobs.l3harris.com/job/Colorado-Springs-Associate-Systems-Engineering-CO/1234/'
        page='<h1>'+title+'</h1><p>Colorado Springs, CO</p><h2>Job Description</h2><p>RF engineering and electronic systems testing.</p><h2>Qualifications</h2><p>Bachelor’s degree in electrical engineering or pursuing degree.</p><a>Apply now</a>'
        item=posting_from_page('L3Harris',url,title,page)
        self.assertIsNotNone(item)
        self.assertEqual(item['states'],['COS'])
        self.assertIsNone(posting_from_page('L3Harris',url,title,page.replace('Colorado Springs, CO','Dallas, TX')))
        self.assertIsNone(posting_from_page('L3Harris',url,title,page+' This position has been filled'))
        self.assertIsNone(posting_from_page('L3Harris',url,title,'<h1>Search jobs</h1>'))
    def test_local_seed_pool(self):
        import json
        seed=Path(__file__).resolve().parents[1]/'public/data/career-leads.json'
        leads=[j for j in json.loads(seed.read_text())['jobs'] if j.get('localSource')]
        self.assertGreaterEqual(len(leads),8)
        result=select(leads,TODAY)
        self.assertEqual(len(result),len(leads))
        self.assertTrue(all('COS' in j['states'] and j['fitBand']!='exclude' for j in result))
    def test_old_dc_lead_removed(self):
        old={'updated':'2026-12-17T00:00:00Z','jobs':[row(9,'Washington, District of Columbia')]}
        self.assertEqual(select(list(legacy_rows(old)),TODAY),[])

class DiscoveryHistoryTests(unittest.TestCase):
    def test_new_labels_never_reset_on_refresh(self):
        import datetime
        from career_history import track_discoveries, identity
        day=datetime.date(2026,12,28)
        old_job=dict(company='Example',url='https://boards.greenhouse.io/example/jobs/123?gh_jid=123')
        new_job=dict(company='Other',url='https://example.com/jobs/456')
        alternate=dict(old_job,url='https://job-boards.greenhouse.io/example/jobs/123?utm_source=test')
        self.assertEqual(identity(old_job),identity(alternate))
        rows,history=track_discoveries([alternate,new_job],{'jobs':[old_job],'date':'2026-12-27'},day)
        self.assertNotIn('newSince',rows[0]);self.assertEqual(rows[1]['newSince'],'2026-12-28')
        rows2,history2=track_discoveries([alternate,new_job],{'jobs':rows,'discoveryHistory':history},day+datetime.timedelta(days=1))
        self.assertEqual(rows2[1]['newSince'],'2026-12-28')
        _,history3=track_discoveries([alternate],{'jobs':rows2,'discoveryHistory':history2},day+datetime.timedelta(days=2))
        rows4,_=track_discoveries([new_job],{'jobs':[alternate],'discoveryHistory':history3},day+datetime.timedelta(days=10))
        self.assertEqual(rows4[0]['newSince'],'2026-12-28')

if __name__=='__main__':unittest.main()
