import React from "react";
import { Link } from "react-router-dom";
import "./ForumBanner.css";

import bannerImage from '../Images/sliders/all_island_2027_banner.jpg';

// Promotes the upcoming All-Island Cancer Data Forum in place of the home slider
function ForumBanner() {
  return (
    <div className="forum-banner-wrapper">
      <Link to="/forum" className="forum-banner-link">
        <img
          src={bannerImage}
          alt="3rd All-Island Cancer Data Forum, 18-19 January 2027, University of Limerick"
          className="forum-banner-image"
        />
      </Link>
      <div className="forum-banner-cta">
        <Link to="/forum" className="forum-banner-button">
          View the Forum programme
        </Link>
      </div>
    </div>
  );
}

export default ForumBanner;
