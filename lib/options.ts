import type { FormOptions } from "@/components/planner";
import type { Place, Site, Trip } from "./content";

export const formOptions = (s: Site): FormOptions => ({ occasion: s.optOccasion, budget: s.optBudget, stay: s.optStay, from: s.optFrom, tweak: s.optTweak, heard: s.optHeard, newsAsk: s.newsAsk });
export const placeOptions = (places: Place[]) => places.map((d) => ({ id: d.id, name: d.name, img: d.img, within: d.within }));
export const names = (trips: Trip[], places: Place[]) => Object.fromEntries([...trips.map((t) => [t.id, t.title]), ...places.map((d) => [d.id, d.name])]) as Record<string, string>;
