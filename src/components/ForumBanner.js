import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users, ArrowRight, Ticket } from "lucide-react";
import { getForumData } from "../services/forumService";
import "./ForumBanner.css";

import bannerImage from '../Images/sliders/all_island_2027_banner.jpg';
import bannerImageMobile from '../Images/sliders/all_island_2027_banner_mobile.jpg';

const FORUM_YEAR = '2027';
const FORUM_START = new Date(2027, 0, 18, 9, 0); // 18 Jan 2027, 9am
const FORUM_END = new Date(2027, 0, 20); // after the second day

const getCountdown = () => {
  const ms = Math.max(0, FORUM_START - new Date());
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60)
  };
};

// Promotes the upcoming All-Island Cancer Data Forum in place of the home slider
function ForumBanner() {
  const [countdown, setCountdown] = useState(getCountdown);
  const [forum, setForum] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getCountdown()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Registration link and speaker count come from the Forum admin
  useEffect(() => {
    getForumData(FORUM_YEAR)
      .then(setForum)
      .catch(error => console.error('Error loading forum for banner:', error));
  }, []);

  const now = new Date();
  const isLive = now >= FORUM_START && now < FORUM_END;
  const isOver = now >= FORUM_END;
  const registrationOpen = !isOver && forum?.status === 'upcoming' && forum?.registrationLink;
  const speakerCount = forum?.speakers?.length || 0;

  return (
    <section className="forum-hero">
      <div className="forum-hero-glow" aria-hidden="true" />

      <div className="forum-hero-inner">
        <div className="forum-hero-eyebrow">
          <span className="forum-hero-pulse" aria-hidden="true" />
          {isLive ? 'Happening now' : isOver ? 'Thank you for joining us' : registrationOpen ? 'Registration now open' : 'Save the date'}
        </div>

        <Link to="/forum" className="forum-hero-card">
          <picture>
            {/* Taller version on phones so the text stays readable */}
            <source media="(max-width: 600px)" srcSet={bannerImageMobile} />
            <img
              src={bannerImage}
              alt="3rd All-Island Cancer Data Forum, 18-19 January 2027, University of Limerick"
              className="forum-hero-image"
            />
          </picture>
        </Link>

        <div className="forum-hero-panel">
          {!isLive && !isOver && (
            <div className="forum-hero-countdown" aria-label={`${countdown.days} days to go`}>
              {[['days', countdown.days], ['hours', countdown.hours], ['mins', countdown.minutes]].map(([label, value]) => (
                <div key={label} className="countdown-unit">
                  <span className="countdown-value">{String(value).padStart(2, '0')}</span>
                  <span className="countdown-label">{label}</span>
                </div>
              ))}
            </div>
          )}

          <ul className="forum-hero-facts">
            <li><Calendar size={18} /> 18–19 January 2027</li>
            <li><MapPin size={18} /> University of Limerick</li>
            {speakerCount > 0 && <li><Users size={18} /> {speakerCount} speakers</li>}
          </ul>

          <div className="forum-hero-actions">
            {registrationOpen && (
              <a
                href={forum.registrationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="forum-hero-btn primary"
              >
                <Ticket size={18} /> Register now
              </a>
            )}
            <Link to="/forum" className="forum-hero-btn secondary">
              View the programme <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ForumBanner;
