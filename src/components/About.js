import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserRound, ArrowUpRight, Wrench, RefreshCw } from 'lucide-react';
import './About.css';
import { MdOutlineCampaign, MdOutlineSchool, MdOutlineHub, MdOutlineBiotech, MdOutlineGroups, MdOutlineInsights } from 'react-icons/md';
import useSabMembers from './useSabMembers';
import AOS from 'aos';
import 'aos/dist/aos.css';
import overviewImage from '../Images/sliders/overview.jpeg';

// Decode entity tokens as text, without rendering member data as HTML.
const memberText = (value) => String(value || '').replace(
  /&(?:#[0-9]+|#x[0-9a-f]+|[a-z][a-z0-9]+);/gi,
  entity => {
    const decoder = document.createElement('textarea');
    decoder.innerHTML = entity;
    return decoder.value;
  }
);

const sabPreviewMembers = [
  { id: 'preview-1', name: 'Prof. Alex Morgan', description: 'Professor of Digital Health, Example University, Ireland' },
  { id: 'preview-2', name: 'Dr. Sam Taylor', description: 'Health Data Scientist, Example Research Institute, United Kingdom' },
  { id: 'preview-3', name: 'Prof. Jordan Lee', description: 'Professor of Cancer Informatics, Example University, United States' },
  { id: 'preview-4', name: 'Dr. Casey Quinn', description: 'Clinical Research Lead, Example Cancer Centre, Ireland' },
  { id: 'preview-5', name: 'Prof. Riley Patel', description: 'Professor of Innovation and Digital Health, Example University' },
  { id: 'preview-6', name: 'Ms. Jamie Walsh', description: 'Patient and Public Involvement Representative, Example Research Forum' },
  { id: 'preview-7', name: 'Dr. Avery Chen', description: 'Director of Oncology Data Research, Example Research Network' },
  { id: 'preview-8', name: 'Mr. Cameron Byrne', description: 'Research Policy and Partnerships Lead, Example Organisation' },
];

const About = () => {
  const sab = useSabMembers();
  const previewSab = process.env.NODE_ENV === 'development' && new URLSearchParams(window.location.search).get('sabPreview') === '1';
  const advisoryMembers = previewSab ? sabPreviewMembers : sab.members;
  const advisoryLoading = previewSab ? false : sab.loading;
  const advisoryError = previewSab ? false : sab.error;
  const retryAdvisory = sab.retry;
  const advisoryPageCount = Math.ceil(advisoryMembers.length / 3);
  const [activeSection, setActiveSection] = useState('about');
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('.about-page .content-section'));
    const update = () => {
      const current = sections.filter(section => section.getBoundingClientRect().top <= 150).pop();
      setActiveSection(current ? current.id : 'about');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const [advisoryPage, setAdvisoryPage] = useState(0);
  useEffect(() => {
    setAdvisoryPage(page => Math.min(page, Math.max(0, advisoryPageCount - 1)));
  }, [advisoryPageCount]);
  const [advisoryPaused, setAdvisoryPaused] = useState(false);
  const [advisoryHovered, setAdvisoryHovered] = useState(false);
  const [advisoryFocused, setAdvisoryFocused] = useState(false);
  const [advisoryVisible, setAdvisoryVisible] = useState(false);
  const [advisoryAutoAllowed, setAdvisoryAutoAllowed] = useState(false);
  const advisoryRef = useRef(null);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 768px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAdvisoryAutoAllowed(mobile.matches && !reducedMotion.matches && !document.hidden);
    update();
    mobile.addEventListener('change', update);
    reducedMotion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    const observer = new IntersectionObserver(([entry]) => setAdvisoryVisible(entry.isIntersecting), { threshold: 0.25 });
    if (advisoryRef.current) observer.observe(advisoryRef.current);
    return () => {
      observer.disconnect();
      mobile.removeEventListener('change', update);
      reducedMotion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    if (advisoryPageCount <= 1 || !advisoryAutoAllowed || !advisoryVisible || advisoryPaused || advisoryHovered || advisoryFocused) return;
    const timer = window.setInterval(() => setAdvisoryPage(page => (page + 1) % advisoryPageCount), 10000);
    return () => window.clearInterval(timer);
  }, [advisoryAutoAllowed, advisoryVisible, advisoryPaused, advisoryHovered, advisoryFocused, advisoryPageCount]);
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true
    });
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="about-page">
      <div className="about-container">
        <aside className="about-sidebar" data-aos="fade-right">
          <nav className="page-navigation" aria-label="On this page">
            <h3>On this page</h3>
            <ul>
              <li><button aria-current={activeSection === 'about' ? 'location' : undefined} onClick={() => scrollToSection('about')}>About</button></li>
              <li><button aria-current={activeSection === 'work-packages' ? 'location' : undefined} onClick={() => scrollToSection('work-packages')}>Work Packages</button></li>
              <li><button aria-current={activeSection === 'motivation' ? 'location' : undefined} onClick={() => scrollToSection('motivation')}>Motivation</button></li>
              <li><button aria-current={activeSection === 'advisory-board' ? 'location' : undefined} onClick={() => scrollToSection('advisory-board')}>Scientific Advisory Board</button></li>
              <li><button aria-current={activeSection === 'interoperability' ? 'location' : undefined} onClick={() => scrollToSection('interoperability')}>Interoperability in Health Care Data</button></li>
              <li><button aria-current={activeSection === 'ehealthhub' ? 'location' : undefined} onClick={() => scrollToSection('ehealthhub')}>The eHealth-Hub for Cancer</button></li>
              <li><button aria-current={activeSection === 'contribution' ? 'location' : undefined} onClick={() => scrollToSection('contribution')}>Contribution to Goals</button></li>
              <li><button aria-current={activeSection === 'ehealth' ? 'location' : undefined} onClick={() => scrollToSection('ehealth')}>eHealth</button></li>
            </ul>
          </nav>
        </aside>

        <main className="about-content">
          <section id="about" className="content-section" data-aos="fade-up">
            <h1>About eHealthHub for Cancer</h1>
            <div className="content-block">
              <p>
              The eHealth-Hub, is a Strand II project  funded under the North South Research Programme (NSRP){' '}
                <a href="https://hea.ie/2021/08/09/hea-launch-e40-million-north-south-research-programme-2021/" 
                   target="_blank" 
                   rel="noopener noreferrer" 
                   className="highlight-link">
                  NSRP North-South Research Programme
                </a>
                . The eHealth-Hub for Cancer is led by the University of Limerick (UL) and Queen's University Belfast (QUB), and partners with clinical and academic researchers from the University College Dublin (UCD), Royal College of Surgeons in Ireland (RCSI), University of Galway (UG), University College Cork (UCC), and Trinity College Dublin (TCD).
              </p>
              <p>
                The Hub also works with European partners on Ireland's readiness for the{' '}
                <Link to="/news/preparing-for-EHDS" className="highlight-link">European Health Data Space (EHDS)</Link>
                , and the University of Limerick leads Ireland's participation in the EU-funded{' '}
                <Link to="/news/ul-leads-ireland-in-eu-candle-cancer-data-project" className="highlight-link">CANDLE cancer data initiative</Link>.
              </p>

            </div>
          </section>

          <section id="work-packages" className="content-section" data-aos="fade-up">
            <h2>Work Packages</h2>
            <div className="content-block">
              <div className="work-packages-list">
                <div className="work-package-item">
                  <div className="wp-card-header"><span className="wp-material-icon"><MdOutlineCampaign size={28} aria-hidden="true" /></span><span className="wp-number">WP1</span></div>
                  <h3 className="wp-title">Project Management and Dissemination</h3>
                </div>
                <div className="work-package-item">
                  <div className="wp-card-header"><span className="wp-material-icon"><MdOutlineSchool size={28} aria-hidden="true" /></span><span className="wp-number">WP2</span></div>
                  <h3 className="wp-title">eHealth-Hub Training Academy for clinical cancer research</h3>
                </div>
                <div className="work-package-item">
                  <div className="wp-card-header"><span className="wp-material-icon"><MdOutlineHub size={28} aria-hidden="true" /></span><span className="wp-number">WP3</span></div>
                  <h3 className="wp-title">eHealth-Hub Foundations for implementing cross-border federated eHealth (Retrospective Study of Data Quality at Source)</h3>
                </div>
                <div className="work-package-item">
                  <div className="wp-card-header"><span className="wp-material-icon"><MdOutlineBiotech size={28} aria-hidden="true" /></span><span className="wp-number">WP4</span></div>
                  <h3 className="wp-title">Development of next-generation cancer data tools to facilitate clinical decisions</h3>
                </div>
                <div className="work-package-item">
                  <div className="wp-card-header"><span className="wp-material-icon"><MdOutlineGroups size={28} aria-hidden="true" /></span><span className="wp-number">WP5</span></div>
                  <h3 className="wp-title">Application of federated all-Ireland cancer eHealth research in cancer</h3>
                </div>
                <div className="work-package-item">
                  <div className="wp-card-header"><span className="wp-material-icon"><MdOutlineInsights size={28} aria-hidden="true" /></span><span className="wp-number">WP6</span></div>
                  <h3 className="wp-title">Population all-island studies cancer to inform public policy</h3>
                </div>
              </div>
            </div>
          </section>

          <section id="motivation" className="content-section" data-aos="fade-up">
            <h2>Motivation</h2>
            <div className="stat-cards">
              <div className="stat-card">
                <span className="stat-number">50%</span>
                <span className="stat-label">Citizens Will Experience Cancer in Their Lifetime</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">40,000+</span>
                <span className="stat-label">Annual Cancer Diagnoses in Ireland</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">10,000+</span>
                <span className="stat-label">Annual Cancer Diagnoses in Northern Ireland</span>
              </div>
            </div>
            <div className="content-block">
              <p>
                Cancer is the leading cause of death on the island of Ireland. Half of all citizens will experience cancer at some stage in their lifetime. 
                Annually, more than 40,000 and 10,000 people are diagnosed with cancer in Ireland (IRE) and Northern Ireland (NI) respectively. 
                With an aging demographic, the population greater than 65 years is estimated to more than double in the next 25 years{' '}
                <a href="https://assets.gov.ie/9315/6f1592a09583421baa87de3a7e9cb619.pdf" target="_blank" rel="noopener noreferrer" className="reference-link">
                  National Cancer Strategy 2017-2026
                </a>{' '}
                <a href="https://www.northernireland.gov.uk/sites/default/files/consultations/health/doh-cancer-strategy-2021-2031.PDF" target="_blank" rel="noopener noreferrer" className="reference-link">
                  A Cancer Strategy for Northern Ireland 2021-2031
                </a>
              </p>
              <div className="info-card">
                <p>
                  Cancer is identified as a priority for increased cross-border collaboration, particularly with the reinvigoration of the{' '}
                  <a href="https://www.cancer.gov/about-nci/organization/cgh/events/ireland-northern-ireland-nci-cancer-consortium-mou" target="_blank" rel="noopener noreferrer" className="highlight-link">
                    Ireland-Northern Ireland-US National Cancer Institute Memorandum of Understanding
                  </a>
                </p>
              </div>
            </div>
          </section>

          <section id="advisory-board" className="content-section" data-aos="fade-up">
            <h2 className="advisory-heading"><Users size={27} aria-hidden="true" /><span>eHealth Hub for Cancer Scientific Advisory Board</span></h2>
            <div className="content-block"> 
              {previewSab && <p className="sab-preview-notice">Layout preview — fictional sample members. These are not the actual advisory board.</p>}
              <div className="advisory-carousel" ref={advisoryRef}
                onMouseEnter={() => setAdvisoryHovered(true)} onMouseLeave={() => setAdvisoryHovered(false)}
                onFocusCapture={() => setAdvisoryFocused(true)}
                onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setAdvisoryFocused(false); }}
                onTouchStart={() => setAdvisoryPaused(true)}>
              <div className="advisory-board-grid" id="advisory-members" data-page={advisoryPage}>
                {advisoryLoading && <p role="status">Loading advisory board members…</p>}
                {advisoryError && <div className="advisory-unavailable" role="alert">
                  <span className="advisory-unavailable-icon"><Wrench size={27} strokeWidth={1.6} aria-hidden="true" /></span>
                  <h3>{advisoryError === 'unavailable' ? 'A little update behind the scenes' : 'Temporarily unavailable'}</h3>
                  <p>{advisoryError === 'unavailable'
                    ? 'Our advisory board section is being updated. Please check back soon.'
                    : 'We couldn’t load the advisory board right now. Please try again in a moment.'}</p>
                  <button type="button" className="advisory-retry" onClick={retryAdvisory}><RefreshCw size={16} aria-hidden="true" />Try again</button>
                </div>}
                {!advisoryLoading && !advisoryError && advisoryMembers.length === 0 && <p>Advisory board members will be listed here soon.</p>}
                {advisoryMembers.map((member, index) => (
                  <div className={`advisory-member${Math.floor(index / 3) !== advisoryPage ? ' advisory-page-hidden' : ''}`} key={member.id}>
                    <span className="advisory-avatar"><UserRound size={23} aria-hidden="true" /></span>
                    <div className="member-info">
                      <h4>{member.profile_url ? <a href={member.profile_url} target="_blank" rel="noopener noreferrer" className="member-link">
                        {memberText(member.name)}<ArrowUpRight size={16} aria-hidden="true" />
                        <span className="advisory-sr-only"> (opens in a new tab)</span>
                      </a> : memberText(member.name)}</h4>
                      <p>{memberText(member.description)}</p>
                    </div>
                  </div>
                ))}
              </div>
              {advisoryPageCount > 1 && <nav className="advisory-pagination" aria-label="Advisory board pages">
                {Array.from({ length: advisoryPageCount }, (_, page) => (
                  <button key={page} type="button" aria-controls="advisory-members"
                    aria-label={`Show advisory board page ${page + 1}`}
                    aria-current={advisoryPage === page ? 'page' : undefined}
                    onClick={() => { setAdvisoryPage(page); setAdvisoryPaused(true); }}>{page + 1}</button>
                ))}
                <span className="advisory-page-status">Page {advisoryPage + 1} of {advisoryPageCount}</span>
              </nav>}
              </div>
            </div>
          </section>

          <section id="interoperability" className="content-section" data-aos="fade-up">
            <h2>Interoperability in Health Care Data</h2>
            <div className="content-block">
              <div className="feature-card">
                <h3>OMOP Common Data Model (CDM)</h3>
                <hr/>
                <p>
                  The Observational Medical Outcomes Partnership (OMOP) Common Data Model (CDM) enables the capture of information 
                  (e.g., encounters, patients, providers, diagnoses, drugs, measurements and procedures) in the same way across different institutions. 
                  This can assist organization overcome traditional challenges when comparing health data across systems.
                </p>
              </div>
              
              <div className="key-points">
                <h3>Key Benefits</h3>
                <ul>
                  <li>Standardizes format and content of observational data</li>
                  <li>Enables application of standardized tools and methods</li>
                  <li>Facilitates data integration across healthcare organizations</li>
                  <li>Supports efficient querying for research purposes</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="ehealthhub" className="content-section" data-aos="fade-up">
            <h2>The eHealth-Hub for Cancer</h2>
            <div className="image-container" data-aos="fade-up">
              <img src={overviewImage} alt="eHealth Hub Overview" className="feature-image" />
            </div>
            <div className="content-block">
              <p>
                This proposal will establish a multidisciplinary all-Island framework for federated cancer eHealth research using OMOP-CDM, 
                build skills and capacity for real-world data analysis, such that Ireland and NI can prosper in EU and global eHealth cancer 
                research and improve patient quality-of-care.
              </p>
            </div>
          </section>

          <section id="contribution" className="content-section" data-aos="fade-up">
            <h2>Contribution of eHealth-Hub to national, shared island and EU goals</h2>
            <div className="contribution-grid">
              <div className="contribution-item">
                <div className="contribution-icon">📊</div>
                <p>Inform evidence-based policy</p>
              </div>
              <div className="contribution-item">
                <div className="contribution-icon">🤝</div>
                <p>Enable increased EU, US and global research collaborations</p>
              </div>
              <div className="contribution-item">
                <div className="contribution-icon">🔬</div>
                <p>Support clinical trials design and research</p>
              </div>
              <div className="contribution-item">
                <div className="contribution-icon">⚡</div>
                <p>Provide next-generation clinical decision-making tools</p>
              </div>
              <div className="contribution-item">
                <div className="contribution-icon">🏥</div>
                <p>Deliver research for individualized healthcare</p>
              </div>
              <div className="contribution-item">
                <div className="contribution-icon">🔄</div>
                <p>Enable real-time data access for cross-border health care</p>
              </div>
            </div>
          </section>

          <section id="ehealth" className="content-section" data-aos="fade-up">
            <h2>eHealth</h2>
            <div className="content-block">
              <p>
                eHealth is a key pillar in health care reform, prioritized in Programme for Government, Sláintecare, and the Project 
                Ireland 2040 National Development Plan and the eHealth strategy for Ireland. The Organisation of European Cancer 
                Institutes (OECI) have highlighted a need for systems to digitize and harmonize patient data.
              </p>
              <div className="info-card">
                <p>
                  eHealth initiatives are integral to European Commission EU4Health (2021-2027), Europe's Beating Cancer Plan and 
                  Horizon Europe Conquering Cancer: Mission Possible (2021-27). This proposal also addresses United Nations SDGs 3 
                  (Health and well being).
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default About;