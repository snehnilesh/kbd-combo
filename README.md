# KBD Combo Studio

A small Next.js + proper shadcn/ui-style KBD app for creating keyboard shortcut graphics and exporting them as PNGs for videos.

## Install

Use `npm ci`, not `npm install`:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Why `npm ci`?

The dependencies are pinned in `package.json` and `package-lock.json`. `npm ci` installs exactly from the lockfile and avoids npm re-resolving `latest` packages, which can make installs look like they are hanging.

## Stuck install cleanup

```bash
rm -rf node_modules
npm cache verify
npm ci --no-audit --no-fund --progress=false
```

## shadcn KBD usage

The preview uses the proper KBD component structure:

```tsx
import { Kbd, KbdGroup } from "@/components/ui/kbd"

export function Example() {
  return (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>Shift</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  )
}
```

Files to look at:

- `components/ui/kbd.tsx` - Kbd and KbdGroup
- `app/page.tsx` - editor, preview, and PNG export
- `components.json` - shadcn config
