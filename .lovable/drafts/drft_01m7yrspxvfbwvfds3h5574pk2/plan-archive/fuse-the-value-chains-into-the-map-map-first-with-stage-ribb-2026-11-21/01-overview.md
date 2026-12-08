# Fuse the value chains into the map (map-first with stage ribbon)

The "Node-to-node value chains" rows and the "Node-to-node chain map" become one section on Case Overview. The map stays the main view. A strip across the top of the map shows the four stage chips (Mine → Corridor → Refiner → Plant) for the pool you pick.

## What changes
- One section titled "Node-to-node value chains" replaces the two separate sections. Everything below it stays as it is: the "Optimized node-to-node chain" strip, the KPI cards and the "data as of" line.
- The pool buttons become DRC / Indonesia / Recycled, with DRC selected first. There is no "All" button, because the strip can only show one chain at a time.
- The strip on top of the map shows the chosen pool's header (pool · country · resource) and its four chips. Each chip keeps today's content (stage · key, label, signal count) and today's red/green/grey border rule.
- On the map, the chosen pool's routes stay bright and the other pools fade out, as the toggles do now.
- Clicking a chip opens the popup for the matching marker on the map. If that stage has no marker, nothing happens.
- Captions merge into one line under the map: "Signals are the input. The risk-ranked chain is the output." plus the current basemap note and node-only note.

## Not changing
No new data or JSON keys, no scores or rankings, no other tabs.
