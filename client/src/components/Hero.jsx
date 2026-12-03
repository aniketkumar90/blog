import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <section className="hero-banner-section" style={styles.section}>
      <div className="container" style={styles.container}>
        <div className="hero-text-wrap" style={styles.textWrap}>
          <div style={styles.badge}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
              <path d="M4 5.5v16" />
            </svg>
            <span>Business Blog</span>
          </div>

          <h1 style={styles.headline}>
            Digital <span style={styles.blueText}>Business</span> Desk
          </h1>

          <h2 style={styles.subheadline}>
            Learn, Grow, Excel
            <br />
            with <span style={styles.orangeText}>Smart Business Insights</span>
          </h2>

          <p style={styles.description}>
            Get the latest updates on HRMS, CRM, business automation and technology to grow your business smarter.
          </p>

          <form onSubmit={handleSearch} style={styles.searchBar}>
            <span style={styles.searchIcon} aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7.5" />
                <path d="m16.5 16.5 4 4" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search blogs, topics, or solutions..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              style={styles.searchInput}
              aria-label="Search blogs, topics, or solutions"
            />
            <button type="submit" style={styles.searchBtn}>
              Search
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: {
    position: 'relative',
    overflow: 'hidden',
    borderBottom: '1px solid #e6edf6',
    backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.92) 38%, rgba(255,255,255,0.2) 72%, rgba(255,255,255,0.02) 100%), url("/digital-business-desk-workspace.png")',
    backgroundSize: 'cover',
    backgroundPosition: 'center right',
    backgroundRepeat: 'no-repeat',
  },
  container: {
    position: 'relative',
    minHeight: 480,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 44,
    paddingBottom: 48,
  },
  textWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    maxWidth: 610,
    zIndex: 2,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    background: 'rgba(239, 246, 255, 0.94)',
    border: '1px solid #bfdbfe',
    color: '#1763bf',
    borderRadius: 999,
    padding: '6px 13px',
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 16,
  },
  headline: {
    fontFamily: 'var(--font)',
    fontSize: 'clamp(34px, 3.3vw, 48px)',
    fontWeight: 850,
    color: '#0b2455',
    lineHeight: 1.08,
    letterSpacing: '-0.04em',
    margin: '0 0 9px',
  },
  blueText: {
    color: '#2f5bff',
  },
  subheadline: {
    fontFamily: 'var(--font)',
    fontSize: 'clamp(25px, 2.6vw, 34px)',
    fontWeight: 800,
    color: '#0b2455',
    lineHeight: 1.18,
    letterSpacing: '-0.035em',
    margin: '0 0 14px',
  },
  orangeText: {
    color: '#f27800',
  },
  description: {
    fontSize: 14,
    lineHeight: 1.5,
    color: '#46546a',
    maxWidth: 440,
    margin: '0 0 18px',
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.96)',
    border: '1px solid #d6dce6',
    borderRadius: 999,
    padding: '4px 5px 4px 13px',
    width: '100%',
    maxWidth: 440,
    boxShadow: '0 5px 16px rgba(15, 35, 70, 0.12)',
  },
  searchIcon: {
    display: 'flex',
    alignItems: 'center',
    color: '#718096',
    marginRight: 8,
    flexShrink: 0,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    border: 'none',
    outline: 'none',
    fontSize: 12,
    color: '#0f172a',
    background: 'transparent',
  },
  searchBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 3,
    background: '#2148e8',
    color: '#fff',
    border: 'none',
    borderRadius: 999,
    padding: '9px 15px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    flexShrink: 0,
  },
};
