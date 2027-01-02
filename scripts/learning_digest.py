"""Compact, source-grounded technical reading lists.

A study note is original editorial context, never a claim about a paper.
Recent articles require a substantive, attributable source excerpt.
"""
import concurrent.futures
import datetime as dt
import email.utils
import html
import re
import urllib.request
import xml.etree.ElementTree as ET

DSP = 'Digital Signal Processing'
EE = 'Electrical Engineering'
QUANT = 'Quantitative Finance'
AI = 'AI & Emerging Technology'
TOPICS = (DSP, EE, QUANT, AI)
# Each matched concept provides a useful lens and an active-recall question.
CONCEPTS = {
 DSP: [
  (r'fft|fourier|spectr|stft|window', 'Frequency analysis', 'A finite observation window changes the spectrum: leakage and frequency resolution depend on the window and record length.', 'How would doubling the observation window change the frequency bins?'),
  (r'filter|fir\b|iir\b|denois', 'Filter design', 'Compare attenuation, phase response, latency, and arithmetic cost before deciding which filter is suitable for real-time use.', 'Would you trade a sharper transition band for more delay?'),
  (r'sampl|adc\b|alias|quantiz', 'Sampling and conversion', 'Signals above half the sample rate can fold into the measured band. Conversion noise and analog filtering matter before the digital processing begins.', 'What would an anti-alias filter need to reject?'),
  (r'beamform|beam alignment|beam prediction|antenna|radar|channel|waveform|mimo|modulat|wireless|gnss|receiver', 'Signals and systems', 'Coherent processing exploits phase and timing relationships between samples or sensors. Calibration errors can undermine the expected gain.', 'What assumption about timing or phase is most important here?'),
  (r'fpga|fixed.point|hardware|real.time', 'Real-time implementation', 'A useful algorithm must fit its throughput, numerical precision, memory, and latency budgets on the target hardware.', 'Which constraint would you measure first on an FPGA?'),
  (r'audio|speech|signal processing|dsp\b|signal detection|signal estimation', 'Signal estimation', 'Noise, interference, and measurement uncertainty change the tradeoff between detecting the desired signal and rejecting unwanted signals.', 'What baseline would tell you whether an estimator actually improved?')
 ],
 EE: [
  (r'fpga|asic|rtl\b|verilog|vhdl|clock|timing|logic synthesis', 'Digital design', 'A functional RTL simulation is only the first step. Timing, clock crossings, resource usage, and reset behavior determine whether the implemented circuit is reliable.', 'What would you verify after synthesis besides functional correctness?'),
  (r'microcontroller|embedded|firmware|soc\b|processor|risc.v|real.time', 'Embedded systems', 'Design around worst-case response time, memory limits, peripheral interfaces, and energy use rather than average benchmark speed.', 'Which interrupt or interface could become the bottleneck?'),
  (r'analog|adc\b|dac\b|sensor|instrumentation|rf\b|antenna|circuit|amplifier', 'Analog and mixed signal', 'Noise, bandwidth, linearity, and input range all influence how much useful information reaches the digital system.', 'Which nonideality would be most visible on an oscilloscope?'),
  (r'pcb\b|power|semiconductor|transistor|mosfet|converter|voltage|electronics|memory protection|radar|mmic|npu|mcu\b', 'Hardware tradeoffs', 'Component ratings alone do not determine system performance. Thermal behavior, parasitics, layout, and load conditions affect real-world reliability.', 'What measurement would distinguish a design limit from a layout problem?')
 ],
 QUANT: [
  (r'microstructure|order book|market making|execution|slippage|liquidity|transaction cost', 'Market microstructure', 'A simulated edge can disappear after spreads, fees, fill probability, and market impact are accounted for.', 'How would you model an order that is only partially filled?'),
  (r'backtest|strategy|trading|forecast|alpha|prediction', 'Research design', 'Separate parameter tuning from evaluation. Time-ordered holdouts and transaction costs help expose strategies that only fit historical noise.', 'What data would you keep untouched until the final test?'),
  (r'portfolio|risk|volatility|derivative|option|pricing|hedg', 'Risk and uncertainty', 'An average return hides the distribution of outcomes. Drawdowns, tail exposure, and dependence between positions are separate risks.', 'Which metric captures losses that an average return misses?'),
  (r'probability|stochastic|quantitative finance|financial econometric|financial market|time series', 'Statistical modeling', 'Financial time series can be nonstationary. A model estimated in one market regime may not remain calibrated in a different regime.', 'How would you test whether model performance changes across regimes?')
 ],
 AI: [
  (r'evaluat|benchmark|reasoning|accuracy|metric|generaliz', 'Model evaluation', 'A benchmark measures performance under a particular test protocol. Contamination, task selection, and compute budgets can make comparisons misleading.', 'Which independent test would give you confidence in the reported result?'),
  (r'inference|latency|compute|quantiz|distill|memory|accelerat|efficien', 'Inference efficiency', 'Lower numerical precision or a smaller model can reduce memory and latency, but quality must be measured on the intended workload.', 'Would you compare time to first token or sustained throughput?'),
  (r'attention|transformer|multimodal|architecture|language model|llm\b|foundation model|neural network', 'Model architecture', 'Architecture controls how information travels through a model. Training data, parameter count, and inference settings complicate comparisons between models.', 'What would a controlled ablation tell you?'),
  (r'agent|prompt injection|safety|robust|security|hallucin|alignment', 'Reliability and safety', 'A model that performs well on ordinary prompts can still misbehave with adversarial inputs or unfamiliar data. Independent verification and limited tool permissions matter.', 'What failure case would you intentionally include in a test suite?'),
  (r'artificial intelligence|machine learning|deep learning|generative ai|ai model', 'Applied machine learning', 'Distinguish a useful demonstration from a repeatable result. Compare against a baseline and inspect limitations on unseen data.', 'Which result would support adoption rather than a proof of concept?')
 ]
}

# Stable primary learning resources; rotate the selection, never invent publication dates.
# title, URL, publisher, concept, takeaway, question, existing DSP/AI filter lane
REFERENCES = {
 DSP: [
  ('When a signal aliases', 'https://www.analog.com/media/en/training-seminars/tutorials/mt-002.pdf', 'Analog Devices', 'Sampling', 'Sampling at a finite rate makes some continuous-time frequencies indistinguishable. An analog anti-alias filter reduces unwanted energy before the ADC.', 'If an ADC samples at 10 kHz, where does a 7 kHz tone appear?', 'Applied DSP'),
  ('The Butterworth filter tradeoff', 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.butter.html', 'SciPy', 'Filter design', 'A Butterworth design has a maximally flat passband. Increasing order steepens its transition, but numerical stability and implementation cost also matter.', 'Compare the frequency response of a second-order and sixth-order low-pass filter.', 'Applied DSP'),
  ('What an FFT window actually does', 'https://docs.scipy.org/doc/scipy/tutorial/signal.html', 'SciPy', 'Frequency resolution', 'A finite record can spread a tone across FFT bins. Window choice trades a wider main lobe for lower sidelobes, changing what nearby tones you can distinguish.', 'Why might two close tones disappear into the same spectral peak?', 'Applied DSP'),
  ('Why second-order sections matter', 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.sosfilt.html', 'SciPy', 'Numerical precision', 'Cascaded second-order sections help avoid numerical errors associated with direct high-order IIR transfer functions. This is particularly relevant when precision is limited.', 'What happens when you quantize coefficients more aggressively?', 'Hardware & FPGA'),
  ('Zero-phase filtering versus real time', 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.sosfiltfilt.html', 'SciPy', 'Phase and latency', 'Forward-backward filtering cancels phase distortion by using future as well as past samples. That makes it appropriate for offline analysis, not a causal streaming filter.', 'How would you handle the same phase requirement in a live system?', 'Applied DSP'),
  ('ADC resolution and the ideal SNR limit', 'https://www.analog.com/media/en/training-seminars/tutorials/MT-001.pdf', 'Analog Devices', 'Quantization', 'For an ideal N-bit ADC and a full-scale sine wave, the quantization-limited SNR is approximately 6.02N + 1.76 dB. Real circuits add other sources of error.', 'How much ideal SNR does one additional bit provide?', 'Hardware & FPGA'),
 ],
 EE: [
  ('Reading an FPGA timing path', 'https://docs.amd.com/r/en-US/ug906-vivado-design-analysis/Timing-Path-Details', 'AMD Vivado documentation', 'Timing closure', 'Setup and hold checks compare arrival time with required time. Negative slack identifies a timing violation, even if an RTL simulation passed.', 'How could inserting a pipeline stage improve setup timing?', ''),
  ('Clock domains and safe crossings', 'https://docs.amd.com/api/khub/documents/du8QRxSeuzL5M3yxyVRWNA/content', 'AMD Vivado documentation', 'Clock-domain crossing', 'Asynchronous signals can cause metastability. A synchronizer is appropriate for some single-bit signals, while multi-bit data often needs a handshake or asynchronous FIFO.', 'Why is synchronizing every bit independently not enough for a data bus?', ''),
  ('How shift registers move data', 'https://www.allaboutcircuits.com/textbook/digital/chpt-12/introduction-to-shift-registers/', 'All About Circuits', 'Sequential logic', 'A shift register moves stored bits on clock edges. Cascading stages creates predictable cycle latency and allows serial-to-parallel or parallel-to-serial conversion.', 'How many clock edges does an eight-stage serial register need to fill?', ''),
  ('Designing around ADC quantization', 'https://www.analog.com/media/en/training-seminars/tutorials/MT-001.pdf', 'Analog Devices', 'Mixed signal', 'The smallest ideal quantization step depends on input range and bit depth. Higher resolution cannot compensate for excess analog noise or an overdriven input.', 'What voltage is one LSB for a 12-bit converter with a 4.096 V range?', ''),
  ('The analog front end before digital processing', 'https://www.analog.com/media/en/training-seminars/tutorials/mt-002.pdf', 'Analog Devices', 'Data acquisition', 'A sampling system needs a suitable analog bandwidth and sample rate. Components before the converter determine whether unwanted frequencies reach the digital domain.', 'Where would you put the anti-alias filter in a sensor signal chain?', ''),
 ],
 QUANT: [
  ('Backtesting without look-ahead bias', 'https://www.quantstart.com/articles/Successful-Backtesting-of-Algorithmic-Trading-Strategies-Part-I/', 'QuantStart', 'Research design', 'A backtest is unreliable when a decision uses information that would not yet have existed. Optimization bias can also make a weak strategy appear convincing.', 'How would you build a chronological train, validation, and test split?', ''),
  ('From a trading hypothesis to a test', 'https://www.quantstart.com/articles/Beginners-Guide-to-Quantitative-Trading/', 'QuantStart', 'Strategy research', 'A research process starts with a testable hypothesis, then evaluates signals, realistic trading costs, and risk. Positive historical returns alone do not establish robustness.', 'What realistic costs would you include in an initial simulation?', ''),
  ('Probability distributions and tail risk', 'https://docs.scipy.org/doc/scipy/tutorial/stats/probability_distributions.html', 'SciPy', 'Probability', 'A probability distribution describes possible outcomes, not just their average. Comparing empirical tails with model assumptions can identify risk that a normal approximation misses.', 'Which sample quantile would you examine for rare large losses?', ''),
  ('Working with a normal distribution', 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.norm.html', 'SciPy', 'Statistical modeling', 'The normal distribution is specified by its mean and standard deviation. Its convenience does not establish that actual financial returns follow a normal distribution.', 'What does a histogram or quantile plot reveal that the mean cannot?', ''),
  ('Measuring generalization instead of fit', 'https://developers.google.com/machine-learning/crash-course', 'Google ML Crash Course', 'Generalization', 'A low training loss is not evidence of generalization. Evaluate on data held out from fitting, and preserve time order when observations have temporal dependence.', 'What could cause the training and test losses to diverge?', ''),
 ],
 AI: [
  ('Why transformers use attention', 'https://huggingface.co/learn/llm-course/en/chapter1/4', 'Hugging Face Course', 'Architecture', 'Attention weights relationships between token representations, allowing the model to use context when producing a prediction. Its computational cost depends on the sequence and implementation.', 'How does the meaning of a token change with its surrounding words?', ''),
  ('From tokens to model outputs', 'https://huggingface.co/learn/llm-course/en/chapter2/2', 'Hugging Face Course', 'Inference', 'Model pipelines combine preprocessing, a forward pass, and postprocessing. Understanding each stage helps diagnose failures that may not originate in the network itself.', 'Where could tokenization introduce errors?', ''),
  ('What a benchmark cannot tell you', 'https://developers.google.com/machine-learning/crash-course', 'Google ML Crash Course', 'Evaluation', 'Good evaluation isolates unseen data and uses metrics that reflect the real task. A single accuracy score can obscure errors on rare classes or important subgroups.', 'When would recall be more informative than overall accuracy?', ''),
  ('Understanding the limits of language models', 'https://huggingface.co/learn/llm-course/en/chapter1/10', 'Hugging Face Course', 'Reliability', 'Language models produce predictions based on learned patterns, not a guaranteed database of facts. Their outputs require verification when correctness matters.', 'How could you evaluate whether an answer is grounded in its source?', ''),
  ('How language models learn representations', 'https://huggingface.co/learn/llm-course/chapter1/8', 'Hugging Face Course', 'Training', 'A model learns statistical patterns through its training objective. The same pretrained representations can be adapted to a downstream task, but performance depends on the task and data.', 'What would you compare when deciding whether to fine-tune a model?', ''),
 ]
}

def clean(s):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', str(s or ''))).split())

def stamp(a):
    raw=a.get('published') or a.get('date') or ''
    try: v=dt.datetime.fromisoformat(raw.replace('Z','+00:00'))
    except (ValueError, TypeError, AttributeError):
        try: v=email.utils.parsedate_to_datetime(raw)
        except (ValueError, TypeError, AttributeError): return None
    return v.replace(tzinfo=dt.timezone.utc) if v.tzinfo is None else v

def match(topic,title):
    if re.search(r'\b(job(s)?|recruiter|hiring|webinar|register|registration|career fair|networking|roundup|week insights|case stud(?:y|ies)|sponsored|discount|giveaway|wind turbine|solar farm|earnings call|price target|stock picks)\b',title,re.I): return None
    for pat,label,note,question in CONCEPTS[topic]:
        if re.search(pat,title,re.I): return label,note,question
    return None

def words(s):
    return set(re.findall(r'[a-z0-9]{3,}',s.lower())) - {'the','and','for','with','from','that','this','into','new'}

def source_detail(value,title):
    # A short exact quotation (at most 23 words) only if it adds concrete information.
    body=clean(value)
    if 'Abstract:' in body: body=body.split('Abstract:',1)[1].strip()
    options=[]
    for sentence in re.split(r'(?<=[.!?])\s+',body):
        tokens=sentence.split()
        if len(tokens)<10 or len(words(sentence)-words(title))<5: continue
        if re.search(r'read more|open the original|read the original|cookie|subscribe|click here|all rights reserved|author.reported|sign up|learn more|^copyright|^abstract:|roundup|case studies|said she was|said he was|was surprised|must.read articles|we.re sharing|this week.s',sentence,re.I): continue
        # Prefer technical evidence or a stated method, not promotional framing.
        if not re.search(r'\b(we|method|model|propos\w*|algorithm|system|design|measure\w*|result\w*|test\w*|evaluat\w*|signal|filter|data|hardware|circuit|latency|risk|market|performance|accuracy|approach|experiment|demonstrat\w*|architecture|training|inference|sample|process)\b',sentence,re.I): continue
        score=len(re.findall(r'\b(propos\w*|method|algorithm|measure\w*|result\w*|evaluat\w*|reduce\w*|improv\w*|experiment\w*|compar\w*|accuracy|latency|precision|throughput|signal|frequency|filter|memory|clock|hardware|model|risk|order book|architecture)\b',sentence,re.I)) + 2*bool(re.search(r'\d',sentence))
        if score<2: continue
        options.append((score,' '.join(tokens[:23]) + ('…' if len(tokens)>23 else '')))
    return max(options,default=(0,''),key=lambda x:x[0])[1]

def paper_candidates(topic):
    cats={DSP:'eess.SP',EE:'cs.AR',QUANT:'q-fin.TR',AI:'cs.LG'}
    try:
        req=urllib.request.Request('https://rss.arxiv.org/rss/'+cats[topic],headers={'User-Agent':'SolafliyTimes/1.0'})
        with urllib.request.urlopen(req,timeout=10) as r: root=ET.fromstring(r.read(2000000))
        return [dict(title=clean(i.findtext('title')),url=i.findtext('link'),source='arXiv · Preprint',date=i.findtext('pubDate') or '',description=clean(i.findtext('description')),lane='Research' if topic==DSP else 'Breakthroughs' if topic==AI else '') for i in root.findall('.//item')[:35] if i.findtext('link')]
    except Exception as err:
        print('Research feed unavailable:',topic,type(err).__name__)
        return []

def study_cards(topic, day):
    refs=REFERENCES[topic]
    offset=day.toordinal()%len(refs)
    cards=[]
    for title,url,source,concept,takeaway,question,lane in refs[offset:]+refs[:offset]:
        cards.append(dict(title=title,url=url,source=source,category=topic,lane=lane,summary=takeaway,summaryType='Editorial study note',learningBrief=dict(kind='study',concept=concept,takeaway=takeaway,question=question)))
    return cards

def build_learning_digest(topic, items, old, read_source, now=None):
    now=now or dt.datetime.now(dt.timezone.utc)
    previous=old.get('sections',{}).get(topic,[])
    ranking=[]
    seen=set()
    for a in list(items)+previous:
        title=clean(a.get('title'))
        url=a.get('url') or ''
        date=stamp(a)
        concept=match(topic,title)
        if not url.startswith('https://') or url in seen or not concept or not date or a.get('learningBrief',{}).get('kind')=='study': continue
        age=(now-date).total_seconds()/86400
        if not -1<=age<=45: continue
        seen.add(url)
        direct='news.google.com' not in url
        ranking.append((int(direct)*4 + int(bool(a.get('description') or a.get('learningBrief')))*2 + max(0,4-age/10),date,a,concept))
    ranking.sort(key=lambda x:(x[0],x[1]),reverse=True)
    # Limit network extraction and retain prior good briefs across runs.
    def enrich(record):
        _,date,a,(concept,takeaway,question)=record
        old_brief=a.get('learningBrief',{})
        if re.match(r'^https?://(?:www\.)?arxiv\.org/abs/', a['url']):
            abstract = clean(a.get('description')).partition('Abstract:')[2].strip()
            if 120 <= len(abstract) <= 8000:
                a = dict(a, abstractText=abstract)
        evidence=source_detail(old_brief.get('evidence'),a['title'])
        if not evidence and 'news.google.com' not in a['url']:
            evidence=source_detail(a.get('description'),a['title'])
        if not evidence and a.get('summaryType')=='Extractive abstract highlights':
            for bullet in reversed(a.get('bullets',[])):
                evidence=source_detail(re.sub(r'^(Problem / context|Method|Reported result):\s*','',bullet),a['title'])
                if evidence: break
        if not evidence and a.get('excerptVersion')==2: evidence=source_detail(a.get('summary'),a['title'])
        if not evidence: evidence=source_detail(read_source(a),a['title'])
        if not evidence: return None
        return {**{k:v for k,v in a.items() if k!='description'},'title':clean(a['title']),'category':topic,'date':date.isoformat(),'summary':evidence,'summaryType':'Source excerpt','bullets':[],'learningBrief':{'kind':'preprint' if 'arxiv' in a['url'].lower() or 'arxiv' in str(a.get('source')).lower() else 'article','concept':concept,'evidence':evidence,'context':takeaway,'question':question}}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        enriched=list(pool.map(enrich,ranking[:12]))
        if sum(a is not None for a in enriched)<4:
            enriched.extend(pool.map(enrich,ranking[12:24]))
    picked=[]
    concepts=set()
    publishers={}
    # Favor topical variety, avoid title duplicates, and limit a single publisher.
    for distinct in (True,False):
        for a in enriched:
            if not a or a in picked: continue
            c=a['learningBrief']['concept']; p=a.get('source','')
            if distinct and c in concepts: continue
            if publishers.get(p,0)>=2: continue
            w=words(a['title'])
            if any(len(w&words(b['title']))/max(1,len(w|words(b['title'])))>=.5 for b in picked): continue
            picked.append(a); concepts.add(c); publishers[p]=publishers.get(p,0)+1
            if len(picked)>=4: break
        if len(picked)>=4: break
    for a in study_cards(topic,now.date()):
        if len(picked)>=6: break
        if not any(b['url']==a['url'] for b in picked): picked.append(a)
    print(topic,':',sum(a['learningBrief']['kind']!='study' for a in picked),'current reads;',sum(a['learningBrief']['kind']=='study' for a in picked),'study reads')
    return picked
