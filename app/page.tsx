import ContactForm from "@/app/components/contact-form";
import BongoCat from "@/app/components/bongo-cat";
import KeyboardWorld from "@/app/components/keyboard-world";
import ProjectsCarousel from "@/app/components/projects-carousel";
import SkillButtons from "@/app/components/skill-buttons";
import CertificationGallery from "@/app/components/certification-gallery";
import { profile, socials } from "@/app/data/portfolio";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Certifications", href: "#certifications" },
  { label: "Contact", href: "#contact" },
];

function ContactIcon({ platform }: { platform: string }) {
  if (platform === "Email") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
  }

  if (platform === "Instagram") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></svg>;
  }

  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.44-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.62 0 4.29 2.38 4.29 5.48v6.26zM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.1 20.45H3.54V9H7.1v11.45zM22.2 0H1.8C.8 0 0 .8 0 1.8v20.4c0 1 .8 1.8 1.8 1.8h20.4c1 0 1.8-.8 1.8-1.8V1.8c0-1-.8-1.8-1.8-1.8Z" /></svg>;
}

export default function Home() {
  return (
    <KeyboardWorld buddy={<BongoCat />}>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Back to Home"><span className="wordmark-mark" /></a>
        <nav className="site-nav" aria-label="Main navigation">
          {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <a className="header-note" href="#contact"><span className="status-dot" /> AVAILABLE FOR WORK <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero section-shell" id="home" aria-labelledby="hero-title">
          <div className="hero-copy reveal-on-scroll">
            <p className="eyebrow"><span>01 / 05</span> DEVELOPER PORTFOLIO</p>
            <h1 id="hero-title"><span className="hero-intro-word">HELLO, I&apos;M</span><span className="hero-name">{profile.name}</span></h1>
            <p className="hero-role">{profile.role}</p>
            <p className="hero-description">{profile.intro}</p>
            <nav className="hero-socials" aria-label="Contact and social platforms">
              {socials.map((social) => (
                <a key={social.name} className="hero-social-link" href={social.url} target={social.name === "Email" ? undefined : "_blank"} rel={social.name === "Email" ? undefined : "noreferrer"} aria-label={`${social.name}: ${social.label}`} title={social.name}>
                  <ContactIcon platform={social.name} />
                </a>
              ))}
              <a className="hero-social-link" href="/cv-aditia.pdf" download="cv-aditia.pdf" aria-label="Download CV (PDF)" title="Download CV">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v11m-4-4 4 4 4-4M5 17v3h14v-3" /></svg>
              </a>
            </nav>
          </div>                    
        </section>

        <section className="skills-section section-shell" id="skills" aria-labelledby="skills-title">
          <p className="eyebrow"><span>02 / 05</span> THE TOOLBOX</p>
          <div className="skills-layout">
            <div className="skills-heading-row reveal-on-scroll">
              <h2 id="skills-title">SKILLS<span className="heading-outline">.</span></h2>
            </div>
            <div className="skills-keyboard-column">
              <div className="skills-keyboard-slot" id="skills-keyboard-slot" aria-hidden="true" />
              <div className="skills-copy reveal-on-scroll"><span>25 KEYS · 25 WAYS TO MAKE IT WORK</span><p>Hover, tap, or use the key shown on each cap.</p></div>
            </div>
            <div className="skills-list-column">
              <SkillButtons />
            </div>
          </div>
        </section>

        <section className="project-section section-shell" id="projects" aria-labelledby="projects-title">
          <div className="section-topline reveal-on-scroll"><p className="eyebrow"><span>03 / 05</span> MADE WITH CURIOSITY</p><span className="section-code">SIDE QUESTS INCLUDED</span></div>
          <h2 id="projects-title">PROJECTS<span className="heading-outline">.</span></h2>
          <p className="projects-intro reveal-on-scroll">A few things from the workbench. Pick a card and take a look around.</p>
          <div className="reveal-on-scroll"><ProjectsCarousel /></div>
          <p className="cat-caption">I supervise the keyboard. The keyboard supervises the code.</p>
        </section>

        <section className="certification-section section-shell" id="certifications" aria-labelledby="certifications-title">
          <div className="section-topline reveal-on-scroll"><p className="eyebrow"><span>04 / 05</span> LEARNING IN PUBLIC</p><span className="section-code">CERTIFICATES &amp; TRAINING</span></div>
          <h2 id="certifications-title">CERTIFICATIONS<span className="heading-outline">.</span></h2>
          <p className="certifications-intro reveal-on-scroll">A record of courses, training, and credentials earned along the way.</p>
          <CertificationGallery />
        </section>

        <section className="contact-section section-shell" id="contact" aria-labelledby="contact-title">
          <p className="eyebrow"><span>05 / 05</span> GOT A GOOD ONE?</p>
          <div className="contact-layout reveal-on-scroll">
            <div className="contact-copy">
              <h2 id="contact-title">LET&apos;S WORK<br /><span>TOGETHER</span><i>.</i></h2>
              <p>Have an idea, a challenge, or a keyboard shortcut I should know? My inbox is open.</p>
              <span className="contact-decoration" aria-hidden="true">✳</span>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site-footer section-shell">
        <a className="footer-mark" href="#home" aria-label="Back to top" />
        <p>DESIGNED & BUILT WITH A LITTLE TOO MUCH COFFEE.</p>
        <nav className="social-links" aria-label="Social links">
          {socials.map((social) => social.url
            ? <a key={social.name} href={social.url} target={social.name === "Email" ? undefined : "_blank"} rel={social.name === "Email" ? undefined : "noreferrer"} aria-label={social.name}>{social.mark}</a>
            : <span key={social.name} aria-label={`${social.name} link not set`}>{social.mark}</span>)}
        </nav>
      </footer>
    </KeyboardWorld>
  );
}
