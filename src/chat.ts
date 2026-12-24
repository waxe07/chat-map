/**
 * The conversation for the prototype. The person and the project are made up.
 * A line: who (L - Leo, w - waxe), time, then the text. @name - photo, ~seconds - voice message, &name | size - file.
 */
export const FRIEND = 'Leo Hartmann';
export const HISTORY: [day: string, lines: string][] = [
  ['October 12', `
L 10:04 Hi, it's Leo, we met on Friday
L 10:04 I got the keys to the café today
w 10:11 Congratulations! How does it look?
L 10:12 @room
L 10:12 Honestly, a bit scary
w 10:15 I like it. Good light, high ceiling
w 10:15 When do you want to open?
L 10:17 January 15
w 10:18 Three months. Tight, but realistic
L 10:19 Then let's start`],
  ['October 14', `
L 09:30 &Measurements.pdf | 1.8 MB
L 09:31 From the landlord
w 09:45 Thanks. I'll come by tomorrow and check them myself`],
  ['October 15', `
w 18:20 The back wall is 12 cm shorter than in the document
L 18:24 Is that a problem?
w 18:25 Not now. It would have been in December
L 18:25 Good thing you checked`],
  ['October 19', `
w 16:02 @plan
w 16:02 First layout. Counter on the left, 26 seats
L 16:20 Could we fit 30?
w 16:24 We could, but four people would sit at the toilet door
L 16:25 26 is perfect`],
  ['October 22', `
L 12:40 @ref
L 12:40 Saw this place on a trip. That's the feeling I want
w 12:52 Wood, plants, warm light. Got it
w 12:53 We'll need less on the walls, our room is half the size
L 12:54 ~12
w 12:58 Agreed, the plants stay`],
  ['October 27', `
w 15:10 @swatch
w 15:10 Colours. Warm white for the walls, sage for the doors
L 15:31 What's the yellow for?
w 15:32 One accent. Something people will remember
L 15:33 Like a wall?
w 15:34 Smaller. Maybe a chair
L 15:35 I like that`],
  ['October 30', `
w 11:05 @tiles
w 11:05 For the wall behind the counter
L 11:09 Wow, yes
L 11:09 How much?
w 11:14 &Tiles quote.pdf | 210 KB
w 11:14 Handmade, so delivery takes four weeks
L 11:20 Then order today
w 11:21 Done`],
  ['November 3', `
L 09:12 The builders have started
L 09:12 ~21
w 09:25 The sockets have to go in before the plaster, not after
w 09:25 Calling them now
L 09:26 Thank you
w 10:02 Sorted, they'll do it tomorrow`],
  ['November 6', `
w 14:40 @lamps
w 14:40 Lamps for the tables by the window
L 14:52 All four are different?
w 14:53 Same series, different shapes
L 14:54 My wife said yes before I could
w 14:54 Then it's decided`],
  ['November 9', `
w 17:15 Now two armchairs for the corner
w 17:16 @chair_blue
w 17:16 Option one
L 17:30 Beautiful, but it gets lost in there
w 17:31 Fair`],
  ['November 10', `
w 12:05 @chair_red
w 12:05 Option two
L 12:11 Looks like a waiting room
w 12:12 True
w 12:13 There's a furniture showroom near you, could you stop by?
L 12:14 On Thursday`],
  ['November 12', `
L 16:48 I'm at the showroom
L 16:49 @chair_yellow
L 16:49 Look what they have
w 16:51 That's the one
w 16:51 Is it comfortable?
L 16:53 I've been sitting in it for ten minutes
w 16:53 Good. We'll order two when the walls are finished
L 16:54 Deal`],
  ['November 17', `
L 13:20 @shelves
L 13:20 From the carpenter, the shelves for the bar
w 13:26 Ask him to sand the edges a bit more
w 13:26 And no varnish, only oil
L 13:27 Passing it on`],
  ['November 20', `
L 10:02 The tiles are here, a week early
w 10:05 Count the boxes, there should be 14
L 10:19 14
w 10:20 Great. We start on Monday`],
  ['November 23', `
w 18:30 ~19
L 18:41 So the tiles go up to the shelf, not to the ceiling?
w 18:42 Yes, exactly
L 18:42 OK, telling them`],
  ['November 27', `
L 15:55 &Menu draft.docx | 48 KB
L 15:55 Could you check how it reads?
w 16:20 Too many coffees. I'd keep eight
L 16:22 Painful, but yes`],
  ['December 2', `
L 11:31 @walls
L 11:31 Walls and floor are finished
w 11:35 Now it looks like a café
L 11:36 With one chair
w 11:36 Time to order the armchairs
L 12:50 Ordered, delivery on December 24`],
  ['December 7', `
L 09:48 @espresso
L 09:48 The most important thing has arrived
w 09:52 It's gorgeous
w 09:52 Leave 10 cm behind it for the pipes
L 09:55 We have 8
w 09:55 Then move it forward, the counter is deep enough
L 10:10 Moved`],
  ['December 10', `
w 17:02 &Electrics v3.pdf | 1.1 MB
w 17:02 Two more sockets by the window, for laptops
L 17:10 Do we want laptops?
w 17:11 Before noon, yes
L 17:11 Fair`],
  ['December 15', `
L 14:16 @plants
L 14:16 Which ones do we take?
w 14:20 All the big ones and five small
w 14:20 The big ones go by the entrance, they need light
L 14:21 The shop owner says thank you`],
  ['December 18', `
L 19:33 @neon
L 19:33 Testing the sign
w 19:36 Works well from the street
w 19:36 I'd hang it a bit lower, at eye level
L 19:40 Done. Much better`],
  ['December 22', `
w 10:10 Was there this morning. Left: lamps, curtains, armchairs
L 10:14 Lamps tomorrow, curtains on Monday
L 10:14 Armchairs on the 24th
w 10:15 Then we open on time
L 10:16 I didn't believe it in October
w 10:16 I remember`],
  ['December 23', `
L 18:05 The lamps are up
w 18:07 And?
L 18:07 People already stop at the window
w 18:08 Best test there is`],
  ['Today', `
L 12:36 The showroom is loading our armchairs
L 12:36 They have them in three colours and can't find the order
w 12:38 Ours are yellow
L 12:38 They want a photo to be sure
L 12:39 I sent it to you in November. My hands are full here, could you find it?
w 12:40 Sure, one second`],
];

export type Message = { mine: boolean; time: string; minute: number; day: number; text?: string; photo?: string; voice?: number; file?: { name: string; size: string } };
export const MESSAGES: Message[] = HISTORY.flatMap(([, lines], day) => lines.trim().split('\n').map((line) => {
  const [, who, time, rest] = /^(\S) (\d\d:\d\d) (.+)$/.exec(line)!, [h, m] = time.split(':').map(Number);
  const base = { mine: who === 'w', time, minute: h * 60 + m, day };
  if (rest[0] === '@') return { ...base, photo: rest.slice(1) };
  if (rest[0] === '~') return { ...base, voice: Number(rest.slice(1)) };
  if (rest[0] === '&') { const [name, size] = rest.slice(1).split(' | '); return { ...base, file: { name, size } }; }
  return { ...base, text: rest };
}));
