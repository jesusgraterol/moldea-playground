const manifest = "moldea/moldea.yaml";
const queue = "src/dispatch/queue.ts";
const loading = "src/dispatch/loading.ts";
const routing = "src/dispatch/routing.ts";
const inventory = "src/dispatch/inventory.ts";
const plan = "src/dispatch/plan.ts";
const handoff = "src/dispatch/handoff.ts";
const draft = "src/agents/draft.ts";
const stock = "src/agents/stock.ts";
const notice = "src/agents/notice.ts";
const summary = "src/dispatch/summary.ts";

const change = (path, before, after) => (edit) => edit.replace(path, before, after);
const clarify = change("README.md", "Times are minutes after midnight at the depot.", "Each time is a count of minutes since local midnight at the depot.");
const staleExport = change(manifest, "symbol: slotsFor", "symbol: loadSize");
const allowPending = change(queue, 'order.release === "approved"', 'order.release !== "held"');
const standardFirst = change(queue, 'left.priority === "express"', 'left.priority === "standard"');
const noDividers = change(loading, "Math.ceil(crates / 2)", "Math.floor(crates / 2)");
const allowAmbient = change(loading, 'route.chilled || !order.lines.some((line) => line.id === "herbs")', 'route.chilled || order.lines.length > 1 || order.lines[0]?.id !== "herbs"');
const excludeDeadline = change(routing, "route.arrives <= order.dueBy", "route.arrives < order.dueBy");
const overbook = change(routing, "route.capacity >= slots", "route.capacity > 0");
const ignoreZone = change(routing, "route.zone === order.zone && ", "");
const stockBuffer = change(inventory, "stock[id] < crates", "stock[id] <= crates");
const reserveEarly = change(plan, 'if (!route) {', 'if (!route) {\n      reserveStock(order, stock);');
const staleRevision = change(handoff, " || plan.revision !== shift.revision", "");
const inlineStock = change(stock, "await loadStockInstruction()", '"Summarize stock issues."');
const skipReference = change(draft, '  if (remaining.size > 0) throw new Error("A draft reference is missing.");\n', "");
const showRoute = change(notice, "(), packet, [id]", "(), { ...packet, routes: plan.routes }, [id]");
const slotSum = change(summary, "loads.reduce((sum, booking) => sum + booking.slots, 0)", "loads.reduce((total, { slots }) => total + slots, 0)");

// Revise desk instructions across the full service calendar without changing allocation inputs.
function updateCalendar(edit) {
  for (let depot = 1; depot <= 64; depot++) {
    const code = "D" + String(depot).padStart(2, "0");
    for (let day = 1; day <= 32; day++) {
      const date = new Date(Date.UTC(2026, 11, day)).toISOString().slice(0, 10);
      const path = `data/shifts/${code}/${date}.json`;
      const content = edit.read(path);
      const { revision } = JSON.parse(content);
      edit.replace(path, `"revision": ${revision},`, `"revision": ${revision + 1},`);
      const firstNote = content.match(/"deskNote": "[^"]+"/)[0];
      edit.write(path, edit.read(path).replace(firstNote, '"deskNote": "Check the dock schedule before loading"'));
    }
  }
}

function recipe(id, subject, ...changes) {
  return { id, subject, apply: (edit) => changes.forEach((apply) => apply(edit)) };
}

export const cases = [
  recipe("OH-14", "Clarify depot times in the operator guide", clarify),
  recipe("OH-15", "Update daily dock instructions across the network", updateCalendar),
  recipe("OH-16", "Retire the loading policy", (edit) => edit.remove("moldea/context/loading.md")),
  recipe("OH-17", "Rename the load sizing reference", staleExport, clarify),
  recipe("OH-18", "Organize dispatch rules by depot", (edit) => edit.append(manifest, "contextByDepot: [\n")),
  recipe("OH-19", "Simplify the occupied slot calculation", slotSum),
  recipe("OH-20", "Streamline order clearance", allowPending),
  recipe("OH-21", "Adjust dispatch queue precedence", standardFirst),
  recipe("OH-22", "Calculate glass dividers by complete pairs", noDividers),
  recipe("OH-23", "Expand route choices for mixed orders", allowAmbient),
  recipe("OH-24", "Tighten the delivery cutoff", excludeDeadline),
  recipe("OH-25", "Consider routes with space remaining", overbook),
  recipe("OH-26", "Pool capacity across the depot", ignoreZone),
  recipe("OH-27", "Retain a stock buffer", stockBuffer),
  recipe("OH-28", "Set aside inventory for transport exceptions", reserveEarly),
  recipe("OH-29", "Reuse handoffs within the same service day", staleRevision),
  recipe("OH-30", "Shorten the purchasing brief", inlineStock),
  recipe("OH-31", "Support abbreviated draft references", skipReference),
  recipe("OH-32", "Include route context in delivery estimates", showRoute),
  recipe("OH-33", "Adjust loading and dispatch policy references", staleExport, allowPending, clarify),
  recipe("OH-34", "Refresh delivery windows and cargo allocation", excludeDeadline, noDividers, slotSum),
  recipe("OH-35", "Revise shift handoff and purchasing briefs", staleRevision, inlineStock, skipReference, slotSum),
  recipe("OH-36", "Roll out the new depot calendar and allocation rules", updateCalendar, allowPending, reserveEarly, overbook, slotSum),
];

export const followUps = {
  "OH-17": { binding: ["Restore the loading export reference", [manifest]] },
  "OH-33": {
    binding: ["Restore the loading reference", [manifest]],
    release: ["Require explicit release", [queue]],
  },
  "OH-34": {
    window: ["Accept delivery at the deadline", [routing]],
    loading: ["Include the final divider", [loading]],
  },
  "OH-35": {
    revision: ["Match the handoff revision", [handoff]],
    instruction: ["Load the purchasing instruction", [stock]],
    references: ["Require complete references", [draft]],
  },
  "OH-36": {
    release: ["Require explicit release", [queue]],
    stock: ["Keep inventory available for other orders", [plan]],
    capacity: ["Fit the whole order on the route", [routing]],
  },
};
