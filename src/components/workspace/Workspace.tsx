"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Copy,
  Download,
  FileText,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { csvCell, introduction, Prospect, samples } from "./data";

const storageKey = "findworkai-workspace-v1";
type SavedState = {
  prospects: Prospect[];
  saved: string[];
  notes: Record<string, string>;
  drafts: Record<string, string>;
};
const emptyState: SavedState = {
  prospects: [],
  saved: [],
  notes: {},
  drafts: {},
};
function validState(value: unknown): value is SavedState {
  if (!value || typeof value !== "object") return false;
  const item = value as SavedState;
  const textMap = (map: unknown) =>
    !!map &&
    typeof map === "object" &&
    !Array.isArray(map) &&
    Object.values(map).every((v) => typeof v === "string");
  return (
    Array.isArray(item.prospects) &&
    item.prospects.every(
      (p) =>
        p &&
        p.source === "manual" &&
        ["id", "name", "category", "location", "observation"].every(
          (key) => typeof p[key as keyof Prospect] === "string",
        ),
    ) &&
    Array.isArray(item.saved) &&
    item.saved.every((id) => typeof id === "string") &&
    textMap(item.notes) &&
    textMap(item.drafts)
  );
}

export function Workspace() {
  const [data, setData] = useState<SavedState>(emptyState);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [view, setView] = useState<"sample" | "manual" | "saved">("sample");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const detailRef = useRef<HTMLElement>(null);
  const all = [...samples, ...data.prospects];
  const selected = all.find((p) => p.id === selectedId);
  const collection =
    view === "saved"
      ? all.filter((p) => data.saved.includes(p.id))
      : view === "manual"
        ? data.prospects
        : samples;
  const categories = Array.from(new Set(collection.map((p) => p.category)));
  const results = collection.filter(
    (p) =>
      (category === "All categories" || p.category === category) &&
      `${p.name} ${p.location} ${p.category}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (!validState(parsed)) throw new Error("Invalid workspace");
        setData(parsed);
      }
    } catch {
      setStorageError(
        "Your saved workspace could not be loaded. Changes will stay in this session. Download your shortlist to keep a copy.",
      );
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || storageError) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      setStorageError(
        "This browser could not save your changes. Download your shortlist before leaving this page.",
      );
    }
  }, [data, ready, storageError]);

  function switchView(next: typeof view) {
    setView(next);
    setQuery("");
    setCategory("All categories");
    setSelectedId(null);
    setAdding(false);
    setMessage("");
  }
  function select(p: Prospect) {
    setSelectedId(p.id);
    setMessage("");
    window.setTimeout(() => detailRef.current?.focus(), 0);
  }
  function toggleSave(p: Prospect) {
    const saved = data.saved.includes(p.id);
    setData((current) => ({
      ...current,
      saved: saved
        ? current.saved.filter((id) => id !== p.id)
        : [...current.saved, p.id],
    }));
    setMessage(
      saved
        ? `${p.name} removed from shortlist.`
        : `${p.name} saved to shortlist.`,
    );
  }
  function download() {
    const chosen = all.filter((p) => data.saved.includes(p.id));
    const rows = [
      [
        "Business",
        "Category",
        "Location",
        "Source",
        "Research prompt / observation",
        "Notes",
        "Draft",
      ],
      ...chosen.map((p) => [
        p.name,
        p.category,
        p.location,
        p.source === "sample"
          ? "FICTIONAL SAMPLE"
          : "User research — unverified",
        p.observation,
        data.notes[p.id] || "",
        data.drafts[p.id] ?? introduction(p),
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(
        ["\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8;" },
      ),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "findworkai-shortlist.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(
      "Shortlist downloaded. Sample entries are labelled in the file.",
    );
  }
  async function copyDraft() {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(
        data.drafts[selected.id] ?? introduction(selected),
      );
      setMessage("Draft copied. Review the placeholders before using it.");
    } catch {
      setMessage(
        "Copy is unavailable here. Select and copy the draft text below.",
      );
    }
  }
  function addProspect(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const location = String(form.get("location") || "").trim();
    if (!name || !location) {
      setMessage("Enter a business name and location.");
      return;
    }
    const prospect: Prospect = {
      id: `manual-${crypto.randomUUID()}`,
      name,
      location,
      category: String(form.get("category") || "").trim() || "Other",
      observation: String(form.get("observation") || "").trim(),
      source: "manual",
    };
    setData((current) => ({
      ...current,
      prospects: [...current.prospects, prospect],
    }));
    setAdding(false);
    setQuery("");
    setCategory("All categories");
    select(prospect);
    setMessage("Prospect added from your research.");
  }

  return (
    <div className="fw-workspace">
      <aside className="fw-sidebar">
        <Link href="/" className="fw-brand">
          <span>
            <Compass size={22} />
          </span>
          FindWorkAI
        </Link>
        <div className="fw-sidebar-label">Your workspace</div>
        <nav aria-label="Workspace">
          <button
            aria-pressed={view === "sample"}
              className={view === "sample" ? "active" : ""}
            onClick={() => switchView("sample")}
          >
            <Search size={19} />
            Sample collection <span>6</span>
          </button>
          <button
            aria-pressed={view === "manual"}
              className={view === "manual" ? "active" : ""}
            onClick={() => switchView("manual")}
          >
            <Compass size={19} />
            My prospects <span>{data.prospects.length}</span>
          </button>
          <button
            aria-pressed={view === "saved"}
              className={view === "saved" ? "active" : ""}
            onClick={() => switchView("saved")}
          >
            <Bookmark size={19} />
            Shortlist <span>{data.saved.length}</span>
          </button>
        </nav>
        <div className="fw-sidebar-bottom">
          <div className="fw-sidebar-note">
            <span>Make it your own</span>
            <p>
              Add a business from your research and plan your next conversation.
            </p>
            <button
              onClick={() => {
                switchView("manual");
                setAdding(true);
              }}
            >
              Add a prospect <ArrowRight size={16} />
            </button>
          </div>
          <Link href="/">
            {" "}
            <ArrowLeft size={15} />
            Back to FindWorkAI
          </Link>
        </div>
      </aside>
      <main className="fw-workspace-main" id="main-content">
        <header className="fw-workspace-top">
          <span>
            Discover <ChevronRight size={14} /> Review{" "}
            <ChevronRight size={14} /> Prepare
          </span>
          <Link href="/pricing">
            Service availability <ArrowRight size={14} />
          </Link>
        </header>
        <div className="fw-workspace-content">
          <div className="fw-workspace-heading">
            <div>
              <span className="fw-eyebrow">
                A little research. A useful next step.
              </span>
              <h1>
                {view === "sample"
                  ? "Find your next opportunity."
                  : view === "manual"
                    ? "Your research, in one place."
                    : "The opportunities worth keeping."}
              </h1>
              <p>
                {view === "sample"
                  ? "Explore the workflow with our fictional business collection."
                  : view === "manual"
                    ? "Add businesses you have researched and keep track of your ideas."
                    : "Return to your notes and prepare a thoughtful introduction."}
              </p>
            </div>
            {view === "manual" ? (
              <button className="fw-button" onClick={() => setAdding(!adding)}>
                <Plus size={17} />
                Add a prospect
              </button>
            ) : (
              <button
                className="fw-button fw-button-light"
                disabled={!data.saved.length || !ready}
                onClick={download}
              >
                <Download size={17} />
                Export shortlist
              </button>
            )}
          </div>
          <div className="fw-notice">
            <span className="fw-pill">
              {view === "sample" ? "Sample mode" : "Local workspace"}
            </span>
            <p>
              {view === "sample"
                ? "These businesses are fictional. Opportunities are prompts to explore, and no live search or AI analysis is running."
                : "Saved in this browser only, with no account sync. Verify your research before contacting a business."}
            </p>
          </div>
          {storageError && (
            <p className="fw-error" role="alert">
              {storageError}
            </p>
          )}
          <div className="fw-status" role="status" aria-live="polite">
            {message}
          </div>
          {adding && (
            <form className="fw-add-form" onSubmit={addProspect}>
              <div className="fw-panel-title">
                <h2>Add a prospect</h2>
                <button
                  type="button"
                  aria-label="Close add prospect"
                  onClick={() => setAdding(false)}
                >
                  <X size={20} />
                </button>
              </div>
              <p>
                Use your own research. Please keep sensitive personal
                information out of this workspace.
              </p>
              <div className="fw-form-grid">
                <label>
                  Business name
                  <input name="name" required maxLength={120} autoFocus />
                </label>
                <label>
                  Location
                  <input name="location" required maxLength={120} />
                </label>
                <label>
                  Category
                  <input
                    name="category"
                    maxLength={80}
                    placeholder="e.g. Web design"
                  />
                </label>
                <label>
                  Your observation
                  <input
                    name="observation"
                    maxLength={500}
                    placeholder="What could you help with?"
                  />
                </label>
              </div>
              <button className="fw-button" type="submit" disabled={!ready}>
                Add to my prospects <ArrowRight size={16} />
              </button>
            </form>
          )}
          <div className="fw-workspace-grid">
            <section className="fw-results" aria-label="Business collection">
              <div className="fw-filters">
                <label className="fw-search">
                  <Search size={18} />
                  <span className="sr-only">Search collection</span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search business, city, or category"
                  />
                </label>
                <label>
                  <span className="sr-only">Category</span>
                  <select
                    aria-label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option>All categories</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="fw-result-count">
                {results.length}{" "}
                {results.length === 1 ? "business" : "businesses"}
                <span>
                  {view === "sample"
                    ? "Fictional examples"
                    : view === "manual"
                      ? "Your research"
                      : "Your saved collection"}
                </span>
              </div>
              {!ready ? (
                <p role="status">Loading your workspace…</p>
              ) : results.length ? (
                <div className="fw-business-list">
                  {results.map((p) => (
                    <article
                      className={`fw-business-card ${selectedId === p.id ? "selected" : ""}`}
                      key={p.id}
                    >
                      <div className="fw-card-top">
                        <div className="fw-business-icon">
                          {p.name.slice(0, 1)}
                        </div>
                        <span
                          className={`fw-source ${p.source === "manual" ? "manual" : ""}`}
                        >
                          {p.source === "sample" ? "Sample" : "Your research"}
                        </span>
                        <button
                          className={`fw-save ${data.saved.includes(p.id) ? "saved" : ""}`}
                          aria-label={`${data.saved.includes(p.id) ? "Unsave" : "Save"} ${p.name}`}
                          aria-pressed={data.saved.includes(p.id)}
                          onClick={() => toggleSave(p)}
                        >
                          <Bookmark
                            size={19}
                            fill={
                              data.saved.includes(p.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      </div>
                      <h2>
                        <button onClick={() => select(p)}>{p.name}</button>
                      </h2>
                      <div className="fw-meta">
                        {p.category}
                        <span>·</span>
                        <MapPin size={13} />
                        {p.location}
                      </div>
                      <p>
                        {p.observation ||
                          "Add your observations in the review panel."}
                      </p>
                      <button className="fw-review" onClick={() => select(p)}>
                        Review opportunity <ArrowRight size={16} />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="fw-empty">
                  <Search size={28} />
                  <h2>
                    {query || category !== "All categories"
                      ? "No matching businesses"
                      : view === "saved"
                        ? "Your shortlist starts here"
                        : "Bring your first prospect"}
                  </h2>
                  <p>
                    {query || category !== "All categories"
                      ? "Try a different business name, city, or category."
                      : view === "saved"
                        ? "Save a business from a collection to return to it here."
                        : "Add a business from your own research to begin."}
                  </p>
                  <button
                    className="fw-button fw-button-light"
                    onClick={() => {
                      if (query || category !== "All categories") {
                        setQuery("");
                        setCategory("All categories");
                      } else if (view === "saved") switchView("sample");
                      else setAdding(true);
                    }}
                  >
                    {query || category !== "All categories"
                      ? "Clear filters"
                      : view === "saved"
                        ? "Explore samples"
                        : "Add a prospect"}
                  </button>
                </div>
              )}
            </section>
            <aside
              className="fw-detail"
              tabIndex={-1}
              ref={detailRef}
              aria-label="Opportunity review"
            >
              {selected ? (
                <>
                  <div className="fw-panel-title">
                    <span className="fw-eyebrow">Opportunity review</span>
                    <button
                      aria-label="Close review"
                      onClick={() => setSelectedId(null)}
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <span className="fw-source">
                    {selected.source === "sample"
                      ? "Fictional sample business"
                      : "Added from your research"}
                  </span>
                  <h2>{selected.name}</h2>
                  <p className="fw-meta">
                    {selected.category} · {selected.location}
                  </p>
                  <div className="fw-detail-prompt">
                    <h3>
                      {selected.source === "sample"
                        ? "A question to explore"
                        : "Your observation"}
                    </h3>
                    <p>{selected.observation || "No observation added yet."}</p>
                  </div>
                  <p className="fw-small">
                    {selected.source === "sample"
                      ? "This is a research prompt, not a verified business assessment."
                      : "This information has not been independently verified."}
                  </p>
                  <label className="fw-field">
                    Research notes
                    <textarea
                      maxLength={5000}
                      rows={3}
                      value={data.notes[selected.id] || ""}
                      onChange={(e) =>
                        setData({
                          ...data,
                          notes: {
                            ...data.notes,
                            [selected.id]: e.target.value,
                          },
                        })
                      }
                      placeholder="What have you checked? What could you offer?"
                    />
                  </label>
                  <button
                    className="fw-button fw-full"
                    onClick={() => toggleSave(selected)}
                  >
                    {data.saved.includes(selected.id) ? (
                      <Check size={17} />
                    ) : (
                      <Bookmark size={17} />
                    )}
                    {data.saved.includes(selected.id)
                      ? "Saved · Remove from shortlist"
                      : "Save to shortlist"}
                  </button>
                  <div className="fw-draft-heading">
                    <FileText size={18} />
                    <h3>Prepare an introduction</h3>
                  </div>
                  <p className="fw-small">
                    Editable template. Replace the placeholders and verify your
                    claims. Nothing is sent from here.
                  </p>
                  <label className="fw-field">
                    Your draft
                    <textarea
                      rows={10}
                      maxLength={10000}
                      value={data.drafts[selected.id] ?? introduction(selected)}
                      onChange={(e) =>
                        setData({
                          ...data,
                          drafts: {
                            ...data.drafts,
                            [selected.id]: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <button
                    className="fw-button fw-button-light fw-full"
                    onClick={copyDraft}
                  >
                    <Copy size={16} />
                    Copy draft
                  </button>
                  {selected.source === "manual" && (
                    <button
                      className="fw-delete"
                      onClick={() => {
                        setData((current) => {
                          const notes = { ...current.notes };
                          const drafts = { ...current.drafts };
                          delete notes[selected.id];
                          delete drafts[selected.id];
                          return {
                            prospects: current.prospects.filter(
                              (p) => p.id !== selected.id,
                            ),
                            saved: current.saved.filter(
                              (id) => id !== selected.id,
                            ),
                            notes,
                            drafts,
                          };
                        });
                        setSelectedId(null);
                        setMessage("Prospect removed from this workspace.");
                      }}
                    >
                      <Trash2 size={15} />
                      Remove prospect
                    </button>
                  )}
                </>
              ) : (
                <div className="fw-detail-placeholder">
                  <Compass size={33} />
                  <span className="fw-eyebrow">A closer look</span>
                  <h2>See where you could help.</h2>
                  <p>
                    Choose a business to review the opportunity, capture your
                    thinking, and prepare a first draft.
                  </p>
                  <div>
                    <span>01</span> Review the context
                  </div>
                  <div>
                    <span>02</span> Add your observations
                  </div>
                  <div>
                    <span>03</span> Decide your next step
                  </div>
                </div>
              )}
            </aside>
          </div>
          <footer className="fw-workspace-footer">
            Your work stays in this browser. Export your shortlist to keep a
            copy.
            <Link href="/contact">
              Feedback <ArrowRight size={13} />
            </Link>
          </footer>
        </div>
      </main>
    </div>
  );
}
