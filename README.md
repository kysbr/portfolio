# Kyla Ronquillo's portfolio

A storybook map of work across data, automation, and design and strategy.

## Change the content

Everything lives in [`src/content.ts`](src/content.ts): the scenes, the project list and the resume PDF all read from it.

- **Fill a gap:** replace an `[ADD: ...]` note with the real text. Set `showPlaceholders` to `false` to hide the rest.
- **Launch a project:** set its `status` to `'Live'` and add a `url`. The "Coming soon" sign goes away and a "Visit site" button appears.
- **Change the resume:** edit the `resume` bullets. The layout is in [`resume/template.tex`](resume/template.tex).

When a change reaches `main`, GitHub rebuilds the PDF with LaTeX and publishes it with the site. If the PDF fails to build or runs past two pages, the site keeps the last working one and the check turns red with the reason.

## The 3D map

The whole site is one scroll across an island. The code is in [`src/island`](src/island).

- `scenes.ts` lists every scene in order, with its camera, light, weather and the side its text sits on.
- `land.ts` holds the island's shape, the trail and where each lily grows. `Scene.tsx` draws it.
- `Characters.tsx` holds the girl, the bunnies and the fish.
- `Paint.tsx` turns the 3D picture into brush strokes. Slower computers drop it automatically.
- The text for each scene is in [`Journey.tsx`](src/components/Journey.tsx). Phones get the same text with a flat map.
- Clicking the house opens the full project list.
- New projects get a lily automatically, based on their `area`.
- Small screens and weaker devices get the 2D map. Add `?map=2d` or `?map=3d` to the address to force one.

## Run it

Needs Node 22.18 or later.

```bash
npm install
npm run dev      # local site
npm test         # content and resume checks
npm run build    # production build in dist/
npm run resume   # write the .tex file to resume/build/
```

## Built with

React, TypeScript, Vite and Three.js (React Three Fiber and drei). Poppins and Fleur De Leah typefaces. Icons from [Phosphor](https://phosphoricons.com). Tool logos from [Iconify](https://iconify.design) sets.

See the [image guide](docs/image-guide.md) for the pictures still needed.
