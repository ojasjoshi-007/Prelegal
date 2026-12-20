export type Party = {
  company: string;
  name: string;
  title: string;
  notice: string;
};

export type Draft = {
  first: Party;
  second: Party;
  purpose: string;
  effectiveDate: string;
  agreementTerm: "fixed" | "until-terminated";
  agreementYears: string;
  confidentialityTerm: "fixed" | "perpetual";
  confidentialityYears: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
};

export const initialDraft: Draft = {
  first: { company: "", name: "", title: "", notice: "" },
  second: { company: "", name: "", title: "", notice: "" },
  purpose: "Evaluating whether to enter into a business relationship with the other party.",
  effectiveDate: "",
  agreementTerm: "fixed",
  agreementYears: "1",
  confidentialityTerm: "fixed",
  confidentialityYears: "1",
  governingLaw: "",
  jurisdiction: "",
  modifications: "",
};

export const standardTermsSource = "https://github.com/CommonPaper/Mutual-NDA/blob/0669ba422880cb20e6ff370a771c00137ffb08e0/Mutual-NDA.md";

function plainText(value: string, placeholder = "") {
  return (value.trim() || placeholder)
    .replace(/\s+/g, " ")
    .replace(/[\\`*_{}\[\]()#+\-.!|<>~&:=]/g, "\\$&");
}

function duration(years: string) {
  const count = Number(years);
  if (!Number.isSafeInteger(count) || count < 1) return "[Number of years]";
  return `${count} ${count === 1 ? "year" : "years"}`;
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function buildCoverPage(template: string, draft: Draft) {
  const date = draft.effectiveDate ? new Date(`${draft.effectiveDate}T00:00:00Z`) : null;
  const partyRow = (label: string, field: keyof Party) =>
    `| ${label} | ${plainText(draft.first[field])} | ${plainText(draft.second[field])} |`;

  const replacements = new Map([
    ["[Evaluating whether to enter into a business relationship with the other party.]",
      plainText(draft.purpose, "[Enter a purpose]")],
    ["[Today’s date]", date && Number.isFinite(date.getTime()) ? dateFormat.format(date) : "[Select an effective date]"],
    ["- [x]     Expires [1 year(s)] from Effective Date.", draft.agreementTerm === "fixed"
      ? `Expires ${duration(draft.agreementYears)} from Effective Date.`
      : "Continues until terminated in accordance with the terms of the MNDA."],
    ["- [ ]     Continues until terminated in accordance with the terms of the MNDA.", ""],
    ["- [x]     [1 year(s)] from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.",
      draft.confidentialityTerm === "fixed"
        ? `${duration(draft.confidentialityYears)} from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.`
        : "In perpetuity."],
    ["- [ ]     In perpetuity.", ""],
    ["Governing Law: [Fill in state]", `**Governing Law:** ${plainText(draft.governingLaw, "[Enter a state]")}`],
    ["Jurisdiction: [Fill in city or county and state, i.e. “courts located in New Castle, DE”]",
      `**Jurisdiction:** ${plainText(draft.jurisdiction, "[Enter a city or county and state]")}`],
    ["List any modifications to the MNDA",
      draft.modifications.trim()
        ? draft.modifications.trim().split(/\r?\n/).map((line) => plainText(line)).join("\n")
        : "None."],
    ["| Print Name | | |", partyRow("Print Name", "name")],
    ["| Title | | |", partyRow("Title", "title")],
    ["| Company | | |", partyRow("Company", "company")],
    ["| Notice Address <label>Use either email or postal address</label> | | |", partyRow("Notice Address", "notice")],
  ]);

  return template
    .split(/\r?\n/)
    .filter((line) => !line.startsWith("<label>"))
    .map((line) => replacements.get(line) ?? line
      .replace("Standard Terms Version 1.0", "Standard Terms Version 1.1")
      .replace(
        "identical to those posted at [commonpaper.com/standards/mutual-nda/1.0](https://commonpaper.com/standards/mutual-nda/1.0)",
        `included with this Cover Page and available from [Common Paper’s GitHub repository](${standardTermsSource})`,
      )
      .replace(
        "Common Paper Mutual Non-Disclosure Agreement (Version 1.0) free to use under",
        "Adapted from the Common Paper Mutual Non-Disclosure Agreement Cover Page (Version 1.0) for use with the Version 1.1 Standard Terms. Free to use under",
      ))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
