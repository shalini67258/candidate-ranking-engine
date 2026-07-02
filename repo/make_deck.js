const pptxgen = require("pptxgenjs");
let pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Aligeti Shalini";
pres.title = "Recruiter-Grade Candidate Ranking Engine";

const NAVY = "1E2761";
const VIOLET = "5B4B8A";
const PINK = "E8567C";
const ICE = "CADCFC";
const WHITE = "FFFFFF";
const OFFWHITE = "F5F6FA";
const DARKTEXT = "22243B";

function titleSlide() {
  let s = pres.addSlide();
  s.background = { color: NAVY };
  s.addShape(pres.shapes.OVAL, { x: 9.6, y: -1.8, w: 5, h: 5, fill: { color: VIOLET, transparency: 60 } });
  s.addShape(pres.shapes.OVAL, { x: 11.3, y: 4.5, w: 3.2, h: 3.2, fill: { color: PINK, transparency: 65 } });
  s.addText("The Data & AI Challenge", { x: 0.7, y: 0.6, w: 8, h: 0.5, fontSize: 14, color: ICE, fontFace: "Calibri", charSpacing: 2 });
  s.addText("Recruiter-Grade Candidate Ranking Engine", { x: 0.7, y: 2.3, w: 10.5, h: 1.6, fontSize: 40, bold: true, color: WHITE, fontFace: "Cambria" });
  s.addText("Ranking candidates the way a great recruiter would — not by keywords, but by understanding who genuinely fits.", { x: 0.7, y: 3.9, w: 9.5, h: 0.9, fontSize: 16, color: ICE, fontFace: "Calibri", italic: true });
  s.addText("Aligeti Shalini", { x: 0.7, y: 5.0, w: 6, h: 0.4, fontSize: 14, bold: true, color: WHITE, fontFace: "Calibri" });
  s.addText("github.com/shalini67258", { x: 0.7, y: 5.35, w: 6, h: 0.35, fontSize: 12, color: ICE, fontFace: "Calibri" });
}

function problemSlide() {
  let s = pres.addSlide();
  s.background = { color: OFFWHITE };
  s.addText("The Problem", { x: 0.6, y: 0.5, w: 8, h: 0.6, fontSize: 30, bold: true, color: NAVY, fontFace: "Cambria" });
  const items = [
    ["Keyword filters miss real fit", "A candidate who describes the same skill differently, or shows it through projects instead of a buzzword list, gets filtered out before a human ever looks."],
    ["Resumes hide signal", "Career trajectory, communication quality, and how fast someone actually learns rarely show up as a searchable keyword."],
    ["Recruiters are drowning", "Hundreds of applicants per role, and no time to read every profile in depth."],
  ];
  let y = 1.5;
  items.forEach(([h, b]) => {
    s.addShape(pres.shapes.OVAL, { x: 0.6, y: y + 0.05, w: 0.35, h: 0.35, fill: { color: PINK } });
    s.addText(h, { x: 1.2, y: y, w: 10.6, h: 0.4, fontSize: 18, bold: true, color: DARKTEXT, fontFace: "Calibri" });
    s.addText(b, { x: 1.2, y: y + 0.42, w: 10.6, h: 0.6, fontSize: 13.5, color: "4A4C63", fontFace: "Calibri" });
    y += 1.35;
  });
}

function approachSlide() {
  let s = pres.addSlide();
  s.background = { color: WHITE };
  s.addText("Our Approach: Hybrid, Explainable Scoring", { x: 0.6, y: 0.5, w: 11, h: 0.6, fontSize: 28, bold: true, color: NAVY, fontFace: "Cambria" });
  s.addText("Five independent signals, blended into one ranked score — every sub-score stays visible, nothing is a black box.", { x: 0.6, y: 1.15, w: 11.5, h: 0.5, fontSize: 14, color: "4A4C63", italic: true, fontFace: "Calibri" });

  const cols = [
    ["35%", "Semantic Fit", "TF-IDF / cosine similarity between the full JD and the candidate's complete profile — catches related skills, not just exact keyword hits.", PINK],
    ["25%", "Requirement Coverage", "Explicit overlap against must-have and good-to-have skills extracted straight from the JD.", VIOLET],
    ["15%", "Experience Signal", "Years of experience, with diminishing returns past ~7 years so seniority alone can't dominate fit.", NAVY],
    ["15%", "Behavioral Signal", "Commit frequency, communication quality, learning velocity — how a recruiter reads between the lines.", PINK],
    ["10%", "Platform Activity", "GitHub repos/stars, hackathon participation, public engagement.", VIOLET],
  ];
  let x = 0.6;
  const w = 2.28;
  cols.forEach(([pct, h, b, color]) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x, y: 1.9, w: w, h: 3.5, fill: { color: OFFWHITE }, rectRadius: 0.08, shadow: { type: "outer", color: "000000", blur: 6, offset: 2, angle: 90, opacity: 0.12 } });
    s.addText(pct, { x: x + 0.15, y: 2.05, w: w - 0.3, h: 0.6, fontSize: 30, bold: true, color: color, fontFace: "Cambria" });
    s.addText(h, { x: x + 0.15, y: 2.65, w: w - 0.3, h: 0.55, fontSize: 14, bold: true, color: DARKTEXT, fontFace: "Calibri" });
    s.addText(b, { x: x + 0.15, y: 3.2, w: w - 0.3, h: 2.1, fontSize: 10.5, color: "4A4C63", fontFace: "Calibri" });
    x += w + 0.13;
  });
}

function pipelineSlide() {
  let s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("How It Works", { x: 0.6, y: 0.5, w: 8, h: 0.6, fontSize: 28, bold: true, color: WHITE, fontFace: "Cambria" });
  const steps = ["Parse JD", "Extract skills\n& requirements", "Score each\ncandidate on\n5 signals", "Blend into\nfinal weighted\nscore", "Rank +\nexport XLSX"];
  let x = 0.7;
  const w = 2.15;
  steps.forEach((step, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x, y: 2.3, w: w, h: 1.5, fill: { color: i % 2 === 0 ? PINK : VIOLET }, rectRadius: 0.1 });
    s.addText(step, { x: x, y: 2.3, w: w, h: 1.5, fontSize: 13, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Calibri" });
    if (i < steps.length - 1) {
      s.addText("\u2192", { x: x + w, y: 2.55, w: 0.35, h: 1, fontSize: 26, color: ICE, align: "center", valign: "middle" });
    }
    x += w + 0.35;
  });
  s.addText("Semantic layer runs fully offline (TF-IDF baseline) with a clean swap-in point for LLM/embedding rerankers (OpenAI, Groq, Gemini) in production.", { x: 0.7, y: 4.4, w: 11.5, h: 0.7, fontSize: 13, italic: true, color: ICE, fontFace: "Calibri" });
}

function outputSlide() {
  let s = pres.addSlide();
  s.background = { color: OFFWHITE };
  s.addText("Sample Output", { x: 0.6, y: 0.5, w: 8, h: 0.6, fontSize: 28, bold: true, color: NAVY, fontFace: "Cambria" });
  s.addText("Ranked against a Senior Full Stack (Java + AI Integration) role", { x: 0.6, y: 1.1, w: 10, h: 0.4, fontSize: 13, color: "4A4C63", italic: true, fontFace: "Calibri" });

  const headers = ["Rank", "Name", "Semantic", "Coverage", "Behavioral", "Final"];
  const rows = [
    ["1", "Sneha Iyer", "0.52", "0.60", "0.72", "0.41"],
    ["2", "Arjun Bhatt", "0.48", "0.50", "0.71", "0.38"],
    ["3", "Ananya Rao", "0.40", "0.40", "0.68", "0.31"],
  ];
  let colW = [0.9, 2.4, 1.6, 1.6, 1.7, 1.4];
  let y = 1.75;
  let x = 0.6;
  headers.forEach((h, i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: x, y: y, w: colW[i], h: 0.5, fill: { color: NAVY } });
    s.addText(h, { x: x, y: y, w: colW[i], h: 0.5, fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Calibri" });
    x += colW[i];
  });
  y += 0.5;
  rows.forEach((row, ri) => {
    x = 0.6;
    row.forEach((cell, i) => {
      s.addShape(pres.shapes.RECTANGLE, { x: x, y: y, w: colW[i], h: 0.55, fill: { color: ri % 2 === 0 ? WHITE : "E9EBF5" } });
      s.addText(cell, { x: x, y: y, w: colW[i], h: 0.55, fontSize: 12, color: DARKTEXT, align: "center", valign: "middle", fontFace: "Calibri" });
      x += colW[i];
    });
    y += 0.55;
  });
  s.addText("Full output includes matched_skills per candidate for full explainability — see ranked_candidates.xlsx", { x: 0.6, y: y + 0.35, w: 11, h: 0.5, fontSize: 12, italic: true, color: "4A4C63", fontFace: "Calibri" });
}

function closingSlide() {
  let s = pres.addSlide();
  s.background = { color: NAVY };
  s.addShape(pres.shapes.OVAL, { x: -1.5, y: 4, w: 4.5, h: 4.5, fill: { color: PINK, transparency: 70 } });
  s.addText("Built to be extended, not just demoed", { x: 0.7, y: 2.0, w: 10.5, h: 0.9, fontSize: 30, bold: true, color: WHITE, fontFace: "Cambria" });
  s.addText([
    { text: "Swap TF-IDF for embeddings/LLM rerank without touching the pipeline", options: { bullet: true, breakLine: true } },
    { text: "Weights are config, not code — tune per role in one dict", options: { bullet: true, breakLine: true } },
    { text: "Every score is explainable, ready for recruiter trust", options: { bullet: true } },
  ], { x: 0.7, y: 3.1, w: 10.5, h: 1.6, fontSize: 15, color: ICE, fontFace: "Calibri" });
  s.addText("Thank you", { x: 0.7, y: 4.9, w: 6, h: 0.5, fontSize: 16, bold: true, color: WHITE, fontFace: "Calibri" });
}

titleSlide();
problemSlide();
approachSlide();
pipelineSlide();
outputSlide();
closingSlide();

pres.writeFile({ fileName: "approach_deck.pptx" }).then(() => console.log("done"));
