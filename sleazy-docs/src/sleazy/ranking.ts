import {copyCount} from "./popularity";
import type {Item} from "./grid";
import type {Order} from "./order";
export function arrange(items: Item[], mode: Order, history: Record<string, number>, ai: string[] | null, counts: Record<string,number>|null) {
  const list = [...items];
  const total=(item:Item)=>counts ? counts[item.id!]||0 : copyCount(item.name);
  const popular = (a: Item, b: Item) => total(b)-total(a) || copyCount(b.name)-copyCount(a.name);
  const mine = (a: Item, b: Item) => (history[b.id!] ?? 0) - (history[a.id!] ?? 0);
  if (mode === "popular") return list.sort(popular);
  if (mode === "category") {
    // Groups you copy from most lead, then the groups copied most overall; uncategorized last.
    // Inside a group: your most copied, then popular.
    const groups = new Map<string, { mine: number; all: number }>();
    for (const item of list) {
      const g = groups.get(item.category ?? "") ?? { mine: 0, all: 0 };
      g.mine += history[item.id!] ?? 0;
      g.all += total(item);
      groups.set(item.category ?? "", g);
    }
    const rank = [...groups.entries()]
      .sort(([a, x], [b, y]) => Number(!a) - Number(!b) || y.mine - x.mine || y.all - x.all)
      .map(([name]) => name);
    const at = (item: Item) => rank.indexOf(item.category ?? "");
    return list.sort((a, b) => at(a) - at(b) || mine(a, b) || popular(a, b));
  }
  if (ai) {
    const rank = new Map(ai.map((name, i) => [name, i]));
    const at = (item: Item) => rank.get(item.id!) ?? Infinity;
    return list.sort((a, b) => mine(a, b) || at(a) - at(b) || popular(a, b));
  }
  return list.sort((a, b) => mine(a, b) || popular(a, b));
}

