import { picks } from "./picks";
export type Stop = { place: string; day: number; done?: boolean };
export type Plan = { start?: string; stops: Stop[] };
export type Route = { title: string; places: string[]; tip: string };
export const featured: Record<string, { name: string; title: string }> = {
  JPN: {
    name: "Japan",
    title: "Tokyo to Kyoto",
  },
  LKA: {
    name: "Sri Lanka",
    title: "The hill country",
  },
  FRA: {
    name: "France",
    title: "Paris & Versailles",
  },
  ITA: {
    name: "Italy",
    title: "Rome on foot",
  },
  IND: {
    name: "India",
    title: "The Golden Triangle",
  },
  USA: {
    name: "United States",
    title: "New York City",
  },
};
export const notes: Record<string, string> = {
  "Sensō-ji":
    "Tokyo · Start in Asakusa at Kaminarimon Gate. Walk Nakamise Street to the temple, then follow the Sumida River for skyline views.",
  "Lake Kawaguchi":
    "Mount Fuji · Plan a night in the Fuji Five Lakes area. Look toward the mountain from the north shore early in the day. Clouds can hide the summit.",
  "Fushimi Inari-taisha":
    "Kyoto · Follow the vermilion gates on the hillside. Leave a separate travel day from the Fuji area if your connections are tight.",
  "Shibuya Crossing":
    "Tokyo · Watch the crossing from above, then walk toward the shops of Harajuku.",
  "Meiji Shrine":
    "Tokyo · Approach through the wooded grounds from Harajuku and leave time for nearby Yoyogi Park.",
  "Kiyomizu-dera":
    "Kyoto · Visit the temple terrace and explore the lanes of Higashiyama.",
  Arashiyama:
    "Kyoto · Pair the bamboo grove with the gardens of Tenryū-ji and a riverside walk.",
  Sigiriya:
    "Cultural Triangle · Set aside a morning for the rock fortress and its water gardens. Stay nearby for the evening.",
  "Temple of the Tooth":
    "Kandy · Pair a visit to the lakeside temple with a walk around Kandy Lake. Allow time for the transfer from Sigiriya.",
  "Nine Arch Bridge, Demodara":
    "Ella · Spend a morning at a bridge viewpoint. Reserve a separate day for the journey from Kandy through the hills.",
  "Galle Fort":
    "Walk the ramparts, then explore the lighthouse and cafés along the old streets.",
  Unawatuna: "Keep a relaxed beach day close to Galle and explore the bay.",
  Mirissa:
    "Plan a quiet morning by the water and an evening overlooking the coast.",
};
export function routesFor(id: string): Route[] {
  const places = picks[id] ?? [];
  const routes: Route[] = [
    {
      places,
      title: featured[id]?.title ?? "First visit",
      tip: "One highlight per day. Check travel times and add transfer days before booking.",
    },
  ];
  if (id === "JPN")
    return [
      {
        title: "Tokyo to Kyoto",
        places: [
          "Sensō-ji",
          "Shibuya Crossing",
          "Lake Kawaguchi",
          "Transfer to Kyoto",
          "Fushimi Inari-taisha",
          "Kiyomizu-dera",
        ],
        tip: "Six days with a Mount Fuji stop and a day set aside for onward travel.",
      },
      {
        title: "Tokyo city break",
        places: ["Sensō-ji", "Meiji Shrine", "Shibuya Crossing"],
        tip: "Stay in Tokyo for temples, parks and nightlife.",
      },
      {
        title: "Kyoto slow days",
        places: ["Fushimi Inari-taisha", "Kiyomizu-dera", "Arashiyama"],
        tip: "Explore a different part of Kyoto each day.",
      },
    ];
  if (id === "LKA")
    return [
      {
        title: "The hill country",
        places: [
          "Sigiriya",
          "Temple of the Tooth",
          "Transfer to Ella",
          "Nine Arch Bridge, Demodara",
        ],
        tip: "Rock fortress, lakeside temples and the tea hills around Ella.",
      },
      {
        title: "South coast",
        places: ["Galle Fort", "Unawatuna", "Mirissa"],
        tip: "Start in the old fort and continue along the coast for two beach days.",
      },
    ];
  const alternatives: Record<string, Route> = {
    FRA: {
      title: "Paris on foot",
      places: ["Montmartre", "Île de la Cité", "Le Marais"],
      tip: "Choose one neighbourhood each day and explore its side streets, churches and cafés.",
    },
    ITA: {
      title: "Florence & Tuscany",
      places: ["Florence Cathedral", "Uffizi", "Piazza del Campo"],
      tip: "Spend two days in Florence, then take a day trip to Siena.",
    },
    USA: {
      title: "San Francisco",
      places: [
        "Golden Gate Bridge",
        "Fisherman's Wharf, San Francisco",
        "Golden Gate Park",
      ],
      tip: "Trade Manhattan for coastal views, the waterfront and a park day.",
    },
    IND: {
      title: "Kerala coast",
      places: ["Fort Kochi", "Alappuzha", "Varkala"],
      tip: "Follow the coast south from historic Kochi through the backwaters to the cliffs of Varkala.",
    },
  };
  if (alternatives[id]) routes.push(alternatives[id]);
  if (places.length)
    routes.push({
      title: "Weekend picks",
      places: places.slice(0, 2),
      tip: "A shorter starting point with the first two stops. Check distances before deciding.",
    });
  return routes;
}
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
  );
}
export function dayDate(start: string | undefined, day: number) {
  if (!start || !validDate(start)) return "";
  const date = new Date(start + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + day - 1);
  return date.toISOString().slice(0, 10);
}
export function schedule(places: string[]): Stop[] {
  return places.map((place, i) => ({ place, day: i + 1 }));
}
export function move(stops: Stop[], place: string, day: number) {
  return [
    ...stops.filter((s) => s.place !== place),
    {
      ...stops.find((s) => s.place === place),
      place,
      day: Math.max(1, Math.min(day, 365)),
    },
  ].sort((a, b) => a.day - b.day);
}
export function duration(stops: Stop[]) {
  return Math.max(0, ...stops.map((s) => s.day));
}
