# Teva's World

Mustafa's (TEVA//) portfolio as an early-2000s desktop: green hills and blue sky, a start button,
icons that open draggable windows, and a pixel-art TEVA who walks the hills. Everything is drawn in
code; the pixel face is his real headshot cut down to 20 pixels.

| Icon | Opens |
| --- | --- |
| About me | Who he is |
| Projects | A folder; each project opens as a document: problem, what he built, result |
| Experience | Timeline |
| Skills | An "installed programs" list |
| Achievements | What he is proud of |
| Contact | A new-message window that hands off to the visitor's email app |
| Socials | A favourites list |
| CV | The resume as a document, printable to PDF (no phone number on purpose) |

Type `//teva` anywhere for the terminal. Keys `1`–`8` open the icons, `Esc` closes the front window.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm test
```

## Editing what visitors read

Everything is in [src/content.ts](src/content.ts). Leave a field out and the site hides it in
production; in development it shows a "not written yet" note so you can see what is missing.
Projects without an `overview` (currently Taskaya) stay out of the folder in production.
Each project can carry 2–3 `facts` (short, true, numbers first) shown big at the top of its document.
Screenshots go in `public/images/projects/` and are listed per project by file name.

To change the pixel avatar, replace `public/images/teva-portrait.jpg` (a frontal headshot on a white
background) and adjust `profile.headCrop` if the head sits elsewhere in the frame.

## How it is built

React, TypeScript, Tailwind CSS and Framer Motion. No 3D, no images except the headshot.
The site font is TeX Gyre Adventor (a free clone of ITC Avant Garde Gothic, GUST Font License,
shipped unmodified in `public/fonts/`); headlines use Pixelify Sans.

- `src/desktop/Wallpaper.tsx`: sky, clouds and hills; the front hill's curve is shared with the character
- `src/desktop/PixelTeva.tsx`: the pixel character, drawn on a canvas every frame
- `src/desktop/wm.ts`: the window manager (pure functions, tested)
- `src/desktop/Window.tsx`, `Taskbar.tsx`, `Desktop.tsx`: chrome, start menu, icons
- `src/windows/`: what each window shows

The window chrome, icons and wallpaper are original drawings in the spirit of that era, not
Microsoft's artwork.
