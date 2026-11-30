# Skills graph and professional skill tags

## User-facing changes
- Replace the technical skill proficiency bars with a force-directed graph containing the ten requested skill nodes and the three existing project nodes.
- Highlight a hovered node and its directly connected projects/skills while dimming unrelated nodes and edges.
- Render professional skills as compact tags, retaining their current ratings as text.
- Use only project/tool relationships explicitly supported by the project details; leave unconfirmed skill links unattached until clarified.

## Technical details
- Add `react-force-graph-2d` for the force layout, canvas rendering, and node interaction instead of implementing custom physics.
- Keep graph data and graph rendering inside the existing Skills section; size the canvas responsively and use theme-derived colors.
- Verify hover highlighting, graph rendering, mobile layout, and project build/typecheck.
