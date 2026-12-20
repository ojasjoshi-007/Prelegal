"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowUpRight, CalendarDays, ChevronDown, Download, FileText, Printer, ShieldCheck, Users,
} from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { buildCoverPage, initialDraft, type Draft, type Party } from "./nda-draft";

const markdownPlugins = [remarkGfm];
const coverHeadings = {
  h1: ({ children }: { children?: ReactNode }) => <h3>{children}</h3>,
  h2: ({ children }: { children?: ReactNode }) => <h4 className="cover-intro-heading">{children}</h4>,
  h3: ({ children }: { children?: ReactNode }) => <h4>{children}</h4>,
};

const partyFields = [
  { key: "company", label: "Company / legal name", placeholder: "e.g. Acme Inc." },
  { key: "name", label: "Signatory name", placeholder: "e.g. Alex Morgan" },
  { key: "title", label: "Signatory title", placeholder: "e.g. CEO" },
  { key: "notice", label: "Notice address", placeholder: "Email or postal address" },
] as const;

function PartyFields({ number, party, onChange }: {
  number: number;
  party: Party;
  onChange: (key: keyof Party, value: string) => void;
}) {
  return (
    <fieldset className="party-fields input-grid">
      <legend>Party {number}</legend>
      {partyFields.map(({ key, label, placeholder }) => (
        <label key={key}>
          {label}
          <input value={party[key]} placeholder={placeholder} onChange={(event) => onChange(key, event.target.value)} />
        </label>
      ))}
    </fieldset>
  );
}

export default function NdaBuilder({ coverTemplate, standardTerms }: {
  coverTemplate: string;
  standardTerms: string;
}) {
  const [draft, setDraft] = useState(initialDraft);
  const [showTerms, setShowTerms] = useState(false);
  const coverPage = buildCoverPage(coverTemplate, draft);

  function update<Key extends keyof Draft>(key: Key, value: Draft[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updateParty(party: "first" | "second", key: keyof Party, value: string) {
    setDraft((current) => ({ ...current, [party]: { ...current[party], [key]: value } }));
  }

  function downloadDraft() {
    const markdown = `${coverPage}\n\n---\n\n${standardTerms.trim()}\n`;
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mutual-nda.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand"><span className="brand-icon"><ShieldCheck size={20} /></span> Prelegal</div>
          <a className="source-link" href="https://github.com/CommonPaper/Mutual-NDA">
            Common Paper template <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main className="container">
        <section className="intro" aria-labelledby="page-title">
          <div className="eyebrow"><span /> DOCUMENT BUILDER</div>
          <h1 id="page-title">Mutual NDA Builder</h1>
          <p>Set the terms for sharing confidential information between two parties. Fill in the details and review your draft as you go.</p>
        </section>

        <div className="workspace">
          <div className="editor" aria-label="Agreement editor">
            <section className="panel" aria-labelledby="parties-heading">
              <div className="section-heading">
                <span className="section-icon"><Users size={19} /></span>
                <div><h2 id="parties-heading">The parties</h2><p>Identify both sides of the agreement.</p></div>
              </div>
              <PartyFields number={1} party={draft.first} onChange={(key, value) => updateParty("first", key, value)} />
              <PartyFields number={2} party={draft.second} onChange={(key, value) => updateParty("second", key, value)} />
            </section>

            <section className="panel" aria-labelledby="terms-heading">
              <div className="section-heading">
                <span className="section-icon"><CalendarDays size={19} /></span>
                <div><h2 id="terms-heading">Agreement terms</h2><p>Set the purpose, timing, and jurisdiction.</p></div>
              </div>
              <div className="input-grid">
                <label className="full-width">
                  Purpose
                  <textarea rows={3} value={draft.purpose} onChange={(event) => update("purpose", event.target.value)} />
                </label>
                <label>
                  Effective date
                  <input type="date" value={draft.effectiveDate} onChange={(event) => update("effectiveDate", event.target.value)} />
                </label>
                <label>
                  Governing law
                  <input value={draft.governingLaw} placeholder="e.g. Delaware" onChange={(event) => update("governingLaw", event.target.value)} />
                </label>
                <label className="full-width">
                  Jurisdiction
                  <input value={draft.jurisdiction} placeholder="e.g. New Castle County, Delaware" onChange={(event) => update("jurisdiction", event.target.value)} />
                </label>
                <label>
                  NDA term
                  <select value={draft.agreementTerm} onChange={(event) => update("agreementTerm", event.target.value === "fixed" ? "fixed" : "until-terminated")}>
                    <option value="fixed">Fixed duration</option>
                    <option value="until-terminated">Until terminated</option>
                  </select>
                </label>
                {draft.agreementTerm === "fixed" && (
                  <label>
                    NDA term (years)
                    <input type="number" min={1} step={1} value={draft.agreementYears} onChange={(event) => update("agreementYears", event.target.value)} />
                  </label>
                )}
                <label className="new-row">
                  Confidentiality term
                  <select value={draft.confidentialityTerm} onChange={(event) => update("confidentialityTerm", event.target.value === "fixed" ? "fixed" : "perpetual")}>
                    <option value="fixed">Fixed duration</option>
                    <option value="perpetual">In perpetuity</option>
                  </select>
                </label>
                {draft.confidentialityTerm === "fixed" && (
                  <label>
                    Confidentiality term (years)
                    <input type="number" min={1} step={1} value={draft.confidentialityYears} onChange={(event) => update("confidentialityYears", event.target.value)} />
                  </label>
                )}
                <label className="full-width">
                  Modifications <span className="optional">(optional)</span>
                  <textarea rows={3} value={draft.modifications} placeholder="Describe any changes to the standard terms." onChange={(event) => update("modifications", event.target.value)} />
                </label>
              </div>
            </section>
          </div>

          <section className="preview" aria-labelledby="preview-heading">
            <div className="preview-header">
              <h2 id="preview-heading"><FileText size={18} aria-hidden="true" /> Live preview</h2>
              <span className="draft-badge"><span /> DRAFT</span>
            </div>
            <div className="preview-body">
              <article className="paper" aria-label="Mutual non-disclosure agreement">
                <div className="paper-label">COMMON PAPER <span> / </span> COVER PAGE</div>
                <Markdown remarkPlugins={markdownPlugins} components={coverHeadings}>
                  {coverPage}
                </Markdown>
                <button
                  className="terms-toggle"
                  type="button"
                  aria-expanded={showTerms}
                  aria-controls="standard-terms"
                  onClick={() => setShowTerms((open) => !open)}
                >
                  {showTerms ? "Hide standard terms" : "Show standard terms"}
                  <ChevronDown size={17} aria-hidden="true" />
                </button>
                <div id="standard-terms" className={showTerms ? "standard-terms is-open" : "standard-terms"}>
                  <Markdown remarkPlugins={markdownPlugins} components={coverHeadings}>
                    {standardTerms}
                  </Markdown>
                </div>
              </article>
            </div>
            <div className="preview-actions">
              <button className="button secondary" type="button" onClick={() => window.print()}>
                <Printer size={17} aria-hidden="true" /> Print / PDF
              </button>
              <button className="button primary" type="button" onClick={downloadDraft}>
                <Download size={17} aria-hidden="true" /> Download Markdown
              </button>
            </div>
          </section>
        </div>

        <footer className="page-footer">
          <ShieldCheck size={16} aria-hidden="true" /> Draft details stay in this tab and are cleared when you reload.
        </footer>
      </main>
    </>
  );
}
