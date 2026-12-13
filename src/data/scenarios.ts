import raw from './scenarios.json' with { type: 'json' };

export type Localized = { en: string; hi: string };
// Text that exists in the report's own language. `mixed` is required when lang is 'hi-en'.
export type ReportString = Localized & { mixed?: string };
export type Source = 'text' | 'voice' | 'screenshot';
export type ReportLang = 'en' | 'hi' | 'hi-en';
export type Urgency = 'critical' | 'high' | 'medium' | 'low';
export type Confidence = 'low' | 'medium' | 'high';
type Fact = { text: Localized; source: Source };
// quote: the exact phrase of input.content that a reported fact comes from.
type ReportedFact = Fact & { quote: ReportString };

export type Scenario = {
  id: string;
  // Set only for an answer from the live Gemini mode.
  live?: boolean;
  title: Localized;
  lang: ReportLang;
  excerpt: ReportString;
  input: { type: Source; content: ReportString };
  analysis: {
    incidentType: Localized;
    urgency: Urgency;
    confidence: Confidence;
    summary: Localized;
    noMedia: boolean;
    observed: Fact[];
    reported: ReportedFact[];
    unverifiedClaims: Localized[];
    risks: Localized[];
    peopleAtRisk: Localized[];
    locationClues: Localized[];
    missingInfo: Localized[];
    firstAid: boolean;
    actions: { next5Minutes: Localized[]; nextHour: Localized[]; doNot: Localized[] };
    resourceCategories: string[];
  };
};

// Prepared samples, all shown as "Sample output". No real places, people, numbers or organisations.
export const scenarios = raw as Scenario[];

export const originalKey = (lang: ReportLang) => (lang === 'hi-en' ? 'mixed' : lang);
// The report excerpt or content exactly as received, so it always matches its language tag.
export const asReceived = (text: ReportString, lang: ReportLang) => text[originalKey(lang)]!;
export const htmlLang = (lang: ReportLang) => (lang === 'hi-en' ? 'hi-Latn' : lang);
