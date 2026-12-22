export type Lang = "en" | "lv";

export type PageKind = "home" | "contacts" | "audit" | "cookies" | "not-found";

export interface RouteState {
  pathname: string;
  hash: string;
  lang: Lang;
  page: PageKind;
  isEnAlias: boolean;
}

export interface CookieConsentState {
  necessary: boolean;
  statistics: boolean;
  marketing: boolean;
  functional: boolean;
}

export interface ChallengeItem {
  titleLines: [string, string];
  description: string;
  image: string;
  alt: string;
  rotateDeg: number;
  hoverVariant: "orange" | "brown";
}

export interface HowItWorksStep {
  titleLines: string[];
  description: string;
  image: string;
  alt: string;
  rotateDeg: number;
}

export interface IndustryItem {
  titleLines: string[];
  description: string;
  icon: string;
}

export interface TestimonialItem {
  name: string;
  role: string;
  quote: string;
  photo: string;
  maskPath: string;
  maxStroke: number;
}
