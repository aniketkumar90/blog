import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../api/api';
import CrmInquiryForm from '../components/CrmInquiryForm';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/**
 * Ensures HTML content is mobile-friendly:
 * Wraps any tables in a responsive scrolling container so they don't break/cut off on phone screens.
 */
const makeHtmlResponsive = (html) => {
  if (!html || typeof html !== 'string') return '';
  // 1. Prevent fixed pixel widths from causing mobile overflow
  let cleaned = html.replace(/width:\s*([4-9]\d{2,}|[1-9]\d{3,})px;?/gi, 'max-width: 100%;');
  // 3. Wrap tables in responsive scrolling container
  return cleaned.replace(
    /(<div[^>]*class="[^"]*blog-table-responsive[^"]*"[^>]*>[\s\S]*?<\/div>)|(<table[\s\S]*?<\/table>)/gi,
    (match, alreadyWrapped, unwrappedTable) => {
      if (alreadyWrapped) return alreadyWrapped;
      return `<div class="blog-table-responsive">${unwrappedTable}</div>`;
    }
  );
};

/**
 * Splits HTML blog content after ~5 lines of introductory content (approx 180-450 characters / 1st paragraph),
 * whether on mobile (phone view) or desktop (web view), for all existing and new blogs.
 */
const splitContentForForm = (htmlContent) => {
  if (!htmlContent || typeof htmlContent !== 'string') {
    return { before: '', after: '' };
  }

  const trimmed = htmlContent.trim();
  if (!trimmed) {
    return { before: '', after: '' };
  }

  const stripTags = (str) => str.replace(/<[^>]*>/g, '').trim();

  // Pattern 1: Content has <p> tags
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match;
  let accumulatedText = '';
  let splitIndex = -1;
  let pCount = 0;

  while ((match = pRegex.exec(trimmed)) !== null) {
    pCount++;
    const pFullMatch = match[0];
    const pEnd = match.index + pFullMatch.length;
    const pText = stripTags(pFullMatch);
    accumulatedText += (accumulatedText ? ' ' : '') + pText;

    // If first paragraph is substantial (>= 180 chars, i.e., ~5 lines on mobile/desktop),
    // or accumulated text reaches ~220 chars, or 2 paragraphs have passed
    if (pText.length >= 180 || accumulatedText.length >= 220 || pCount >= 2) {
      splitIndex = pEnd;
      break;
    }

    splitIndex = pEnd;
  }

  if (splitIndex !== -1 && splitIndex < trimmed.length) {
    return {
      before: trimmed.slice(0, splitIndex),
      after: trimmed.slice(splitIndex),
    };
  }

  // Pattern 2: Content has double <br> line breaks
  const doubleBrRegex = /<br\s*\/?>\s*<br\s*\/?>/gi;
  let brMatch;
  while ((brMatch = doubleBrRegex.exec(trimmed)) !== null) {
    const brEnd = brMatch.index + brMatch[0].length;
    const textBefore = stripTags(trimmed.slice(0, brEnd));
    if (textBefore.length >= 180) {
      return {
        before: trimmed.slice(0, brEnd),
        after: trimmed.slice(brEnd),
      };
    }
  }

  // Pattern 3: Content has <div> tags
  const divRegex = /<div[^>]*>([\s\S]*?)<\/div>/gi;
  let divMatch;
  accumulatedText = '';
  while ((divMatch = divRegex.exec(trimmed)) !== null) {
    const divEnd = divMatch.index + divMatch[0].length;
    accumulatedText += ' ' + stripTags(divMatch[0]);
    if (accumulatedText.length >= 180) {
      return {
        before: trimmed.slice(0, divEnd),
        after: trimmed.slice(divEnd),
      };
    }
  }

  // Pattern 4: Plain text / no HTML tags — split after first sentence or around ~250-400 chars (~5 lines)
  const plainText = stripTags(trimmed);
  if (plainText.length > 250) {
    const searchSlice = trimmed.slice(180, 500);
    const sentenceEnd = searchSlice.search(/[.!?]\s+|\n+/);
    if (sentenceEnd !== -1) {
      const point = 180 + sentenceEnd + 1;
      return {
        before: trimmed.slice(0, point),
        after: trimmed.slice(point),
      };
    }
  }

  // Fallback: if very short content, keep in before and show form
  return {
    before: trimmed,
    after: '',
  };
};

export default function BlogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Check if server-side pre-rendered blog data is already available
  const getInitialBlog = () => {
    if (typeof window !== 'undefined' && window.__INITIAL_BLOG__) {
      const init = window.__INITIAL_BLOG__;
      const cleanId = (id || '').replace(/^\/?blog\/?/i, '').toLowerCase();
      const initSlug = (init.slug || '').toLowerCase();
      if (init._id === id || initSlug === cleanId || initSlug === id) {
        return init;
      }
    }
    return null;
  };

  const initialBlog = getInitialBlog();
  const [blog, setBlog] = useState(initialBlog);
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(!initialBlog);

  useEffect(() => {
    window.scrollTo(0, 0);

    const loadBlog = async () => {
      const hasInitial = Boolean(initialBlog);
      if (!hasInitial) {
        setLoading(true);
      }

      try {
        // Load the current blog if not already populated from server pre-render
        let currentBlogData = initialBlog;
        if (!currentBlogData || (currentBlogData.slug !== id && currentBlogData._id !== id)) {
          const { data: blogData } = await axios.get(`/api/blogs/${id}`);
          currentBlogData = blogData;
          setBlog(blogData);
        }

        // Fetch recent articles — increase limit so we have enough after filtering
        const { data: listData } = await axios.get('/api/blogs?limit=10');
        if (listData && listData.blogs && currentBlogData) {
          const filtered = listData.blogs.filter(
            (b) =>
              b._id !== currentBlogData._id &&
              b.slug !== currentBlogData.slug &&
              b._id !== id &&
              b.slug !== id
          );
          setRecentBlogs(filtered.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load blog:', err);
        // Only set blog to null if we didn't already have valid pre-rendered data
        if (!hasInitial) {
          setBlog(null);
        }
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [id, navigate]);

  // ─── Comprehensive Per-Blog SEO Injection ────────────────────────────────
  // Sets all meta/OG tags and JSON-LD Article schema dynamically per blog post
  useEffect(() => {
    if (!blog) return;

    const siteUrl = window.location.origin;
    const blogUrl = `${siteUrl}/blog/${blog.slug || blog._id}`;
    const imgUrl = (typeof blog.coverImage === 'object' ? blog.coverImage?.url : blog.coverImage)
      || `${siteUrl}/digital-business-desk-logo.svg`;
    const title = `${blog.metaTitle || blog.title} | Digital Business Desk`;
    const description = blog.metaDescription || blog.excerpt || '';
    const publishDate = blog.publishDate || blog.createdAt;
    const modifiedDate = blog.updatedDate || blog.updatedAt || publishDate;
    const authorName = blog.authorName || 'Digital Business Desk';
    const keywords = Array.isArray(blog.tags) ? blog.tags.join(', ') : (blog.focusKeyword || '');

    // Helper to set or create a meta tag
    const setMeta = (selector, attr, attrVal, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Helper to set or create a link tag
    const setLink = (rel, href) => {
      let el = document.querySelector(`link[rel='${rel}']`);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 1. Title
    document.title = title;

    // 2. Standard meta
    setMeta("meta[name='description']", 'name', 'description', description);
    setMeta("meta[name='keywords']", 'name', 'keywords', keywords);
    setMeta("meta[name='author']", 'name', 'author', authorName);
    setMeta("meta[name='robots']", 'name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    setMeta("meta[name='revised']", 'name', 'revised', new Date(modifiedDate).toISOString());

    // 3. Canonical URL
    setLink('canonical', blogUrl);

    // 4. Open Graph tags
    setMeta("meta[property='og:type']", 'property', 'og:type', 'article');
    setMeta("meta[property='og:title']", 'property', 'og:title', title);
    setMeta("meta[property='og:description']", 'property', 'og:description', description);
    setMeta("meta[property='og:url']", 'property', 'og:url', blogUrl);
    setMeta("meta[property='og:image']", 'property', 'og:image', imgUrl);
    setMeta("meta[property='og:image:alt']", 'property', 'og:image:alt', blog.imageAlt || blog.title);
    setMeta("meta[property='og:site_name']", 'property', 'og:site_name', 'Digital Business Desk');
    setMeta("meta[property='og:updated_time']", 'property', 'og:updated_time', new Date(modifiedDate).toISOString());
    setMeta("meta[property='article:published_time']", 'property', 'article:published_time', new Date(publishDate).toISOString());
    setMeta("meta[property='article:modified_time']", 'property', 'article:modified_time', new Date(modifiedDate).toISOString());
    setMeta("meta[property='article:author']", 'property', 'article:author', authorName);
    if (Array.isArray(blog.tags)) {
      blog.tags.slice(0, 3).forEach((tag, i) => {
        setMeta(`meta[property='article:tag'][data-idx='${i}']`, 'property', 'article:tag', tag);
      });
    }

    // 5. Twitter Card
    setMeta("meta[name='twitter:card']", 'name', 'twitter:card', 'summary_large_image');
    setMeta("meta[name='twitter:title']", 'name', 'twitter:title', title);
    setMeta("meta[name='twitter:description']", 'name', 'twitter:description', description);
    setMeta("meta[name='twitter:image']", 'name', 'twitter:image', imgUrl);

    // 6. JSON-LD Article Schema (critical for Google ranking & rich results)
    const existingSchema = document.getElementById('blog-article-schema');
    if (existingSchema) existingSchema.remove();

    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.id = 'blog-article-schema';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: blog.title,
      description: description,
      image: imgUrl,
      author: {
        '@type': 'Person',
        name: authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Digital Business Desk',
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/digital-business-desk-logo.svg`,
        },
      },
      datePublished: new Date(publishDate).toISOString(),
      dateModified: new Date(modifiedDate).toISOString(),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': blogUrl,
      },
      url: blogUrl,
      keywords: keywords,
      articleSection: blog.category || 'Education',
      inLanguage: 'en-IN',
    });
    document.head.appendChild(schema);

    // 7. Cleanup on unmount
    return () => {
      const s = document.getElementById('blog-article-schema');
      if (s) s.remove();
    };
  }, [blog]);



  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div className="container" style={{ maxWidth: 1180 }}>
          <div className="skeleton" style={{ height: 420, borderRadius: 16, marginBottom: 30 }} />
          <div style={{ display: 'flex', gap: 32 }}>
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 45, width: '70%', marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 200, borderRadius: 12 }} />
            </div>
            <div style={{ width: 340 }}>
              <div className="skeleton" style={{ height: 320, borderRadius: 12 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px', minHeight: '60vh' }}>
        <span style={{ fontSize: 50, display: 'block', marginBottom: 16 }}>🔍</span>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Article Not Found</h2>
        <p style={{ color: '#64748b', marginBottom: 20 }}>
          The article you are looking for does not exist in the database or could not be loaded.
        </p>
        <Link to="/blogs" className="btn btn-primary">
          ← Back to All Articles
        </Link>
      </div>
    );
  }

  // Cover image extraction using centralized resolver
  const coverUrl = getImageUrl(blog.coverImage);
  const { before: contentBeforeForm, after: contentAfterForm } = splitContentForForm(blog.content);
  const showCrmInquiryForm = (blog.category || '').trim().toLowerCase() === 'crm';

  return (
    <div style={styles.page}>
      {/* Main 2-Column Content Structure */}
      <div className="container" style={styles.mainContainer}>
        <div className="detail-layout-grid" style={styles.layoutGrid}>
          {/* LEFT COLUMN: Main Article Content */}
          <article className="blog-main-article" style={styles.mainArticle}>
            {/* Article Header matching user reference */}
            <div style={styles.articleHeader}>
              <h1 className="blog-main-title" style={styles.postTitle}>{blog.title}</h1>

              {/* Clean Byline: Single Published Date (replaced with updated date if modified) */}
              {(() => {
                const pubDate = blog.publishDate || blog.createdAt;
                const modDate = blog.updatedDate || blog.updatedAt || pubDate;
                const pubTime = new Date(pubDate).getTime();
                const modTime = new Date(modDate).getTime();
                const isUpdated = Boolean(
                  (blog.updatedDate && new Date(blog.updatedDate).toISOString().split('T')[0] !== new Date(pubDate).toISOString().split('T')[0]) ||
                  (modTime - pubTime > 24 * 60 * 60 * 1000)
                );
                const displayDate = isUpdated ? modDate : pubDate;

                return (
                  <div className="blog-byline-row" style={styles.bylineRow}>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ marginRight: 2, flexShrink: 0 }}
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>
                      Published: <time dateTime={new Date(displayDate).toISOString()} itemProp="datePublished">{formatDate(displayDate)}</time>
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Featured Hero Banner Image */}
            <div className="featured-img-wrap" style={styles.featuredImageWrap}>
              <img
                src={coverUrl}
                alt={blog.imageAlt || blog.title}
                style={styles.featuredImg}
              />
            </div>


            {/* 1. Article Intro: First heading + initial ~5 lines of content */}
            {contentBeforeForm && (
              <div
                style={styles.articleBody}
                className="rich-blog-body"
                dangerouslySetInnerHTML={{
                  __html: makeHtmlResponsive(contentBeforeForm),
                }}
              />
            )}

            {showCrmInquiryForm && <CrmInquiryForm articleSlug={blog.slug} />}

            {/* Remaining Article Body */}
            {contentAfterForm && (
              <div
                style={styles.articleBody}
                className="rich-blog-body"
                dangerouslySetInnerHTML={{
                  __html: makeHtmlResponsive(contentAfterForm),
                }}
              />
            )}


          </article>

          {/* RIGHT COLUMN: Sidebar (Matching SPM Insights Right Rail) */}
          <aside style={styles.sidebar}>
            {/* Box 1: Recent Articles with Thumbnails (SPM style) */}
            <div style={styles.sidebarCard}>
              <div style={styles.sidebarCardHeader}>
                <h3 style={styles.sidebarCardTitle}>Other Recent Articles</h3>
              </div>
              <div style={styles.recentList}>
                {recentBlogs.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>No other articles found.</p>
                ) : (
                  recentBlogs.map((b) => {
                    const thumb = getImageUrl(b.coverImage);

                    return (
                      <div key={b._id} style={styles.recentItem}>
                        <div style={styles.recentThumbBox}>
                          <img src={thumb} alt={b.title} style={styles.recentThumb} />
                        </div>
                        <div style={styles.recentInfo}>
                          <span style={styles.recentCat}>{b.category || 'Education'}</span>
                          <Link to={`/blog/${b.slug || b._id}`} style={styles.recentLink}>
                            {b.title}
                          </Link>
                          <span style={styles.recentDate}>{formatDate(b.publishDate || b.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </aside>
        </div>
      </div>

      {/* 10-Second Timed Admission Popup Modal with delayed Close (✕) Button */}
    </div>
  );
}

const styles = {
  page: {
    background: '#f8fafc',
    minHeight: '100vh',
    paddingBottom: 60,
  },
  loadingContainer: {
    padding: '40px 0',
  },
  mainContainer: {
    maxWidth: 1180,
    paddingTop: 36,
    paddingBottom: 20,
  },
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 350px',
    gap: 36,
    alignItems: 'flex-start',
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
  },
  mainArticle: {
    background: '#ffffff',
    borderRadius: 16,
    border: '1px solid #e2e8f0',
    padding: '36px 40px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
    boxSizing: 'border-box',
  },
  articleHeader: {
    marginBottom: 16,
  },
  postTitle: {
    fontSize: 'clamp(24px, 3.2vw, 34px)',
    fontWeight: 800,
    color: '#000000',
    lineHeight: 1.3,
    letterSpacing: '-0.3px',
    marginBottom: 10,
    textAlign: 'left',
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
  },
  bylineRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    fontSize: 13.5,
    color: '#64748b',
    marginBottom: 18,
  },
  bylineAuthor: {
    color: '#000000',
    fontWeight: 700,
  },
  bylineSlash: {
    color: '#64748b',
    margin: '0 2px',
  },
  bylineUpdatedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    background: '#ecfdf5',
    color: '#065f46',
    border: '1px solid #a7f3d0',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 12.5,
    fontWeight: 600,
  },
  featuredImageWrap: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 26,
  },
  featuredImg: {
    width: '100%',
    height: 'auto',
    maxHeight: 480,
    objectFit: 'cover',
    display: 'block',
    borderRadius: 8,
  },
  excerptBox: {
    background: '#f8fafc',
    borderLeft: '4px solid #d97706',
    borderRadius: '0 10px 10px 0',
    padding: '18px 24px',
    marginBottom: 32,
  },
  excerptText: {
    fontSize: 16,
    lineHeight: 1.65,
    color: '#111827',
    margin: 0,
    fontWeight: 500,
  },
  articleBody: {
    fontSize: 16,
    lineHeight: 1.8,
    color: '#111827',
    marginBottom: 36,
    textAlign: 'justify',
  },
  tagsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '18px 0',
    borderTop: '1px solid #f1f5f9',
    borderBottom: '1px solid #f1f5f9',
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  tagsLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: '#0f172a',
  },
  tagsWrap: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  tagBadge: {
    fontSize: 12,
    fontWeight: 600,
    background: '#f1f5f9',
    color: '#475569',
    padding: '4px 10px',
    borderRadius: 6,
    textDecoration: 'none',
    transition: 'all 0.15s ease',
  },
  ctaBox: {
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    borderRadius: 14,
    padding: '28px 32px',
    color: '#ffffff',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 20,
  },
  ctaLeft: {
    flex: 1,
    minWidth: 260,
  },
  ctaBadge: {
    fontSize: 10.5,
    fontWeight: 800,
    letterSpacing: 1,
    color: '#f59e0b',
    display: 'block',
    marginBottom: 6,
  },
  ctaTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: '#ffffff',
    margin: '0 0 6px 0',
    lineHeight: 1.3,
  },
  ctaDesc: {
    fontSize: 13,
    color: '#94a3b8',
    margin: 0,
    lineHeight: 1.5,
  },
  ctaBtn: {
    background: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)',
    color: '#0f172a',
    padding: '12px 22px',
    borderRadius: 8,
    fontSize: 13.5,
    fontWeight: 700,
    textDecoration: 'none',
    boxShadow: '0 4px 14px rgba(245, 158, 11, 0.4)',
    whiteSpace: 'nowrap',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
    position: 'sticky',
    top: 84,
  },
  sidebarCard: {
    background: '#ffffff',
    borderRadius: 14,
    padding: '22px 20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  sidebarCardHeader: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottom: '1.5px solid #f1f5f9',
  },
  sidebarCardTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: '#0f172a',
    margin: 0,
  },
  recentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  recentItem: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
  },
  recentThumbBox: {
    width: 68,
    height: 56,
    borderRadius: 8,
    overflow: 'hidden',
    flexShrink: 0,
    background: '#e2e8f0',
  },
  recentThumb: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  recentInfo: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  recentCat: {
    fontSize: 9.5,
    fontWeight: 800,
    color: '#d97706',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  recentLink: {
    fontSize: 12.5,
    fontWeight: 700,
    color: '#0f172a',
    textDecoration: 'none',
    lineHeight: 1.35,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  recentDate: {
    fontSize: 11,
    color: '#94a3b8',
  },
  // Exact Application Form Widget Styles matching Home page Sidebar
  appCard: {
    background: '#f7faff',
    border: '1px solid #dce5f0',
    borderRadius: 18,
    overflow: 'hidden',
    boxShadow: '0 8px 24px rgba(15, 35, 70, 0.07)',
  },
  appHeader: {
    background: 'transparent',
    padding: '20px 22px 4px',
    textAlign: 'left',
    color: '#0b2455',
  },
  appTitle: {
    fontSize: 18,
    fontWeight: 800,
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
    padding: '14px 22px 22px',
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
    borderRadius: 6,
    border: '1px solid #bbf7d0',
  },
  newAppBtn: {
    background: '#2f5bff',
    color: '#ffffff',
    border: 'none',
    padding: '8px 18px',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
  // Modal Popup Styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1200,
    background: 'rgba(15, 23, 42, 0.65)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    overflowY: 'auto',
  },
  modalDialog: {
    width: '100%',
    maxWidth: 866,
    margin: 'auto',
    animation: 'modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 10,
    right: 12,
    zIndex: 20,
    background: 'rgba(255, 255, 255, 0.25)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50%',
    width: 28,
    height: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 700,
    transition: 'all 0.15s ease',
    animation: 'modalPop 0.22s ease forwards',
  },
};
