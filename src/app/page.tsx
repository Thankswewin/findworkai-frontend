import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Compass,
  FileText,
  Search,
  Sparkles,
} from "lucide-react";
import { LandingHeader } from "@/components/layouts/LandingHeader";
import { Footer } from "@/components/layouts/Footer";

export const metadata = {
  title: "FindWorkAI — Turn business research into your next opportunity",
  description:
    "A focused workspace to review business opportunities, build a shortlist, and prepare thoughtful outreach. Explore with clearly labelled sample data.",
};

export default function Home() {
  return (
    <div className="fw-site">
      <LandingHeader />
      <main id="main-content">
        <section className="fw-hero fw-container">
          <div className="fw-hero-copy">
            <span className="fw-eyebrow">
              <span className="fw-dot" /> A clearer way to find your next client
            </span>
            <h1>
              Good work starts with the <em>right opportunity.</em>
            </h1>
            <p>
              Find the businesses you could help. Bring your research together,
              build a shortlist, and turn a promising lead into a thoughtful
              first conversation.
            </p>
            <div className="fw-actions">
              <Link className="fw-button" href="/search">
                Explore the workspace <ArrowRight size={18} />
              </Link>
              <a className="fw-text-link" href="#how-it-works">
                See how it works <ArrowUpRight size={17} />
              </a>
            </div>
            <p className="fw-small">
              Try the sample collection. No account or credit card needed.
            </p>
          </div>
          <div className="fw-preview" aria-label="Example opportunity review">
            <div className="fw-preview-top">
              <span>
                <Compass size={18} /> Opportunity workspace
              </span>
              <span className="fw-pill">Sample</span>
            </div>
            <div className="fw-preview-body">
              <div className="fw-preview-label">
                A business worth a closer look
              </div>
              <div className="fw-business-mark">N</div>
              <h2>Northstar Coffee</h2>
              <p>Independent café · Sample business</p>
              <div className="fw-preview-note">
                <span>
                  <Sparkles size={16} /> A place to start
                </span>
                <p>
                  Could a clearer menu and an easier way to enquire help this
                  business?
                </p>
              </div>
              <div className="fw-preview-line">
                <Check size={17} /> Review the opportunity
              </div>
              <div className="fw-preview-line">
                <Bookmark size={17} /> Save to your shortlist
              </div>
              <div className="fw-preview-line">
                <FileText size={17} /> Prepare a personal introduction
              </div>
            </div>
            <div className="fw-preview-bottom">
              <span>Research with purpose.</span>
              <ArrowUpRight size={20} />
            </div>
          </div>
        </section>
        <section className="fw-strip">
          <div className="fw-container">
            <span>Made for independent professionals and small teams</span>
            <span>
              Web design <b>·</b> Marketing <b>·</b> Local business services
            </span>
          </div>
        </section>
        <section className="fw-container fw-section" id="how-it-works">
          <div className="fw-section-heading">
            <div>
              <span className="fw-eyebrow">From research to a next step</span>
              <h2>
                Less scattered research.
                <br />
                More considered outreach.
              </h2>
            </div>
            <p>
              One place to think through who you can help and what you can
              offer.
            </p>
          </div>
          <div className="fw-steps">
            {[
              {
                icon: Search,
                title: "Explore the opportunity",
                copy: "Browse a fictional collection to learn the workflow, or add prospects from your own research.",
              },
              {
                icon: Bookmark,
                title: "Build a useful shortlist",
                copy: "Review each business, record your observations, and save the opportunities you want to revisit.",
              },
              {
                icon: FileText,
                title: "Make the first draft yours",
                copy: "Start with an editable introduction. Download your shortlist or copy your draft when you are ready.",
              },
            ].map((step, i) => (
              <article key={step.title}>
                <div className="fw-step-top">
                  <step.icon size={24} />
                  <span>0{i + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="fw-container fw-callout">
          <div>
            <span className="fw-eyebrow">Know what you’re working with</span>
            <h2>Your judgment comes first.</h2>
            <p>
              The sample collection is fictional. Your own prospects and notes
              stay in this browser. Drafts are editable templates and nothing is
              sent automatically.
            </p>
          </div>
          <Link href="/search" className="fw-button">
            Find your starting point <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
