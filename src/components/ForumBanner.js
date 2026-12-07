import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Ticket, CalendarDays, MapPin, Megaphone } from "lucide-react";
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
  const announcementRef = useRef(null);
  const [announcementHeight, setAnnouncementHeight] = useState(76);
  useLayoutEffect(() => {
    const element = announcementRef.current;
    if (!element) return;
    const measure = () => setAnnouncementHeight(element.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getCountdown()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    getForumData(FORUM_YEAR).then(data => { if (active) setForum(data); })
      .catch(error => console.error('Error loading forum for banner:', error));
    return () => { active = false; };
  }, []);
  const now = new Date();
  const isLive = now >= FORUM_START && now < FORUM_END;
  const isOver = now >= FORUM_END;
  const registrationOpen = !isOver && forum?.status === 'upcoming' && forum?.registrationLink;
  return (
    <section className="forum-landing" style={{ '--forum-announcement-height': `${announcementHeight}px` }} aria-label="2027 All-Island Cancer Data Forum">
      <aside ref={announcementRef} className="forum-announcement" aria-label="2027 Forum announcement">
        <div className="forum-announcement-inner">
          <span className="forum-announcement-title"><span className="forum-announcement-beacon" aria-hidden="true" /><Megaphone size={18} aria-hidden="true" /><span>eHealth Hub <strong>2027 Forum</strong></span></span>
          {!isLive && !isOver && <div className="forum-announcement-countdown" aria-label={`${countdown.days} days, ${countdown.hours} hours and ${countdown.minutes} minutes until the Forum`}>
            {[['days', countdown.days], ['hrs', countdown.hours], ['mins', countdown.minutes]].map(([label, value]) => <span key={label}><strong>{String(value).padStart(2, '0')}</strong><small>{label}</small></span>)}
          </div>}
          {(isLive || isOver) && <span className="forum-announcement-status">{isLive ? 'Happening now' : 'Explore the event'}</span>}
          <div className="forum-announcement-links">
            {registrationOpen && <a className="forum-announcement-register" href={forum.registrationLink} target="_blank" rel="noopener noreferrer"><Ticket size={16} aria-hidden="true" />Register now</a>}
            <Link to="/forum">Programme<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </aside>
      <div className="forum-landing-hero">
        <div className="forum-landing-copy">
          <span className="forum-landing-eyebrow">3rd All-Island Cancer Data Forum</span>
          <h1><span className="forum-desktop-headline">Connecting data.<br />Advancing cancer care.</span><span className="forum-mobile-headline">2027 Cancer Data Forum</span></h1>
          <p>Join the conversation on cancer data, research and innovation. Bringing our community together to turn shared knowledge into better outcomes.</p>
          <ul className="forum-landing-facts">
            <li><CalendarDays size={19} aria-hidden="true" /><span>18–19 January 2027</span></li>
            <li><MapPin size={19} aria-hidden="true" /><span>University of Limerick</span></li>
          </ul>
          <Link className="forum-landing-discover" to="/forum">Discover the Forum<ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="forum-landing-visual">
          <picture>
            <source media="(max-width: 600px)" srcSet={bannerImageMobile} />
            <img src={bannerImage} alt="3rd All-Island Cancer Data Forum, 18–19 January 2027 at the University of Limerick" fetchPriority="high" />
          </picture>
          <span className="forum-landing-caption">Cancer data. Research. Collaboration.</span>
        </div>
      </div>
    </section>
  );
}

export default ForumBanner;
