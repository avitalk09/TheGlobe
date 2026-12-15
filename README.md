# TheGlobe

A country-guessing game on a spinnable globe. One player picks a hidden country and shares a link or a code. The other player guesses countries, and each guess is coloured by its border distance to the hidden one: pale yellow is far, deep red is touching, and green is the answer.

Play it: https://avitalk09.github.io/TheGlobe/

## Features
- Create a custom puzzle and share it as a link or a short code
- Closest-border distance; guesses sortable by order or by closeness
- Settings: distance on every guess, show all borders (or only coastlines), km or miles
- Practice mode with a random country, give up, copy result
- Only independent countries are guessable (UN members plus Vatican and Palestine)
- English and French: switch with the button at the top; search understands both languages

## Run locally
The page loads `countries.json` with `fetch`, so serve the folder instead of opening the file directly:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Share links point to the live version (`SHARE_BASE` in `index.html`). Set it to `''` to use the current page's address.

## Map data
`countries.json` is built from [world-atlas](https://github.com/topojson/world-atlas) `countries-50m.json` (Natural Earth):

```sh
npm i topojson-client@3.1.0
curl -sLo c50.json https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json
node scripts/build.js ./c50.json > step1.json      # rename and sort
node scripts/build2.js step1.json > countries.json # merge areas, mark UN countries
```
