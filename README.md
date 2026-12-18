# Teva's World

An interactive 3D studio that works as Mustafa's (TEVA//) portfolio. Every object in the room opens one part of the story:

| Object | Opens |
| --- | --- |
| TEVA in his chair | About |
| The computer | Projects |
| The framed pictures | Experience |
| The bookshelf | Skills |
| The top desk drawer | Achievements |
| The phone | Contact |
| The door | Socials |

Type `//teva` anywhere for the creator notes. Keys `1`–`7` jump to each object, `Esc` goes back to the room.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm test
```

## Editing what visitors read

Everything is in [src/content.ts](src/content.ts). Leave a field out and the room hides it in production;
in development it shows a "not written yet" note so you can see what is missing.
Projects without an `overview` (currently Taskaya) stay off the monitor in production.
Screenshots go in `public/images/projects/` and are listed per project.

## How it is built

React, TypeScript, React Three Fiber, drei, postprocessing, Tailwind CSS and Framer Motion.
Nothing is downloaded at runtime: furniture, textures and the character are all generated in code.

- `src/scene/RoomScene.tsx`: room shell, lights, and where every object stands
- `src/scene/props.tsx`: furniture and the interactive objects
- `src/scene/MainCharacter.tsx` + `Head.tsx`: TEVA, built from primitives and a sculpted, painted head
- `src/scene/CameraController.tsx` + `views.ts`: camera positions for each object
- `src/ui/`: loading screen, intro, dock, and the panels for each section

Devices without WebGL get a flat version of the room with the same panels. Phones and machines with
four or fewer CPU threads skip ambient occlusion and bloom, and the frame rate is watched and the
resolution lowered if it drops.

## Replacing the character

The character is one component, `StylizedTeva` in `MainCharacter.tsx`. To use a sculpted model,
export a GLB, put it in `public/models/`, and render `useGLTF('/models/teva.glb').scene` in its place
inside the same `InteractiveObject`, so clicking him still opens About.
