import Link from "../components/RouterLink";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import Reveal from "../components/Reveal";
import ThreePillarsVideo from "../components/ThreePillarsVideo";
import CubeStructure from "../components/CubeStructure";
import CapabilitiesScroll from "../components/CapabilitiesScroll";
import ImpactStats from "../components/ImpactStats";
import FAQ from "../components/FAQ";
import CuriositySection from "../components/CuriositySection";
import IntentSection from "../components/IntentSection";
import ProblemCTA from "../components/ProblemCTA";
import "../components/HomeApproachSections.css";
import ClientVoicesSection from "../components/ClientVoicesSection";
import "../components/ClientVoicesSection.css";

export default function HomePage() {
  return <div className="page-shell home-page">
    <section className="hero-section">
      <div className="hero-shell">
        <div className="hero-grid" />
        <div className="hero-release-wash" aria-hidden="true" />
        <CubeStructure />
        <div className="hero-content"><Reveal><p className="eyebrow"><span className="pulse-dot" /> Practical growth ecosystem</p><h1><span>WE BUILD</span><span>WHAT</span><span>SHOULD</span><span className="hero-accent">EXIST.</span></h1><p className="hero-lede">We bring strategy, design, technology and innovation together around meaningful problems.</p><div className="hero-actions"><Link className="button button-primary" href="/contact">Start a conversation <ArrowUpRight size={17} /></Link><Link className="button button-ghost" href="#verticals">Explore the system <ArrowDownRight size={17} /></Link></div></Reveal></div>
        <div className="hero-side-note"><span className="hero-state-count">01</span> / 04<br /><span>FIND · THINK · BUILD · MOVE</span></div>
      </div>
    </section>

    <section id="about" className="light-section home-ideas-section" aria-labelledby="home-ideas-title">
      <Reveal className="home-ideas-reveal">
        <div className="home-ideas-header">
          <div className="home-ideas-copy">
            <p className="home-ideas-eyebrow">OUR CAPABILITIES</p>
            <h2 id="home-ideas-title" className="home-ideas-title">
              <span>IDEAS GET</span>
              <span>STRONGER</span>
              <span>WHEN</span>
              <span>THE LOOP</span>
              <span className="home-ideas-accent">STAYS OPEN.</span>
            </h2>
          </div>
          <p className="home-ideas-lede">
            Scroll through the walkthrough to see how our three engines connect in one continuous loop.
          </p>
        </div>
      </Reveal>
      <ThreePillarsVideo />
    </section>

    <CapabilitiesScroll />

    <CuriositySection />

    <ImpactStats />

    <FAQ />

    <IntentSection />

    <ClientVoicesSection />

    <ProblemCTA />
    </div>;
}
