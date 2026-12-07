import React, { useState } from 'react';
import { Github, Archive, ArrowUpRight, Database } from 'lucide-react';
import './CodeData.css';

const repositories = [
  {
    name: 'OMOP ETL Setup',
    description: 'Prepare an OMOP CDM 5.4 database in PostgreSQL: schemas, users, roles, tables, primary keys and indices. Includes optional CSV loading and Achilles steps, plus a local Docker configuration.',
    url: 'https://github.com/eHealthHub4Cancer/etl_omop_setup',
    tags: ['Python', 'PostgreSQL', 'OMOP CDM 5.4'],
  },
];

export default function CodeData() {
  const [tab, setTab] = useState('repositories');
  return (
    <div className="hub-code-page">
      <header className="hub-code-header">
        <h1>Code &amp; Data</h1>
        <p>Tools for research, shared code and archived outputs from eHealthHub for Cancer.</p>
      </header>
      <div className="hub-code-tabs" role="group" aria-label="Code and data collections">
        <button type="button" aria-pressed={tab === 'repositories'} onClick={() => setTab('repositories')}><Github size={19} aria-hidden="true" />Repositories</button>
        <button type="button" aria-pressed={tab === 'archive'} onClick={() => setTab('archive')}><Archive size={19} aria-hidden="true" />Research archive</button>
      </div>
      {tab === 'repositories' ? <section aria-labelledby="hub-repositories-heading">
        <div className="hub-code-section-heading">
          <div><h2 id="hub-repositories-heading">Research repositories</h2><p>Explore our tools and their documentation on GitHub.</p></div>
          <a className="hub-code-browse" href="https://github.com/orgs/eHealthHub4Cancer/repositories" target="_blank" rel="noopener noreferrer">Browse all repositories<ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
        <div className="hub-repository-grid">
          {repositories.map(repository => <article className="hub-repository" key={repository.url}>
            <div className="hub-repository-heading">
              <div className="hub-repository-icon" aria-hidden="true"><span className="hub-repository-icon-front"><Database size={25} /></span><span className="hub-repository-icon-back"><Github size={25} /></span></div>
              <div><span className="hub-repository-kind">Research software</span><h3><a href={repository.url} target="_blank" rel="noopener noreferrer">{repository.name}</a></h3></div>
            </div>
            <p>{repository.description}</p>
            <ul className="hub-repository-tags" aria-label="Technologies">{repository.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
            <a className="hub-repository-link" href={repository.url} target="_blank" rel="noopener noreferrer"><Github size={17} aria-hidden="true" />View repository<ArrowUpRight size={17} aria-hidden="true" /></a>
          </article>)}
        </div>
      </section> : <section aria-labelledby="hub-archive-heading" className="hub-archive">
        <div className="hub-archive-heading"><span className="hub-archive-icon"><Archive size={28} aria-hidden="true" /></span><div><span className="hub-repository-kind">Published research outputs</span><h2 id="hub-archive-heading">Zenodo community</h2></div></div>
        <p>Find published datasets, research outputs and archived materials in our Zenodo community, with DOIs for citation.</p>
        <a className="hub-code-browse" href="https://zenodo.org/communities/ehealth4cancer/records?q=&l=list&p=1&s=10&sort=newest" target="_blank" rel="noopener noreferrer">Browse Zenodo<ArrowUpRight size={18} aria-hidden="true" /></a>
      </section>}
    </div>
  );
}
