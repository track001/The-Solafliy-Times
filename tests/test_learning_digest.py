import datetime as dt
import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from learning_digest import TOPICS, DSP, EE, QUANT, build_learning_digest

NOW=dt.datetime(2026,12,17,tzinfo=dt.timezone.utc)
def paper(title,url,body,date='2026-12-16'):
    return dict(title=title,url='https://arxiv.org/abs/'+url,source='arXiv · Preprint',date=date,description=body)

class DigestTest(unittest.TestCase):
    def test_fallbacks(self):
        for topic in TOPICS:
            rows=build_learning_digest(topic,[],{},lambda a:'',NOW)
            self.assertGreaterEqual(len(rows),5)
            self.assertLessEqual(len(rows),6)
            self.assertTrue(all(a['learningBrief']['kind']=='study' and not a.get('date') for a in rows))
    def test_relevant_evidence_and_variety(self):
        items=[
          paper('Real-time FFT spectral estimation','1','We evaluate the spectral estimation accuracy using fixed point arithmetic and report results across multiple input noise levels.'),
          paper('FPGA adaptive filter design','2','The proposed system uses a cascaded adaptive filter to adjust coefficients as the signal changes in response to interference.'),
          paper('Hybrid wind turbine power','3','We evaluate the electrical power measured from several large wind turbines operating under turbulent conditions throughout a testing period.'),
          paper('Signal processing workshop registration','4','This method is used for various signal processing events with training data and additional methods for instructors.'),
          paper('Radar signal design','5','We evaluate radar waveform designs across a variety of multiple channel conditions and report the accuracy of signal estimation.','2025-01-01'),
          paper('Signal processing new design','6','Subscribe to our newsletter to learn more about signal design and download additional learning resources.') ]
        rows=build_learning_digest(DSP,items,{},lambda a:'',NOW)
        current=[a for a in rows if a['learningBrief']['kind']!='study']
        self.assertEqual(len(current),2)
        self.assertEqual(len(rows),6)
        self.assertTrue(all(len(a['learningBrief']['evidence'].split())<=23 for a in current))
        self.assertTrue(all(a['learningBrief']['kind']=='preprint' for a in current))
        self.assertTrue(all(a['summary']==a['learningBrief']['evidence'] and a['learningBrief'].get('context') and a['learningBrief'].get('question') for a in current))
    def test_quant_noise(self):
        rows=build_learning_digest(QUANT,[paper('In-Person Networking at Quantitative Finance Events','1','We evaluate trading market data using a quantitative model with several different financial risk measures.')],{},lambda a:'',NOW)
        self.assertTrue(all(a['learningBrief']['kind']=='study' for a in rows))
    def test_sparse_initial_sources_try_more_before_study_fallback(self):
        items=[paper('FFT spectral estimation number '+str(i),str(i),'Subscribe to our newsletter for further updates and information on new technical research.') for i in range(12)]
        items.append(paper('Adaptive filter design','13','We evaluate a fixed point filter implementation using quantized coefficients and measure frequency response accuracy across the passband.',date='2026-12-15'))
        rows=build_learning_digest(DSP,items,{},lambda a:'',NOW)
        self.assertTrue(any(a['url'].endswith('/13') and a['learningBrief']['kind']=='preprint' for a in rows))
if __name__=='__main__':unittest.main()
