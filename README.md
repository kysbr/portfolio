# Kyla Ronquillo's portfolio

A storybook map of work across data, automation, and design and strategy.

## Change the content

Everything lives in [`src/content.ts`](src/content.ts): the map, the list and the resume PDF all read from it.

- **Fill a gap:** replace an `[ADD: ...]` note with the real text. Set `showPlaceholders` to `false` to hide the rest.
- **Launch a project:** set its `status` to `'Live'` and add a `url`. The "Coming soon" sign goes away and a "Visit site" button appears.
- **Change the resume:** edit the `resume` bullets. The layout is in [`resume/template.tex`](resume/template.tex).

When a change reaches `main`, GitHub rebuilds the PDF with LaTeX and publishes it with the site. If the PDF fails to build or runs past two pages, the site keeps the last working one and the check turns red with the reason.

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

React, TypeScript and Vite. Literata and Figtree typefaces. Logos from [Simple Icons](https://simpleicons.org).

See the [image guide](docs/image-guide.md) for the pictures still needed.
