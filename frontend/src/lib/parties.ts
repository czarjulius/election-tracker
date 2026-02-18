// Party configuration with colors and full names

export interface PartyConfig {
  code: string;
  name: string;
  color: string;
  textColor: string;
}

export const PARTIES: Record<string, PartyConfig> = {
  C: {
    code: "C",
    name: "Conservative",
    color: "#0087DC",
    textColor: "#ffffff",
  },
  L: {
    code: "L",
    name: "Labour",
    color: "#DC241f",
    textColor: "#ffffff",
  },
  LD: {
    code: "LD",
    name: "Liberal Democrats",
    color: "#FAA61A",
    textColor: "#000000",
  },
  G: {
    code: "G",
    name: "Green",
    color: "#6AB023",
    textColor: "#ffffff",
  },
  UKIP: {
    code: "UKIP",
    name: "UKIP",
    color: "#70147A",
    textColor: "#ffffff",
  },
  Ind: {
    code: "Ind",
    name: "Independent",
    color: "#888888",
    textColor: "#ffffff",
  },
};

export function getPartyConfig(code: string): PartyConfig {
  return (
    PARTIES[code] || {
      code,
      name: code,
      color: "#555555",
      textColor: "#ffffff",
    }
  );
}

export function getPartyColor(code: string): string {
  return getPartyConfig(code).color;
}

export function getPartyName(code: string): string {
  return getPartyConfig(code).name;
}
