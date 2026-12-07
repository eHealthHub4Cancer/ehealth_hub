import React from "react";
import HomeSlider from "./HomeSlider";
import ForumBanner from "./ForumBanner";
import CollaboratorsSection from './CollaboratorsSection';
import FundingSection from "./FundingSection";
import HeroSection from "./HeroSection";
import DigitalInitiatives from "./DigitalInitiatives";
import EuropeanResearch from "./EuropeanResearch";

import "./HomePage.css";

// Show the Forum banner instead of the slider until the end of 31 January 2027
const FORUM_BANNER_END = new Date(2027, 1, 1);

function HomePage() {
  return (
    <div className="home-page">
        {new Date() < FORUM_BANNER_END ? <ForumBanner /> : <HomeSlider />}
        <HeroSection/>
        <EuropeanResearch/>
        <CollaboratorsSection/>
        <FundingSection/>
        <DigitalInitiatives/>
    </div>
  );
}

export default HomePage;