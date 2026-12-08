# Annexe — Noms des tests automatisés

Catalogue statique à rapprocher des assertions dans les fichiers. Le résultat d’exécution figure dans le scénario REG-00.

## airfoils.test.js

- [`airfoils.test.js:10`](../../airfoils.test.js#L10) — Airfoil presets produce closed, grouped ribs and a half-span plan
- [`airfoils.test.js:38`](../../airfoils.test.js#L38) — Airfoil slot clearance, straight spar axis and obstruction reporting
- [`airfoils.test.js:52`](../../airfoils.test.js#L52) — Tail and both fuselage options insert native geometry and scale with the wing
- [`airfoils.test.js:82`](../../airfoils.test.js#L82) — Every preset and NACA profile supports a tangent fuselage with two tail spars
- [`airfoils.test.js:115`](../../airfoils.test.js#L115) — Aileron hinge marks only affected stations and follows the twisted skin

## cam.test.js

- [`cam.test.js:11`](../../cam.test.js#L11) — CAM splits milling setup and tool, validates depth and emits portable peck moves
- [`cam.test.js:29`](../../cam.test.js#L29) — CAM pocket respects the tool radius against both the wall and an island
- [`cam.test.js:43`](../../cam.test.js#L43) — CAM laser posts use beam-off rapid motion and K40 Whisperer vector colors
- [`cam.test.js:63`](../../cam.test.js#L63) — CAM coordinate transform is shared by the preview and export and settings survive VCV serialization
- [`cam.test.js:76`](../../cam.test.js#L76) — Milling traces are selected by stable entity ID across layers with independent preview visibility
- [`cam.test.js:92`](../../cam.test.js#L92) — Machine configuration is isolated by environment and preview inverts the face transform

## constraints.test.js

- [`constraints.test.js:17`](../../constraints.test.js#L17) — horizontal and vertical orientations act on straight edges
- [`constraints.test.js:24`](../../constraints.test.js#L24) — parallel and equal constraints preserve the reference and resolve the second segment
- [`constraints.test.js:30`](../../constraints.test.js#L30) — tangency supports straight and circular elements, and equal supports radii
- [`constraints.test.js:40`](../../constraints.test.js#L40) — symmetry reflects two points about a segment and locking rejects movement
- [`constraints.test.js:47`](../../constraints.test.js#L47) — automatic coincidence binds a rectangle corner to a separate vertex and persists in VCV
- [`constraints.test.js:62`](../../constraints.test.js#L62) — preview resolution respects a time budget without mutating the drawing
- [`constraints.test.js:75`](../../constraints.test.js#L75) — smart placement chooses aligned length or the horizontal and vertical projections
- [`constraints.test.js:83`](../../constraints.test.js#L83) — driving dimensions keep the chosen measurement as the segment changes angle
- [`constraints.test.js:98`](../../constraints.test.js#L98) — circles accept radial dimensions and construction points persist outside DXF
- [`constraints.test.js:110`](../../constraints.test.js#L110) — drag orientation guard accepts translation and rejects a reflected or collapsed sized triangle
- [`constraints.test.js:121`](../../constraints.test.js#L121) — dependent dimensions can be detected and driven dimensions stay outside the solver
- [`constraints.test.js:138`](../../constraints.test.js#L138) — smart angle respects the placement sector and drives a pair of nonparallel segments
- [`constraints.test.js:156`](../../constraints.test.js#L156) — parallel segments and point-to-line distances drive the perpendicular gap
- [`constraints.test.js:172`](../../constraints.test.js#L172) — oblong defaults preserve equal sides and all four tangencies when translated or resized
- [`constraints.test.js:194`](../../constraints.test.js#L194) — an oblong can drive its straight length and width while keeping its built-in relations
- [`constraints.test.js:219`](../../constraints.test.js#L219) — collinearity aligns both the bearing and support line and round-trips in VCV
- [`constraints.test.js:232`](../../constraints.test.js#L232) — automatic collinearity keeps segment length and only snaps forward below three degrees
- [`constraints.test.js:240`](../../constraints.test.js#L240) — tangent closure creates a circular fillet with two endpoint tangencies and a driving radius
- [`constraints.test.js:260`](../../constraints.test.js#L260) — editing rectangle side lengths preserves its original bearing and both export sizes
- [`constraints.test.js:289`](../../constraints.test.js#L289) — smart dimensions preserve a segment bearing unless the requested projection requires rotation
- [`constraints.test.js:313`](../../constraints.test.js#L313) — editing the first length propagates through long chains of coincident dimensioned segments
- [`constraints.test.js:329`](../../constraints.test.js#L329) — a plate can resize while its holes retain margins and a shared diameter
- [`constraints.test.js:354`](../../constraints.test.js#L354) — an arc with pinned ends can change radius without losing its direction
- [`constraints.test.js:364`](../../constraints.test.js#L364) — a tangent contact beyond the supporting segment is brought onto the segment
- [`constraints.test.js:372`](../../constraints.test.js#L372) — a hinged link can change angle while preserving its length and shared pivot
- [`constraints.test.js:384`](../../constraints.test.js#L384) — origin coincidences are fixed, persist in the drawing, and do not change DXF geometry
- [`constraints.test.js:405`](../../constraints.test.js#L405) — placing a rectangle center or moving a segment midpoint onto an origin binds the derived point
- [`constraints.test.js:419`](../../constraints.test.js#L419) — the center of a circular arc can coincide with the absolute origin
- [`constraints.test.js:428`](../../constraints.test.js#L428) — a centered circle remains free to resize when its center coincides with another point
- [`constraints.test.js:437`](../../constraints.test.js#L437) — an arc and a segment stay tangent at their junction while the arc radius changes
- [`constraints.test.js:454`](../../constraints.test.js#L454) — a rectangle starts perpendicular and can be coted and moved as a group
- [`constraints.test.js:470`](../../constraints.test.js#L470) — a two-corner rectangle constrains the upper edge for each drawing direction
- [`constraints.test.js:483`](../../constraints.test.js#L483) — a regular hexagon changes size while preserving equal edges and its 120 degree corners
- [`constraints.test.js:498`](../../constraints.test.js#L498) — a derived center can drive a rectangle position without adding a construction entity
- [`constraints.test.js:514`](../../constraints.test.js#L514) — a composite contour keeps references to its arc center through reversal
- [`constraints.test.js:527`](../../constraints.test.js#L527) — midpoint accepts point and segment in either order, with the segment anchored
- [`constraints.test.js:536`](../../constraints.test.js#L536) — two segment midpoints are coincident and can be dimensioned as a derived point
- [`constraints.test.js:548`](../../constraints.test.js#L548) — point-to-trace coincidence projects onto each supported curve without moving the support
- [`constraints.test.js:571`](../../constraints.test.js#L571) — point coincidence uses the closest point on the supporting line or full circle
- [`constraints.test.js:590`](../../constraints.test.js#L590) — an arc endpoint follows the pointer while retaining the other endpoint and radius when possible
- [`constraints.test.js:600`](../../constraints.test.js#L600) — an arc with a locked center, a radius dimension and a linked endpoint follows its circle
- [`constraints.test.js:615`](../../constraints.test.js#L615) — a driving radius bounds an arc endpoint at the largest possible chord
- [`constraints.test.js:623`](../../constraints.test.js#L623) — a dimension formula is preserved alongside its solved value in the native project
- [`constraints.test.js:631`](../../constraints.test.js#L631) — a tangent polyline can chain a line and arcs, including two spans of one circle
- [`constraints.test.js:645`](../../constraints.test.js#L645) — a line leaving an arc snaps only within three degrees of its forward tangent
- [`constraints.test.js:663`](../../constraints.test.js#L663) — equal selection solves separate length and radius groups in one batch
- [`constraints.test.js:682`](../../constraints.test.js#L682) — a construction centerline stays attached to both arc centers as the slot moves and changes length
- [`constraints.test.js:696`](../../constraints.test.js#L696) — point-to-point dimensions measure and drive endpoints of straight and curved geometry
- [`constraints.test.js:719`](../../constraints.test.js#L719) — dimensions resolve arc and ellipse centers and follow derived midpoints
- [`constraints.test.js:734`](../../constraints.test.js#L734) — dimensions drive geometry from the POA or POT without treating origins as moving entities
- [`constraints.test.js:755`](../../constraints.test.js#L755) — movement records newly aligned axes, midpoint and perpendicular contacts without distant angles
- [`constraints.test.js:767`](../../constraints.test.js#L767) — radial constraints accept circular outlines or centers and leave segment ends free
- [`constraints.test.js:789`](../../constraints.test.js#L789) — Protected movement rejects an opposite tangency branch even when the equation is satisfied

## cursors.test.js

- [`cursors.test.js:6`](../../cursors.test.js#L6) — every cursor behavior has three valid shapes and every tool can keep its own color
- [`cursors.test.js:20`](../../cursors.test.js#L20) — scale cursor keeps its center and changes from hover to directional drag
- [`cursors.test.js:29`](../../cursors.test.js#L29) — precision mode uses the arrow tip as its hotspot and keeps classic preferences
- [`cursors.test.js:42`](../../cursors.test.js#L42) — snap indicators prefer the upper-right corner until the drawing occupies it

## dimension-table.test.js

- [`dimension-table.test.js:12`](../../dimension-table.test.js#L12) — Cote names are incremental, calculable and propagate over several references
- [`dimension-table.test.js:26`](../../dimension-table.test.js#L26) — Copied cote references stay internal and deleted dependencies preserve the last scalar
- [`dimension-table.test.js:34`](../../dimension-table.test.js#L34) — A driven cote can feed a parameter without being edited directly

## drone.test.js

- [`drone.test.js:11`](../../drone.test.js#L11) — All rotor and propeller combinations yield two valid plates with matching spacer holes
- [`drone.test.js:24`](../../drone.test.js#L24) — Motor screw count, optional component mounts and geometric conflicts

## editing.test.js

- [`editing.test.js:10`](../../editing.test.js#L10) — trimming across polyline vertices removes an alpha loop and leaves both tails
- [`editing.test.js:22`](../../editing.test.js#L22) — a continuous trim crosses the seam of a closed contour and stops at the next intersections
- [`editing.test.js:28`](../../editing.test.js#L28) — an alpha loop ending on its first stroke leaves just the open tail
- [`editing.test.js:43`](../../editing.test.js#L43) — dragging a straight edge translates it and reshapes adjacent edges
- [`editing.test.js:51`](../../editing.test.js#L51) — dragging a shared vertex keeps both opposite endpoints fixed
- [`editing.test.js:59`](../../editing.test.js#L59) — a crossing rectangle selects only the visible portions it touches in a joined contour
- [`editing.test.js:70`](../../editing.test.js#L70) — automatic closure pairs nearby endpoints on one layer and merges the result into a closed contour
- [`editing.test.js:89`](../../editing.test.js#L89) — contact closure reaches the intersection without shearing the original supports
- [`editing.test.js:102`](../../editing.test.js#L102) — automatic closure trims a Bezier on its original polynomial and bridges the gap in segment mode
- [`editing.test.js:118`](../../editing.test.js#L118) — a transformed contour portion moves exactly and keeps its shared endpoints connected
- [`editing.test.js:130`](../../editing.test.js#L130) — moving a chain linked by current orientation constraints preserves its junctions
- [`editing.test.js:140`](../../editing.test.js#L140) — the VCV reader still accepts valid former angle presets and rejects inconsistent ones
- [`editing.test.js:151`](../../editing.test.js#L151) — dragging a mixed polyline vertex preserves arc sweep and shared endpoint
- [`editing.test.js:162`](../../editing.test.js#L162) — a single straight endpoint drag changes length and orientation at once
- [`editing.test.js:170`](../../editing.test.js#L170) — a line drawn between both ends of an arc creates one closed contour
- [`editing.test.js:187`](../../editing.test.js#L187) — moving open ends together merges a Bézier with a line, without merging branches or other layers
- [`editing.test.js:205`](../../editing.test.js#L205) — a polyline corner follows a diagonal drag while other vertices stay in place
- [`editing.test.js:212`](../../editing.test.js#L212) — automatic joins and endpoint edits keep construction styles on the original strokes
- [`editing.test.js:225`](../../editing.test.js#L225) — removing a single edge opens a closed contour and preserves styles on the surviving edges
- [`editing.test.js:235`](../../editing.test.js#L235) — removing a middle edge separates an open mixed contour without approximating its arc
- [`editing.test.js:246`](../../editing.test.js#L246) — trimming a cubic removes the clicked interval and preserves both remaining curves exactly
- [`editing.test.js:256`](../../editing.test.js#L256) — trimming removes the clicked circular interval across the parameter seam
- [`editing.test.js:267`](../../editing.test.js#L267) — trimming uses intersections on both sides and leaves a cut contour open
- [`editing.test.js:281`](../../editing.test.js#L281) — sweeping scissors remove overlapping and disjoint intervals in one pass
- [`editing.test.js:292`](../../editing.test.js#L292) — trace offset preserves exact line, circle and arc geometry
- [`editing.test.js:303`](../../editing.test.js#L303) — closed contour offsets are winding-independent and reject a collapsed interior
- [`editing.test.js:312`](../../editing.test.js#L312) — a sketch fillet trims both sides and creates a tangent arc of the requested radius
- [`editing.test.js:328`](../../editing.test.js#L328) — an exact fillet can consume a contour side without producing a zero-length segment

## geometry.test.js

- [`geometry.test.js:9`](../../geometry.test.js#L9) — SVG exports native paths and physical size while omitting construction geometry
- [`geometry.test.js:33`](../../geometry.test.js#L33) — DXF model space has valid ownership handles and Windows-1252 layer names
- [`geometry.test.js:47`](../../geometry.test.js#L47) — DXF R12 and R14 identify their versions and export physical coordinates in millimeters
- [`geometry.test.js:61`](../../geometry.test.js#L61) — export scope can isolate selected segments or layers and include construction in either format
- [`geometry.test.js:85`](../../geometry.test.js#L85) — arc through three points keeps traversal direction
- [`geometry.test.js:93`](../../geometry.test.js#L93) — slot preserves overall length and joins lines to semicircles
- [`geometry.test.js:103`](../../geometry.test.js#L103) — uniform transformations preserve arc radius and scaled ellipse axes
- [`geometry.test.js:112`](../../geometry.test.js#L112) — native format round-trips and validates geometry and layer references
- [`geometry.test.js:120`](../../geometry.test.js#L120) — DXF 2000 round-trip preserves mixed paths, ellipse shape and cubic control points
- [`geometry.test.js:141`](../../geometry.test.js#L141) — R12 round-trip keeps circular segments and approximates non-circular curves
- [`geometry.test.js:153`](../../geometry.test.js#L153) — DXF rejects truncated files and counts unsupported entities
- [`geometry.test.js:160`](../../geometry.test.js#L160) — segment intersection excludes parallel edges and extensions
- [`geometry.test.js:166`](../../geometry.test.js#L166) — the Bézier pen interpolates waypoints with shared, distance-scaled tangents
- [`geometry.test.js:182`](../../geometry.test.js#L182) — closed Bézier pen curves preserve the seam and export in both DXF versions
- [`geometry.test.js:194`](../../geometry.test.js#L194) — An edited Bézier exports with its exact handles and can fall back to accurate polylines
- [`geometry.test.js:214`](../../geometry.test.js#L214) — DXF versions retain circles, directed arcs, elliptic arcs and mixed curved paths
- [`geometry.test.js:245`](../../geometry.test.js#L245) — Bézier handle settings scale locally and preserve symmetry through save and reverse
- [`geometry.test.js:264`](../../geometry.test.js#L264) — Bézier arm lengths and angles can be unlocked separately up to 500 percent
- [`geometry.test.js:279`](../../geometry.test.js#L279) — split Bézier arms survive save and follow reverse and mirror independently
- [`geometry.test.js:298`](../../geometry.test.js#L298) — nonuniform scale maps circular and elliptic arcs exactly, including through DXF 2000
- [`geometry.test.js:314`](../../geometry.test.js#L314) — reversing a full circle or ellipse changes traversal without changing the shape
- [`geometry.test.js:324`](../../geometry.test.js#L324) — center-first arcs use the start radius and follow a mouse sweep past 180 degrees
- [`geometry.test.js:338`](../../geometry.test.js#L338) — construction strokes persist per edge and follow their geometry when reversed
- [`geometry.test.js:351`](../../geometry.test.js#L351) — both DXF formats omit construction by default and keep the remaining contour open
- [`geometry.test.js:372`](../../geometry.test.js#L372) — center-first rectangles use the exact opposite corner and reject a zero side
- [`geometry.test.js:390`](../../geometry.test.js#L390) — DXF imports degree-five splines with interior knots and preserves their endpoints
- [`geometry.test.js:402`](../../geometry.test.js#L402) — DXF rational spline weights are used when sampling a circular quarter arc
- [`geometry.test.js:410`](../../geometry.test.js#L410) — editable Bézier junctions support independent lengths with linked or independent angles
- [`geometry.test.js:429`](../../geometry.test.js#L429) — VCV projects preserve embedded PNG layers and keep them out of vector exports
- [`geometry.test.js:446`](../../geometry.test.js#L446) — raster calibration and rotation preserve the selected anchor and image hit region

## i18n.test.js

- [`i18n.test.js:32`](../../i18n.test.js#L32) — interface follows the first supported browser language and falls back to French
- [`i18n.test.js:40`](../../i18n.test.js#L40) — manual language is applied live, persists, and can return to browser language
- [`i18n.test.js:54`](../../i18n.test.js#L54) — experimental catalogs load on demand and a later choice wins over a pending load
- [`i18n.test.js:73`](../../i18n.test.js#L73) — every tool guide card has a title and effect in both supported languages
- [`i18n.test.js:88`](../../i18n.test.js#L88) — all labeled HTML buttons have a translation entry in every interface language
- [`i18n.test.js:106`](../../i18n.test.js#L106) — Chinese covers the whole guide, layer field and live shortcut text
- [`i18n.test.js:120`](../../i18n.test.js#L120) — each additional language covers the interface and guide catalogs

## importing.test.js

- [`importing.test.js:7`](../../importing.test.js#L7) — import reports attribute grouped segments, duplicate removal, recognition and constraints to their stages
- [`importing.test.js:21`](../../importing.test.js#L21) — overlap detection clips partial segments by tolerance and never compares different layers
- [`importing.test.js:32`](../../importing.test.js#L32) — overlap detection handles partial arcs and reports duplicates in the source before optimization
- [`importing.test.js:47`](../../importing.test.js#L47) — DXF proposal closes contours by source layer before final layer consolidation
- [`importing.test.js:69`](../../importing.test.js#L69) — DXF tangent junctions retain driving radii and tangencies after unit and layer conversion
- [`importing.test.js:86`](../../importing.test.js#L86) — thousands of DXF segments are compacted into a line without crossing layers or branches
- [`importing.test.js:99`](../../importing.test.js#L99) — dense arcs, circles and straight runs are recognized within their vertex tolerances
- [`importing.test.js:115`](../../importing.test.js#L115) — SVG groups preserve layer names, physical units, native curves and rounded corners
- [`importing.test.js:137`](../../importing.test.js#L137) — SVG export keeps the POA for displaced paths in both positive and negative coordinates
- [`importing.test.js:157`](../../importing.test.js#L157) — imported axes, shared points and tangencies are inferred without modifying existing entities
- [`importing.test.js:169`](../../importing.test.js#L169) — an S curve can be reconstructed with cubic Béziers within the requested tolerance
- [`importing.test.js:185`](../../importing.test.js#L185) — a ring with widely spaced corners is kept polygonal when the arc would leave the source beyond tolerance
- [`importing.test.js:192`](../../importing.test.js#L192) — optimized adjacent Béziers use the same tangent on both sides of a smooth join
- [`importing.test.js:200`](../../importing.test.js#L200) — symmetric handles are optional and only used when both neighboring curves fit the tolerance
- [`importing.test.js:222`](../../importing.test.js#L222) — import optimization and overlap diagnostics emit progress without changing the result
- [`importing.test.js:233`](../../importing.test.js#L233) — overlap removal trims partial and repeated overlaps per layer and leaves crossings intact
- [`importing.test.js:247`](../../importing.test.js#L247) — overlap removal retains one of two identical curves and builds constraints after trimming

## numeric.test.js

- [`numeric.test.js:5`](../../numeric.test.js#L5) — numeric expressions handle precedence, parentheses, powers and decimal commas
- [`numeric.test.js:16`](../../numeric.test.js#L16) — numeric expressions reject invalid, unbounded and non-arithmetic input

## project-history.test.js

- [`project-history.test.js:5`](../../project-history.test.js#L5) — Native projects restore the latest twenty undo states in stack order
- [`project-history.test.js:16`](../../project-history.test.js#L16) — History preserves deleted rows and deduplicates unchanged image payloads

## raster-editing.test.js

- [`raster-editing.test.js:7`](../../raster-editing.test.js#L7) — retouch adjusts brightness and contrast without changing alpha or the original buffer
- [`raster-editing.test.js:20`](../../raster-editing.test.js#L20) — multiple original colors keep their alpha while the remaining pixels become transparent
- [`raster-editing.test.js:31`](../../raster-editing.test.js#L31) — raster signatures and VCV image sources distinguish JPEG/JFIF, GIF, WebP and AVIF
- [`raster-editing.test.js:51`](../../raster-editing.test.js#L51) — full-resolution processing matches the same color protection applied to a single buffer
- [`raster-editing.test.js:75`](../../raster-editing.test.js#L75) — scan cleanup removes isolated specks, bridges bounded gaps and clears the white background
- [`raster-editing.test.js:85`](../../raster-editing.test.js#L85) — raster geometry rectifies perspective, rotates and crops the resulting image
- [`raster-editing.test.js:97`](../../raster-editing.test.js#L97) — perspective correction preserves the reference orientation and composes explicit rotation

## text-geometry.test.js

- [`text-geometry.test.js:13`](../../text-geometry.test.js#L13) — text alignment, dimensions and spacings use drawing units
- [`text-geometry.test.js:22`](../../text-geometry.test.js#L22) — linked circles support radius, direction, side and upright glyphs
- [`text-geometry.test.js:34`](../../text-geometry.test.js#L34) — outline extraction keeps holes and diagonal islands separate
- [`text-geometry.test.js:39`](../../text-geometry.test.js#L39) — projects keep text editable while SVG and DXF can use generated closed contours
- [`text-geometry.test.js:56`](../../text-geometry.test.js#L56) — glyphs retain source caret indices across spaces, combined letters and new lines
- [`text-geometry.test.js:61`](../../text-geometry.test.js#L61) — inline carets follow whitespace, blank lines and tangent orientation on a path
- [`text-geometry.test.js:73`](../../text-geometry.test.js#L73) — double-click word bounds respect accents, apostrophes and new lines

## transmissions.test.js

- [`transmissions.test.js:9`](../../transmissions.test.js#L9) — each layout produces valid geometry and satisfied primitive references
- [`transmissions.test.js:23`](../../transmissions.test.js#L23) — series, planetary and GT2 layouts calculate their pitch dimensions and speed ratios
- [`transmissions.test.js:37`](../../transmissions.test.js#L37) — the open belt pitch perimeter drives center distance and each component gets its own group
- [`transmissions.test.js:46`](../../transmissions.test.js#L46) — belt length rounds to the nearest complete pitch and resolves exact ties downward

## velocifao.test.js

- [`velocifao.test.js:6`](../../velocifao.test.js#L6) — A VelociFAO project configures a table zero and flips the back around the stock
- [`velocifao.test.js:16`](../../velocifao.test.js#L16) — The tool library merges, sorts, validates corners and converts cutting speed
- [`velocifao.test.js:28`](../../velocifao.test.js#L28) — Drill uses material speed and Z surface from the stock with optional operation splitting

## workshop-builder.test.js

- [`workshop-builder.test.js:18`](../../workshop-builder.test.js#L18) — Generated workshops preserve driving dimensions and make variant dependencies explicit
- [`workshop-builder.test.js:31`](../../workshop-builder.test.js#L31) — Workshop packages contain their editable VCV and configuration
- [`workshop-builder.test.js:45`](../../workshop-builder.test.js#L45) — Workshop text-only layers keep editable text and honor each layer toggle
- [`workshop-builder.test.js:64`](../../workshop-builder.test.js#L64) — Workshop exposes direct aliases through their master and preserves calculated links
