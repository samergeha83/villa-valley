# Real world cities (v47)

Every level on the world map is a real city. The code lives in `index.html` in the section
`v47 real world cities` (search for `RC_CITIES`). These files are the source parts and notes.

How to add a city:
1. Add an entry at the end of `RC_CITIES` (positions in km from a centre point, x = east, z = south).
   - `d`: the real district where the 4x4 player plots go (keep big landmarks 1.6 km away from it).
   - `ov`: centre of the "City" fly-over view.
   - `sea` polygons, `rivers`, `beach`, `hills`, `roads`, `parks`, `lm` (landmarks), `blocks` (building style).
2. Add landmark builders to `RC_LM` if needed (built in landmark units, scaled by RC_LS).
   - Optional: `beaches` (several beach lines), `routes` (moving ferries: points in the sea and `n` boats), `span`, `treeCols`. A route can name its boat with `lm` (a builder in `RC_LM`).
   - `lbl`: where the name goes on the world map ('right', 'left', 'above', 'below' or `[dx, dy]` in pixels).
   - Optional: `canals` (lines of canals; each gets rows of gabled houses, arch bridges and houseboats). A landmark part with `userData.spin` turns by itself, such as windmill sails (`rcMill`).
   - Optional: `walls` and `wallCol` (town wall lines with towers, open where a road crosses). A `routes` entry can also fly: `airballoon` is a hot air balloon.
   - `turn:1` turns the whole city so north is nearest to the camera (Cape Town: Table Mountain stands behind the city and gets the sun). Coordinates stay x = east, z = south; landmark fronts then face z-. `rcRock` makes rocky or flat-topped mountains. A part with `userData.ride={a,b,t,v}` travels to and fro between two points (cable cars).
   - Still parts of each landmark are joined by `rcMerge` (one draw per material), so many small pieces are fine on phones. Parts with `userData.spin` or `ride` stay separate. Landmark helpers from Singapore: `rcSuper` (supertree), `rcShop` (shophouse), `rcPlane`, `rcElephant`.
   - Island cities (Venice): `land` (island outlines standing in the `sea`; one must hold the plots, 1.15 km west and 0.8 km the other ways at `k:80`), `k` (game metres per km, for small cities; the default is 44), `canalStyle:'venice'` (Venetian houses, white bridges and moored gondolas along `canals`), and `lm` on a river (its boat). `g.userData.lmr` in a landmark sets how much room it keeps free. Helpers: `rcGondola`, `rcPole`, `rcArch`.
   - Hong Kong: `land` islands work at the normal scale too, together with `turn:1`. Its builders have their front on z+, so each `lm` is turned by 3.142 to face the camera. The room for gifts is on the east side of the plots in a turned city (keep landmarks 2.4 km away there). Helper: `rcPanda`.
   - Mexico City: `turn:1`, so the two volcanoes stand behind the plots. Builders start with `mx` and have their front on z+ (each `lm` is turned by 3.142). Keep `tallNear` towers south of a landmark there, or they hide it. Helpers: `rcPyr` (stepped pyramid), `rcFolk` (person), `rcMariachi`, `rcNopal` (cactus), `rcPapel` (string of paper flags). Boat: `trajinera`.
3. Add a little plan picture branch in `rcPlan` (keyed by the city key).
4. Old lands (`RC_OLD`) map by level number: an old city in level k shows real city k once it exists.

Cities so far (level = position in RC_CITIES): 1 Paris, 2 Barcelona, 3 Beirut, 4 Dubai, 5 Cairo, 6 Rome, 7 London, 8 Istanbul, 9 New York, 10 Rio de Janeiro, 11 Tokyo, 12 Sydney, 13 Athens, 14 Amsterdam, 15 Marrakech, 16 Cape Town, 17 Singapore, 18 Venice, 19 Hong Kong, 20 Mexico City.
