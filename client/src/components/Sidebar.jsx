import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../api/api';

const TRENDING_CATEGORIES = ['HRMS', 'CRM'];

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function Sidebar() {
  const [latestBlogs, setLatestBlogs] = useState([]);

  useEffect(() => {
    axios.get('/api/blogs?limit=4')
      .then(({ data }) => {
        if (data && data.blogs && data.blogs.length > 0) {
          setLatestBlogs(data.blogs);
        }
      })
      .catch(() => {
        setLatestBlogs([]);
      });
  }, []);

  return (
    <aside style={styles.aside}>
      {/* Latest Updates */}
      <div style={styles.widget}>
        <h3 style={styles.widgetTitle}>
          <span style={styles.titleBar} />
          Latest Updates
        </h3>
        {latestBlogs.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div className="skeleton" style={{ width: 60, height: 50, borderRadius: 8, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="skeleton" style={{ height: 13 }} />
                  <div className="skeleton" style={{ height: 13, width: '70%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ul style={styles.latestList}>
            {latestBlogs.map((blog) => (
              <li key={blog._id} style={styles.latestItem}>
                <div style={styles.latestThumb}>
                  <img src={getImageUrl(blog.coverImage)} alt={blog.title} style={styles.thumbImg} />
                </div>
                <div style={styles.latestContent}>
                  <Link to={`/blog/${blog.slug || blog._id}`} style={styles.latestTitle}>{blog.title}</Link>
                  <span style={styles.latestDate}>{formatDate(blog.publishDate || blog.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={styles.divider} />

      {/* Trending Categories */}
      <div style={styles.widget}>
        <h3 style={styles.widgetTitle}>
          <span style={styles.titleBar} />
          Trending Categories
        </h3>
        <div style={styles.catGrid}>
          {TRENDING_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/blogs?category=${cat}`}
              style={styles.catChip}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

    </aside>
  );
}

const styles = {
  aside: { display: 'flex', flexDirection: 'column', gap: 0 },
  widget: { padding: '24px 0' },
  widgetTitle: {
    fontSize: 15, fontWeight: 700,
    color: 'var(--text)',
    marginBottom: 16,
    display: 'flex', alignItems: 'center', gap: 8,
  },
  titleBar: {
    display: 'inline-block', width: 4, height: 18,
    background: '#2f5bff', borderRadius: 2, flexShrink: 0,
  },
  catGrid: {
    display: 'flex', flexWrap: 'wrap', gap: 8,
  },
  catChip: {
    padding: '5px 14px',
    borderRadius: 20,
    background: '#eef1ff',
    color: '#2148e8',
    fontSize: 12.5, fontWeight: 600,
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    border: '1.5px solid #c7d2ff',
  },
  divider: { height: 1, background: 'var(--border)' },
  latestList: { listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14 },
  latestItem: { display: 'flex', gap: 12, alignItems: 'flex-start' },
  latestThumb: {
    width: 62, height: 52, borderRadius: 8,
    overflow: 'hidden', background: 'var(--bg-secondary)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, border: '1px solid var(--border)',
  },
  thumbImg: { width: '100%', height: '100%', objectFit: 'cover' },
  thumbEmoji: { fontSize: 22 },
  latestContent: { flex: 1, display: 'flex', flexDirection: 'column', gap: 4 },
  latestTitle: {
    fontSize: 13, fontWeight: 600, color: 'var(--text)',
    textDecoration: 'none', lineHeight: 1.4,
    display: '-webkit-box', WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical', overflow: 'hidden',
    transition: 'color 0.15s',
  },
  latestDate: { fontSize: 11.5, color: 'var(--text-light)' },

  // Application Form styles matching screenshot
  appCard: {
    margin: '20px 0',
    borderRadius: 18,
    overflow: 'hidden',
    boxShadow: '0 8px 24px rgba(15, 35, 70, 0.07)',
    border: '1px solid #dce5f0',
    background: '#f7faff',
  },
  appHeader: {
    background: 'transparent',
    padding: '20px 20px 4px',
    textAlign: 'left',
  },
  appTitle: {
    fontFamily: 'var(--font)',
    fontSize: 20,
    fontWeight: 750,
    color: '#0b2455',
    margin: 0,
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 12,
    color: '#64748b',
    margin: '6px 0 0 0',
    fontWeight: 500,
    letterSpacing: 0.4,
  },
  appBody: {
    padding: '14px 20px 20px',
    background: 'transparent',
  },
  appForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: 11,
  },
  appInput: {
    width: '100%',
    height: 40,
    padding: '0 12px',
    border: '1px solid #cbd5e1',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: 0.4,
    color: '#1e293b',
    outline: 'none',
    boxSizing: 'border-box',
    background: '#ffffff',
  },
  phoneWrapper: {
    display: 'flex',
    alignItems: 'center',
    height: 40,
    border: '1px solid #cbd5e1',
    borderRadius: 4,
    overflow: 'hidden',
    background: '#ffffff',
    boxSizing: 'border-box',
  },
  phonePrefix: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    padding: '0 9px',
    background: '#f8fafc',
    borderRight: '1px solid #cbd5e1',
    height: '100%',
    fontSize: 12,
    fontWeight: 600,
    color: '#334155',
    flexShrink: 0,
  },
  phoneInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    border: 'none',
    outline: 'none',
    padding: '0 12px',
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: 0.4,
    color: '#1e293b',
    background: 'transparent',
    boxSizing: 'border-box',
  },
  appSelect: {
    width: '100%',
    height: 40,
    padding: '0 10px',
    border: '1px solid #cbd5e1',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: 0.4,
    color: '#334155',
    background: '#ffffff',
    outline: 'none',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  submitBtn: {
    width: '100%',
    height: 44,
    marginTop: 4,
    background: '#2f5bff',
    color: '#ffffff',
    border: 'none',
    borderRadius: 6,
    fontSize: 14.5,
    fontWeight: 600,
    letterSpacing: 0.5,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(47, 91, 255, 0.35)',
    transition: 'background 0.2s, transform 0.1s',
  },
  appFooterAccent: {
    height: 4,
    background: 'linear-gradient(90deg, #f6a400, #f04b08)',
    borderTop: 0,
  },
  appSuccess: {
    padding: '24px 16px',
    textAlign: 'center',
    background: '#f0fdf4',
    borderRadius: 8,
    border: '1px solid #bbf7d0',
  },
  newAppBtn: {
    padding: '8px 16px',
    background: '#2f5bff',
    color: '#ffffff',
    border: 'none',
    borderRadius: 6,
    fontSize: 12.5,
    fontWeight: 600,
    cursor: 'pointer',
  },
};
