# Chat map: hold the down button and see the whole chat at once

Hold the round "scroll down" button in a chat and it stretches into a strip of liquid glass with the whole conversation
in miniature. Drag the lens and the chat flies along with your finger. Release, and you are at the message you were
looking for.

[![The request, the chat map with the lens on a yellow armchair, the photo found](Media/preview.jpg)](Media/demo.mp4)

▶︎ [Media/demo.mp4](Media/demo.mp4): the concept (1080×1080, 60 fps, 7.6 s, loops)
▶︎ [Media/interface.mp4](Media/interface.mp4): the same interaction as a plain screen recording, without the 3D phone

## Why

You often remember how a message looked, not what it said: a yellow chair, a green wall, a long voice message.
Text search does not help with that, and the calendar only helps if you remember the day. On the map you just see it.

* **Hold** the button, or start dragging it right away: the strip grows out of it.
* **Drag** the lens: it shows exactly what is on the screen, with the date next to it.
* **Release**: the nearest message lands in the middle of the screen and lights up. Photos, voice messages and files pull harder.
* **Tap** the button after a jump: you are back where you started.
* **Held it without moving?** The map stays open. Tap anywhere else to close it.

A plain tap on the button works the way it always did.

## Try it

Download [prototype.html](prototype.html) and open it in Chrome or Edge, on a computer or on Android. One file, works offline.
Scroll up a little, then hold the round button and drag up.

Build it yourself (Node 18+):

```sh
npm install
node build.mjs      # dist/chat-map.html
```

## Status

This is a **working standalone prototype** in TypeScript: every gesture and animation in the videos runs from this code.
It is not wired into a Telegram client yet, that would be the next step.

## How it could plug into Telegram iOS

The prototype follows the metrics and behaviour of the official sources (`4334a025cfdf`, 30 Nov 2026).

| Step | What is already there |
|---|---|
| Hold on the button | `ChatHistoryNavigationButtons`: the button only has a tap, `downButton.isGestureEnabled = false`, so a hold is free |
| Return after a jump | The chat already remembers where you jumped from and the button brings you back |
| Glass strip and lens | `GlassBackgroundComponent`, `LiquidLens` |
| Long chats | `messages.getSearchResultsPositions` gives sparse positions of photos and other media without loading the history. `SparseItemGrid` uses the same idea for fast scrolling in shared media |

**What still needs work for very long chats.** The prototype has about 135 messages and draws all of them. The method above covers
media, not plain text, so in a chat with thousands of messages the map would show photos in their places first and fill in
the text as it loads, or group the history by months.

## Repository

| Path | What |
|---|---|
| `src/main.ts` | The chat screen: gestures, landing on a message, the way back |
| `src/map.ts` | The map: button and strip as one piece of glass, the miniature, the lens, the date |
| `src/bubbles.ts` | Message list: bubble shape, photos, voice messages, files, dates |
| `src/liquid.ts` | Liquid shapes: distance field, merging, outline, refraction map |
| `src/glass.ts` | Glass layers: refraction, tint, rim, shadow, finger glow |
| `src/flex.ts` | How the lens stretches from acceleration |
| `src/motion.ts` | Exact springs, finger velocity, scrolling with inertia |
| `src/chat.ts` | The conversation in the prototype |

## Good to know

* No libraries. The map is painted once, then only moved and stretched. The render loop sleeps when nothing moves.
* Refraction needs Chromium. Safari and Firefox show the same glass with blur only.
* In `demo.mp4` the strip lifts off the screen, and in both videos fast scrolling has motion blur. These are presentation
  effects, the interface does not have them.
* The person and the project in the chat are made up. Photos are from Unsplash, authors are in [PHOTOS.md](PHOTOS.md).
* The bubble shape and the lens flex are ported from Telegram iOS, the icons and the chat pattern come from its resources,
  so the code is under [GPL-2.0](LICENSE).

Concept and design: [@waxe07](https://t.me/waxe07)
