import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

function LangSwitcher() {
  const { i18n, t } = useTranslation();
  return (
    <select className="lang" value={i18n.language} onChange={(e)=>i18n.changeLanguage(e.target.value)}>
      <option value="en">EN</option>
      <option value="hi">हिंदी</option>
    </select>
  );
}

function InputForm({ onResults }) {
  const { t } = useTranslation();
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [sector, setSector] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const sectors = ['Information Technology', 'Healthcare', 'Marketing', 'Social Sector', 'Geospatial', 'Agriculture', 'Media'];

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        education,
        skills: skills.split(',').map(s => s.trim()).filter(Boolean),
        sector_interests: sector ? [sector] : [],
        location,
        top_n: 5
      };
      const res = await fetch(`${API_BASE}/recommendations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      onResults(data);
    } catch (err) {
      console.error(err);
      onResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <div className="header">
        <div className="title">{t('title')}</div>
        <LangSwitcher />
      </div>
      <div className="row">
        <input placeholder={t('education')} value={education} onChange={e=>setEducation(e.target.value)} />
        <input placeholder={t('skills')} value={skills} onChange={e=>setSkills(e.target.value)} />
        <select value={sector} onChange={e=>setSector(e.target.value)}>
          <option value="">{t('sector')}</option>
          {sectors.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input placeholder={t('location')} value={location} onChange={e=>setLocation(e.target.value)} />
        <button type="submit" disabled={loading}>{t('get_reco')}</button>
      </div>
    </form>
  );
}

function Card({ it }) {
  return (
    <div className="card">
      <div className="title">{it.title}</div>
      <div className="subtitle">{it.company} • {it.location} • {it.sector}</div>
      <div className="row">
        {it.skills.map(s => <span key={s} className="badge">{s}</span>)}
      </div>
      <div style={{marginTop:12}} className="score">
        <div style={{width: `${Math.min(100, Math.round(it.match_score*100))}%`}} />
      </div>
      <a href={it.apply_url} target="_blank" rel="noreferrer">
        <button style={{marginTop:12, width:'auto', padding:'10px 16px'}}>
          Apply
        </button>
      </a>
    </div>
  );
}

export default function App() {
  const { t } = useTranslation();
  const [results, setResults] = useState([]);
  return (
    <div className="container">
      <InputForm onResults={setResults} />
      <div className="title">{t('top_matches')}</div>
      {results.length === 0 ? <div className="subtitle">{t('no_results')}</div> : null}
      {results.map(it => <Card key={it.id} it={it} />)}
    </div>
  );
}
