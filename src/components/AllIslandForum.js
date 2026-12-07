// src/pages/AllIslandForum.js
import React, { useState, useEffect } from 'react';
import { getForumData } from '../services/forumService';
import './AllIslandForum.css';
import { MdExpandMore, MdOutlineMic, MdOutlineAccountBalance, MdOutlinePhotoLibrary, MdOpenInNew } from 'react-icons/md';

// Cache of the last forum data, shown instantly on the next visit while
// fresh data is fetched in the background
const FORUM_CACHE_KEY = 'forum_data_cache';

const getCachedForums = () => {
  try {
    const cached = JSON.parse(localStorage.getItem(FORUM_CACHE_KEY));
    return Array.isArray(cached) && cached.length > 0 ? cached : null;
  } catch (e) {
    return null;
  }
};

const setCachedForums = (forums) => {
  try {
    localStorage.setItem(FORUM_CACHE_KEY, JSON.stringify(forums));
  } catch (e) {
    console.warn('Forum cache write error:', e);
  }
};

const latestYear = (forums) => forums[forums.length - 1].year.toString();

// Speaker thumbnail, falling back to initials when there is no photo or it fails to load
const SpeakerPhoto = ({ speaker }) => {
  const [failed, setFailed] = useState(false);
  const initials = (speaker.name || '')
    .replace(/^(Prof\.?|Professor|Dr\.?|Mr\.?|Ms\.?|Mrs\.?)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  if (speaker.photo && !failed) {
    return (
      <img
        src={speaker.photo}
        alt={speaker.name}
        className="speaker-photo"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return <div className="speaker-photo speaker-initials" aria-hidden="true">{initials}</div>;
};

const SpeakerTalk = ({ title, hovered }) => {
  // Correct known separator typos without altering compound words in other titles.
  const displayTitle = title
    .replace(/Prostate Cancer\s*-\s*Transformed/gi, 'Prostate Cancer – Transformed')
    .replace(/CANDLE\s*-\s*Transforming/g, 'CANDLE – Transforming');
  const [manualOpen, setManualOpen] = useState(null);
  const open = manualOpen === null ? hovered : manualOpen;
  useEffect(() => {
    if (!hovered) setManualOpen(value => value === false ? null : value);
  }, [hovered]);
  return (
    <div className={`speaker-talk-disclosure speaker-talk-preview${open ? ' is-open' : ''}`}>
      <button type="button" className="speaker-talk-trigger" aria-expanded={open}
        aria-label={`${open ? 'Collapse' : 'Read full'} talk title: ${displayTitle}`}
        onClick={() => setManualOpen(!open)}>
        <span className="speaker-talk-preview-header">
          <MdOutlineMic size={17} aria-hidden="true" />
          <span className="speaker-talk-preview-label">Talk</span>
          <MdExpandMore className="speaker-talk-preview-chevron" size={20} aria-hidden="true" />
        </span>
        <span className="speaker-talk-preview-title">{displayTitle}</span>
      </button>
    </div>
  );
};

// Talks belong to the session heading above them, until the next heading or break
const groupAgendaIntoSessions = (items) => {
  const blocks = [];
  items.forEach(item => {
    const current = blocks[blocks.length - 1];
    if (item.isSession) {
      blocks.push({ session: item, talks: [] });
    } else if (!item.isBreak && current?.session) {
      current.talks.push(item);
    } else {
      blocks.push({ item });
    }
  });
  return blocks;
};

// One agenda row; the speaker stands in when there is no talk title yet
const AgendaTalk = ({ item }) => (
  <div className="agenda-talk">
    <div className="agenda-time">{item.time}</div>
    <div className="agenda-talk-details">
      {item.title?.trim() && <h4 className="agenda-talk-title">{item.title}</h4>}
      {item.speaker && (
        <p className="agenda-speaker">
          <span className="speaker-icon">👤</span>
          {item.speaker}
        </p>
      )}
      {item.description && <p className="agenda-description">{item.description}</p>}
    </div>
  </div>
);

const AllIslandForum = () => {
  const [hoveredSpeaker, setHoveredSpeaker] = useState(null);
  const [cachedForums] = useState(getCachedForums);
  const [loading, setLoading] = useState(!cachedForums);
  const [forums, setForums] = useState(cachedForums || []);
  const [activeYear, setActiveYear] = useState(cachedForums ? latestYear(cachedForums) : null);

  useEffect(() => {
    loadForumData();
  }, []);

  const loadForumData = async () => {
    try {
      // Check for forums from 2024 to 2028
      const years = [2024, 2025, 2026, 2027, 2028]; // Oldest to newest

      // Fetch all years at once rather than one after another, so slow
      // connections wait for one round trip instead of five
      const results = await Promise.all(years.map(year => getForumData(year.toString())));
      // Round-trip through JSON so fresh data compares and caches the same way as cached data
      const forumsData = JSON.parse(JSON.stringify(results.filter(Boolean)));

      // Only update the page when something changed since the cached copy
      if (JSON.stringify(forumsData) !== JSON.stringify(cachedForums || [])) {
        setForums(forumsData);
        if (forumsData.length > 0) {
          setCachedForums(forumsData);
          // Keep the year the visitor picked if it still exists, otherwise show the newest
          setActiveYear(current =>
            forumsData.some(f => f.year.toString() === current) ? current : latestYear(forumsData)
          );
        } else {
          localStorage.removeItem(FORUM_CACHE_KEY);
        }
      }
    } catch (error) {
      console.error('Error loading forum data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to render HTML content safely
  const renderHTMLContent = (htmlContent) => {
    if (!htmlContent) return null;
    
    return (
      <div 
        dangerouslySetInnerHTML={{ __html: htmlContent }}
        style={{ 
          lineHeight: '1.8',
          color: '#555'
        }}
      />
    );
  };

  if (loading) {
    return (
      <div className="forum-loading-container">
        <div className="forum-spinner"></div>
        <p>Loading forum information...</p>
      </div>
    );
  }

  if (forums.length === 0) {
    return (
      <div className="forum-empty-state">
        <div className="empty-icon">📅</div>
        <h2>All-Island Forum on Cancer</h2>
        <p>Forum information will be available soon.</p>
      </div>
    );
  }

  // Get current forum data
  const currentForum = forums.find(f => f.year.toString() === activeYear);
  const hasMultipleYears = forums.length > 1;

  return (
    <div className="forum-page">
      {/* Header Section */}
      <div className="forum-header">
        <div className="forum-header-content">
          <h1 className="forum-main-title">All-Island Cancer Data Forum</h1>
          <p className="forum-subtitle">{currentForum?.subtitle || 'From Data to Impact: Roadmap for Cancer Data'}</p>
        </div>
      </div>

      {/* Year Selector */}
      {hasMultipleYears && (
        <div className="year-toggle-container">
          <div className="year-toggle">
            {forums.map((forum) => (
              <button 
                key={forum.year}
                className={activeYear === forum.year.toString() ? 'active' : ''} 
                onClick={() => setActiveYear(forum.year.toString())}
              >
                {forum.year} Forum
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="forum-container">
        {currentForum && (
          <>
            {/* Hero Card */}
            <div className="hero-card">
              {currentForum.coverImage && (
                <div className="hero-image">
                  <img src={currentForum.coverImage} alt={currentForum.title} />
                </div>
              )}
              <div className="hero-content">
                <div className="hero-badge">
                  {currentForum.status === 'upcoming' && '🗓️ Upcoming Event'}
                  {currentForum.status === 'ongoing' && '🔴 Live Event'}
                  {currentForum.status === 'past' && '📅 Past Event'}
                </div>
                <h2 className="hero-title">{currentForum.title}</h2>
                <div className="hero-info">
                  <div className="info-item">
                    <span className="info-icon">📅</span>
                    <span>{currentForum.date}</span>
                  </div>
                  {currentForum.venue && (
                    <div className="info-item">
                      <span className="info-icon">📍</span>
                      <span>{currentForum.venue}</span>
                    </div>
                  )}
                </div>
                
                {/* Action Buttons */}
                <div className="hero-buttons">
                  {currentForum.registrationLink && currentForum.status === 'upcoming' && (
                    <a href={currentForum.registrationLink} target="_blank" rel="noopener noreferrer" className="register-btn">
                      Register Now
                    </a>
                  )}
                  {currentForum.posterSubmissionOpen && currentForum.submitAbstractLink && currentForum.status === 'upcoming' && (
                    <a href={currentForum.submitAbstractLink} target="_blank" rel="noopener noreferrer" className="submit-abstract-btn">
                      Submit Poster Abstract
                    </a>
                  )}
                </div>

                {/* Registration Note - Only for 2026 */}
                {currentForum.year === 2026 && currentForum.status === 'upcoming' && (
                  <div style={{ 
                    marginTop: '24px', 
                    padding: '16px 24px',
                    background: '#f0f7ff',
                    borderRadius: '8px',
                    borderLeft: '4px solid #3B6B8F'
                  }}>
                    <p style={{ 
                      margin: '0',
                      fontSize: '15px', 
                      color: '#2a5570',
                      fontWeight: '500',
                      textAlign: 'center'
                    }}>
                      Registration is free, but early sign-up is encouraged as places are limited.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Description Card */}
            {currentForum.description && (
              <div className="content-card">
                <div className="card-header">
                  <h3>About the Forum</h3>
                </div>
                <div className="card-body">
                  {renderHTMLContent(currentForum.description)}
                </div>
              </div>
            )}

            {/* Highlights Card */}
            {currentForum.highlights && (
              <div className="content-card highlight-card">
                <div className="card-header">
                  <h3>Key Highlights</h3>
                </div>
                <div className="card-body">
                  {renderHTMLContent(currentForum.highlights)}
                </div>
              </div>
            )}

            {/* Resources Section */}
            {((currentForum.blogLinks && currentForum.blogLinks.length > 0) ||
              (currentForum.newsLinks && currentForum.newsLinks.length > 0) ||
              (currentForum.resources && currentForum.resources.length > 0)) && (
              <div className="content-card">
                <div className="card-header">
                  <h3>📚 Resources & Coverage</h3>
                </div>
                <div className="card-body">
                  {/* Documents & Downloads */}
                  {currentForum.resources && currentForum.resources.length > 0 && (
                    <div className="resource-section">
                      <h4 className="resource-title">Documents & Downloads</h4>
                      <div className="resource-grid">
                        {currentForum.resources.map((resource, index) => (
                          <a
                            key={resource.id || index}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="resource-link"
                          >
                            <span className="resource-icon">📄</span>
                            <span className="resource-text">{resource.title}</span>
                            <span className="arrow">→</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Blog Links */}
                  {currentForum.blogLinks && currentForum.blogLinks.length > 0 && (
                    <div className="resource-section">
                      <h4 className="resource-title">Blog Posts</h4>
                      <div className="resource-grid">
                        {currentForum.blogLinks.map((link, index) => (
                          <a
                            key={link.id || index}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="resource-link"
                          >
                            <span className="resource-icon">📝</span>
                            <span className="resource-text">{link.title}</span>
                            <span className="arrow">→</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* News Links */}
                  {currentForum.newsLinks && currentForum.newsLinks.length > 0 && (
                    <div className="resource-section">
                      <h4 className="resource-title">News Coverage</h4>
                      <div className="resource-grid">
                        {currentForum.newsLinks.map((link, index) => (
                          <a
                            key={link.id || index}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="resource-link"
                          >
                            <span className="resource-icon">📰</span>
                            <span className="resource-text">{link.title}</span>
                            <span className="arrow">→</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Speakers Card */}
            {currentForum.speakers && currentForum.speakers.length > 0 && (
              <div className="content-card">
                <div className="card-header">
                  <h3>
                    {currentForum.status === 'upcoming' ? 'Confirmed Speakers' : 'Featured Speakers'}
                  </h3>
                </div>
                <div className="card-body">
                  <div className="speakers-grid">
                    {currentForum.speakers.map((speaker, index) => (
                      <div key={`${activeYear}-${speaker.id || index}`} className="speaker-card"
                        onMouseEnter={() => { if (window.matchMedia('(hover: hover)').matches) setHoveredSpeaker(index); }}
                        onMouseLeave={() => setHoveredSpeaker(null)}>
                        <SpeakerPhoto speaker={speaker} />
                        <div className="speaker-info">
                          <h4 className="speaker-name">{speaker.name}</h4>
                          {speaker.title && (
                            <p className="speaker-title">{speaker.title}</p>
                          )}
                          {speaker.organization && (
                            <p className="speaker-org"><MdOutlineAccountBalance aria-hidden="true" size={16} /><span>{speaker.organization}</span></p>
                          )}
                          {speaker.bio && (
                            <p className="speaker-bio">{speaker.bio}</p>
                          )}
                          {(speaker.linkedIn || speaker.website) && (
                            <div className="speaker-links">
                              {speaker.linkedIn && (
                                <a 
                                  href={speaker.linkedIn} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="speaker-link linkedin"
                                  aria-label={`${speaker.name} LinkedIn profile`}
                                >
                                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                                  </svg>
                                  LinkedIn
                                </a>
                              )}
                              {speaker.website && (
                                <a 
                                  href={speaker.website} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="speaker-link website"
                                  aria-label={`${speaker.name} personal website`}
                                >
                                  🌐 Website
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                        {speaker.talkTitle && <SpeakerTalk title={speaker.talkTitle} hovered={hoveredSpeaker === index} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Agenda Card */}
            {currentForum.agendaItems && currentForum.agendaItems.length > 0 && (
              <div className="content-card">
                <div className="card-header">
                  <h3>📋 Event Agenda</h3>
                </div>
                <div className="card-body">
                  {(() => {
                    // Group agenda items by day
                    const groupedItems = currentForum.agendaItems.reduce((acc, item) => {
                      const day = item.day || '';
                      if (!acc[day]) acc[day] = [];
                      acc[day].push(item);
                      return acc;
                    }, {});

                    const days = Object.keys(groupedItems);
                    const taggedDays = days.filter(d => d !== '');
                    const hasUntaggedItems = days.includes('');
                    const hasTaggedItems = taggedDays.length > 0;

                    // If there are both tagged and untagged items, assign untagged to the missing day
                    if (hasUntaggedItems && hasTaggedItems) {
                      // Find the lowest missing day number
                      const dayNumbers = taggedDays.map(d => {
                        const match = d.match(/Day (\d+)/i);
                        return match ? parseInt(match[1]) : 0;
                      }).filter(n => n > 0);

                      // Determine which day the untagged items should be assigned to
                      let assignDay = 'Day 1';
                      if (dayNumbers.length > 0) {
                        // If Day 1 is missing, assign to Day 1
                        // If Day 1 exists but Day 2 is missing and we have Day 3+, assign to Day 2
                        // Otherwise assign to the day before the lowest tagged day
                        const minDay = Math.min(...dayNumbers);
                        if (minDay > 1) {
                          assignDay = 'Day 1';
                        } else {
                          // Day 1 exists, find the next missing day or assign to Day 1
                          assignDay = 'Day 1';
                        }
                      }

                      // Move untagged items to the assigned day
                      if (!groupedItems[assignDay]) {
                        groupedItems[assignDay] = [];
                      }
                      groupedItems[assignDay] = [...groupedItems[''], ...groupedItems[assignDay]];
                      delete groupedItems[''];
                    }

                    const sortedDays = Object.keys(groupedItems).sort((a, b) => {
                      if (a === '') return -1;
                      if (b === '') return 1;
                      const numA = parseInt(a.match(/\d+/)?.[0] || '0');
                      const numB = parseInt(b.match(/\d+/)?.[0] || '0');
                      return numA - numB;
                    });


                    return (
                      <div className="agenda-list">
                        {sortedDays.map((day, dayIndex) => (
                          <details key={`${activeYear}-${day || 'programme'}`} className="agenda-day-group forum-day-disclosure" open={dayIndex === 0}>
                            <summary className={`agenda-day-header ${day.toLowerCase().replace(' ', '-')}`}>
                              <span className="day-label">{day || 'Programme'}</span>
                              <MdExpandMore className="forum-day-chevron" size={26} aria-hidden="true" />
                            </summary>
                            {groupAgendaIntoSessions(groupedItems[day]).map((block, index) => {
                              if (!block.session) {
                                return (
                                  <div key={block.item.id || index} className="agenda-item agenda-session">
                                    <AgendaTalk item={block.item} />
                                  </div>
                                );
                              }
                              // Session headings open to show every talk in the session
                              const { session, talks } = block;
                              const heading = (
                                <>
                                  <div className="agenda-time">{session.time}</div>
                                  <h4 className="agenda-session-title">{session.title}</h4>
                                  {talks.length > 0 && <MdExpandMore className="agenda-session-chevron" size={22} aria-hidden="true" />}
                                </>
                              );
                              if (talks.length === 0) {
                                return (
                                  <div key={session.id || index} className="agenda-item agenda-session agenda-session-heading">
                                    <div className="agenda-session-summary">{heading}</div>
                                  </div>
                                );
                              }
                              return (
                                <details key={session.id || index} className="agenda-item agenda-session agenda-session-heading">
                                  <summary className="agenda-session-summary">{heading}</summary>
                                  <div className="agenda-session-talks">
                                    {talks.map((talk, talkIndex) => (
                                      <AgendaTalk key={talk.id || talkIndex} item={talk} />
                                    ))}
                                  </div>
                                </details>
                              );
                            })}
                          </details>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* Agenda Coming Soon Message - Only for 2026 when no agenda exists */}
            {currentForum.year === 2026 && (!currentForum.agendaItems || currentForum.agendaItems.length === 0) && (
              <div className="content-card">
                <div className="card-header">
                  <h3>📋 Event Agenda</h3>
                </div>
                <div className="card-body">
                  <p style={{ marginBottom: '16px' }}>
                    A full agenda will be shared in the coming weeks. Follow us on{' '}
                    <a 
                      href="https://www.linkedin.com/company/ehealth-hub-for-cancer/posts/?feedView=all&viewAsMember=true" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ color: '#0077b5', fontWeight: '600', textDecoration: 'none' }}
                    >
                      LinkedIn
                    </a>
                    {' '}for the latest updates and speaker announcements.
                  </p>
                  <p>
                    We look forward to welcoming you back for another engaging and collaborative Forum.
                  </p>
                </div>
              </div>
            )}

            {/* Posters Card - Simplified for upcoming events */}
            {currentForum.status === 'past' && currentForum.posters && currentForum.posters.length > 0 && (
              <div className="content-card">
                <div className="card-header">
                  <h3>📄 Presented Posters</h3>
                </div>
                <div className="card-body">
                  <div className="posters-list">
                    {currentForum.posters.map((poster, index) => (
                      <div key={poster.id || index} className="poster-item">
                        <div className="poster-content">
                          <h4 className="poster-title">{poster.title}</h4>
                          <p className="poster-author">
                            <strong>Author:</strong> {poster.author}
                          </p>
                          {poster.affiliations && (
                            <p className="poster-affiliations">
                              <strong>Affiliations:</strong> {poster.affiliations}
                            </p>
                          )}
                        </div>
                        {poster.posterLink && (
                          <a href={poster.posterLink} target="_blank" rel="noopener noreferrer" className="view-poster-btn">
                            📄 View Poster
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Media Gallery Card */}
            {currentForum.mediaGalleryUrl && (
              <div className="content-card gallery-card">
                <div className="card-header">
                  <h3><MdOutlinePhotoLibrary aria-hidden="true" /> Photo Gallery</h3>
                </div>
                <div className="card-body">
                  <p>View photos and highlights from the forum</p>
                  <a href={currentForum.mediaGalleryUrl} target="_blank" rel="noopener noreferrer" className="gallery-btn">
                    <MdOutlinePhotoLibrary size={19} aria-hidden="true" />
                    <span>View photo gallery</span>
                    <MdOpenInNew size={17} aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}

            {/* Sponsors Section */}
            {currentForum.sponsors && currentForum.sponsors.length > 0 && (
              <div className="content-card sponsors-card">
                <div className="card-header">
                  <h3>🤝 Thanks to Our Sponsors</h3>
                </div>
                <div className="card-body">
                  <div className="sponsors-grid">
                    {/* Group sponsors by tier */}
                    {['platinum', 'gold', 'silver', 'bronze', 'standard'].map(tier => {
                      const tierSponsors = currentForum.sponsors.filter(s => s.tier === tier);
                      if (tierSponsors.length === 0) return null;
                      
                      return (
                        <div key={tier} className={`sponsor-tier-group ${tier}`}>
                          <h4 className="sponsor-tier-title">
                            {tier.charAt(0).toUpperCase() + tier.slice(1)} Sponsors
                          </h4>
                          <div className="sponsor-logos">
                            {tierSponsors.map((sponsor, index) => (
                              <div key={sponsor.id || index} className="sponsor-logo-item">
                                {sponsor.website ? (
                                  <a 
                                    href={sponsor.website} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    title={sponsor.name}
                                    className="sponsor-link"
                                  >
                                    {sponsor.logo ? (
                                      <img 
                                        src={sponsor.logo} 
                                        alt={sponsor.name} 
                                        className={`sponsor-logo ${tier}`}
                                      />
                                    ) : (
                                      <div className="sponsor-name">{sponsor.name}</div>
                                    )}
                                  </a>
                                ) : (
                                  sponsor.logo ? (
                                    <img 
                                      src={sponsor.logo} 
                                      alt={sponsor.name} 
                                      className={`sponsor-logo ${tier}`}
                                    />
                                  ) : (
                                    <div className="sponsor-name">{sponsor.name}</div>
                                  )
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AllIslandForum;