import { shiftLogs } from './shift-logs.mjs';

const stories = {
  route: [
    ['The Bell That Rang Twice', 'The greenhouse bell rang twice, then lost its voice. A replacement signal has to reach the seedlings first.', 'The direct-looking route is tempting. Someone drew a very convincing straight line on the map.', 'The second ring was its backup system saying thank you. Apparently, so are the seedlings.'],
    ['Light for the Glass Eels', 'The aquarium has one pulse of light left. The glass eels follow the first pulse they see back to shelter.', 'I vote for the scenic route. I am willing to accept that the eels may disagree.', 'The eels are in shelter. One just made the shape of a question mark.'],
    ['The Misplaced Moonrise', 'A projector on the far rim missed its cue. We can still send a correction before the audience looks up.', 'The shortest name should be the fastest line. That rule has never worked, yet here I am.', 'The moonrise is back on cue. The theater has billed us for exactly one extra second of suspense.'],
    ['The Kite Below Ground', 'The tunnel kite can only listen between gusts. Send the drawbridge code over the fastest two-hop line.', 'The long route goes past the coffee cart. I realize that is irrelevant. I wanted it on the record.', 'The kite rode the next gust home. We owe the drawbridge a quiet afternoon.'],
    ['The Last Blue Ping', 'An old probe is about to hibernate. One relay path can deliver its final photo request first.', 'Maybe the probe would like some privacy. Then again it took four hundred pictures of the same rock.', 'The photo came through. It was a picture of us, not the rock.'],
  ],
  balance: [
    ['A Library in Low Gravity', 'The traveling library is leaning off its rail. One crate pair would bring the spare platform into balance.', 'The poetry crate feels heavier than it looks. I think it contains several unresolved metaphors.', 'The books are level again. The poetry crate still has feelings about it.'],
    ['The Cloud Oven', 'The bakery counterweight jammed. We need a pair of ballast trays with exactly the marked mass.', 'If the heaviest tray is bread, perhaps we could solve this by eating a little of it.', 'The oven is level. The first loaf has been named Platform Stability.'],
    ['A Planet Made of Paper', 'The model planet is drifting off its display stand. Match the marked ballast mass before we lock the stand.', 'It is a paper planet, but the maker gave each ocean its own weather.', 'The model is holding steady. Its forecast says a light breeze from the audience.'],
    ['The Fountain on Rails', 'The station fountain is going on tour. Its two sealed counterweights have to match the transport mark exactly.', 'Does the thinking count as weight? I have been doing an alarming amount of it this week.', 'The fountain rolls without tilting. It can finally make its debut in the south hall.'],
    ['The Clockmaker’s Suitcase', 'A clockmaker left three sealed tray pairs for the shipping scale. Only the manifest mass belongs to the suitcase.', 'I hope it is the one with the little bell. Packing by affection might be my only skill.', 'The suitcase is on its way. We got a very small bell in the thank-you note.'],
  ],
  clock: [
    ['Three Clocks at Dawn', 'Three dawn clocks claim they sent the first wake-up. Their displays run ahead by different amounts.', 'Every clock says it was early. I have hearing scheduled with all three of them.', 'The right clock gets the duty switch. The other two can sleep in tomorrow.'],
    ['The Courier’s Receipt', 'One of three kiosks accepted a parcel first. Their receipts use clocks that are all set fast.', 'I trust handwritten timestamps more. Unfortunately, the courier signed all three with a smiley face.', 'The parcel is on its original route. It contains a handwritten apology to the kiosk.'],
    ['The Museum Before Midnight', 'We need the first test chime in the museum log. The wing clocks gain minutes at different rates.', 'One exhibit claims that time is imaginary. That is extremely inconvenient for our log.', 'The museum has its opening cue. We left the exhibit’s opinion in the footnotes.'],
    ['The Very Early Trombone', 'Three rehearsal rooms recorded a first note. Their clocks had drifted ahead before the recital.', 'I was going to go by loudness. Then the trombone arrived, and the experiment was over.', 'The earliest player gets to open the recital. The trombone took this remarkably well.'],
    ['A Hat in the Rain', 'We have three reports of the first drop to hit the roof garden. Their clock offsets are marked in the log.', 'The sensor with the yellow hat looks extremely trustworthy. I suspect the hat is doing most of the work.', 'The weather log is corrected. The hat is now an honorary rain gauge.'],
  ],
  checksum: [
    ['The Frog on Channel Seven', 'A message from the pond came through in three fragments. The station ledger still has its check value.', 'I recognize absolutely none of this. It is a very confident frog.', 'The message is restored. It says the pond wants a bigger number seven.'],
    ['A Postcard for Tomorrow', 'A century-old transmitter sent three candidate postcard IDs. Its independent check strip survived.', 'One postcard says wish you were here. The other two may have arrived too early to find out.', 'The postcard is queued. Tomorrow has confirmed its postal address.'],
    ['The Lighthouse Stamp', 'The lighthouse accepted one signal with the wrong label. Its three-digit check has the original signature.', 'I can stamp every tag if you like. I did attend half a course in decorative paperwork.', 'The lighthouse has the label it was meant to have. Only one stamp was harmed.'],
    ['A Ticket to the Empty Seat', 'A theater seat ticket came back with a smeared code. The remainder is still printed on the stub.', 'Whoever bought the ticket also bought a program for their bag. It must be an important bag.', 'The seat is confirmed. The bag now has a better view than either of us.'],
    ['The Kite Club Ledger', 'The kite club received three guesses for a lost membership number. The club’s independent check digit survived.', 'Is the number allowed to be pretty? There are very few forms that ask this important question.', 'The kite is registered. It will be allowed to go nowhere in particular, officially.'],
  ],
  filter: [
    ['A Seed That Hates Tuesdays', 'A reluctant seed needs two readings inside the same comfort band before it will accept a tray.', 'An average temperature would make this much easier. I am beginning to think the seed can hear us.', 'The tray is set. The seed has submitted a change of availability for Wednesday.'],
    ['The Porcelain Battery', 'A delicate demo cell has one safe range. Two independent readings tell us which cabinet can hold it.', 'One cabinet looks cozy. It also looks like it used to hold soup.', 'The demo cell is settled. We will use the cozy cabinet for soup after all.'],
    ['The Humidifier Audition', 'The station choir needs a case with acceptable humidity both before and after rehearsal.', 'The middle reading on an average would look very respectable in a brochure.', 'The choir has a safe case. Their final note will probably still make the gauge wobble.'],
    ['A Parcel of Quiet', 'A museum records sound inside its shipping cases. Its instrument needs both vibration measurements in range.', 'The case that sounds quietest to me is the one I cannot reach. I wonder if that is related.', 'The instrument is packed. The museum will open the parcel very quietly.'],
    ['The Pink Ice Sample', 'The field crew logged two thermometer readings for each sample case. Pink ice needs both readings in its window.', 'Could we choose by color? I have a strong preference for the case labeled with a tiny penguin.', 'The sample is stable. The penguin will get its own certificate.'],
  ],
  schedule: [
    ['When Two Beacons Blink', 'Two relay beacons flashed together just now. Our shutter must open at their next shared flash.', 'I could open it every time either one blinks. We would get a very artistic photograph of confusion.', 'We caught both lights in one frame. The print makes the signal look like two stars shaking hands.'],
    ['Tea at the Transfer Gate', 'Two delivery carts just left together on different loops. Find their first meeting so the tea can transfer warm.', 'I would run behind whichever cart smells like cinnamon. This may be a logistical bias.', 'The tea made its connection. The cinnamon cart has asked for credit in the timetable.'],
    ['Duet for Two Springs', 'Two music-box drums started together. We need their first common beat to close the recording cleanly.', 'I tried counting only the louder drum. The quieter one filed a complaint in perfect time.', 'We have a clean ending. The quiet drum got the last word, which nobody expected.'],
    ['A Flower Between Trains', 'The platform crew has one flower to pass between two circulating trains. The trains just shared the platform.', 'We could give the flower its own train, but I think I am missing the scale of this assignment.', 'Both drivers received the flower. They have agreed to take turns looking surprised.'],
    ['A Photograph in Stereo', 'Two survey cameras took their first exposure together. Align the next exposure so we can measure the cloud in stereo.', 'We have several hundred photos of an empty patch of sky. They are remarkably consistent.', 'The cloud has depth now. Patch is granting the empty photos a respectful retirement.'],
  ],
};

const formats = Object.keys(stories);

function random(seed) {
  let state = seed >>> 0;
  return (min, max) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return min + Math.floor(((value ^ (value >>> 14)) >>> 0) / 4294967296 * (max - min + 1));
  };
}

function place(pick, labels, right, wrong) {
  const slot = pick(0, labels.length - 1);
  let nextWrong = 0;
  return { answer: labels[slot], candidates: labels.map((label, index) => ({ label, values: index === slot ? right : wrong[nextWrong++] })) };
}

const labels = ['Aster', 'Birch', 'Cove'];

function handoff(pick) {
  const right = [pick(9, 41), pick(10, 43)];
  const wrong = [[right[0] - pick(1, 7), right[1] + pick(9, 23)], [right[0] + pick(8, 15), right[1] + pick(2, 16)]];
  const { candidates, answer } = place(pick, labels, right, wrong);
  const totals = candidates.map(row => row.values[0] + row.values[1]);
  return {
    candidates, answer, target: null, columns: ['FIRST LEG', 'SECOND LEG'],
    board: 'Choose the smallest total delay', unit: 'ms',
    prompt: 'Each route has two relay legs. Which has the smallest total delay?',
    method: 'Add the two legs on each row. The leg with the lowest delay on its own can still be part of a slower route.',
    reveal: `${answer} wins at ${right[0] + right[1]} milliseconds. Aster, Birch, and Cove work out to ${totals.join(', ')} milliseconds in that order.`,
    takeaway: 'On a relay path, delay accumulates at every hop. Compare the whole path.',
  };
}

function ballast(pick) {
  const right = [pick(11, 54), pick(12, 55)];
  const target = right[0] + right[1];
  const wrong = [[right[0] - pick(1, 8), right[1] - pick(1, 7)], [right[0] + pick(1, 12), right[1] + pick(1, 10)]];
  const { candidates, answer } = place(pick, labels, right, wrong);
  return {
    candidates, answer, target, columns: ['LEFT LOAD', 'RIGHT LOAD'], unit: 'kg',
    board: `Match the marked load of ${target} kg`,
    prompt: `The mark calls for ${target} kilograms. Which pair hits it exactly?`,
    method: 'These are pre-packed pairs. Add both loads in each row and compare each sum with the mark.',
    reveal: `${answer} is the match. ${right[0]} plus ${right[1]} is exactly ${target} kilograms. One other pair is light and one is heavy.`,
    takeaway: 'When a target is exact, an average or a close match will not do the same job.',
  };
}

function clock(pick) {
  const first = pick(10, 52);
  const late = first + pick(2, 9);
  const muchLater = late + pick(1, 9);
  const fast = pick(12, 26);
  const slow = pick(1, 5);
  const last = pick(2, 19);
  const { candidates, answer } = place(pick, labels, [first + fast, fast], [[late + slow, slow], [muchLater + last, last]]);
  return {
    candidates, answer, target: null, columns: ['DISPLAY', 'MINUTES FAST'], unit: 'min',
    board: 'Find the earliest corrected minute',
    prompt: 'Which signal was sent first once we correct the minutes each display runs fast?',
    method: 'Subtract the fast minutes from each displayed time. Now the three readings share a real clock.',
    reveal: `${answer} was first at minute ${first}. Its display said ${first + fast}, but it was ${fast} minutes fast. The others correct to ${late} and ${muchLater}.`,
    takeaway: 'Compare timestamps only after putting them on a shared time reference.',
  };
}

function checksum(pick) {
  const right = [pick(1, 9), pick(0, 9), pick(0, 9)];
  const target = (right[0] + right[1] + right[2]) % 7;
  const wrongDigits = difference => {
    const first = pick(1, 9);
    const second = pick(0, 9);
    return [first, second, (target + difference - first - second + 21) % 7];
  };
  const { candidates, answer } = place(pick, labels, right, [wrongDigits(pick(1, 3)), wrongDigits(pick(4, 6))]);
  const sum = right.reduce((total, digit) => total + digit, 0);
  return {
    candidates, answer, target, columns: ['DIGIT 1', 'DIGIT 2', 'DIGIT 3'],
    board: `Digit sum modulo 7 must equal ${target}`,
    prompt: `Add the three digits, divide by seven, and keep the remainder. Which code leaves ${target}?`,
    method: 'The remainder is whatever is left after taking out every whole seven. That is what the check strip stored.',
    reveal: `${answer} adds up to ${sum}. Take out ${sum - target}, a multiple of seven, and the remainder is ${target}.`,
    takeaway: 'A checksum can flag some transmission errors. Different messages can still share one checksum.',
  };
}

function filter(pick) {
  const low = pick(14, 67);
  const high = low + pick(4, 16);
  const right = [pick(low, high), pick(low, high)];
  const { candidates, answer } = place(pick, labels, right, [[low - pick(1, 8), pick(low, high)], [pick(low, high), high + pick(1, 8)]]);
  return {
    candidates, answer, target: [low, high], columns: ['READING ONE', 'READING TWO'],
    board: `Both readings must be ${low}–${high}`,
    prompt: `We need both readings between ${low} and ${high}, including the ends. Which row passes twice?`,
    method: 'Mark any row with a reading below the floor or above the ceiling. Each individual reading has to pass.',
    reveal: `${answer} stays in bounds with ${right[0]} and ${right[1]}. One other row dips too low. The other goes too high.`,
    takeaway: 'An average can hide an outlier. A condition that applies to both readings must be checked twice.',
  };
}

function schedule(pick) {
  const first = pick(4, 25);
  const second = first + pick(1, 11);
  let meeting = first;
  while (meeting % second !== 0) meeting += first;
  const earlier = Math.max(first, meeting - first * pick(1, 5));
  const { candidates, answer } = place(pick, ['Window A', 'Window B', 'Window C'], [meeting], [[earlier], [meeting + second * pick(1, 5)]]);
  return {
    candidates, answer, target: [first, second], columns: ['ELAPSED TIME'], unit: 'min',
    board: `First shared slot for ${first} and ${second} min cycles`,
    prompt: `One repeats every ${first} minutes and the other every ${second}. They just met. When will they first meet again?`,
    method: `Count in steps of ${first} until you land on a multiple of ${second}. The first match is the next shared slot.`,
    reveal: `${answer} is at minute ${meeting}. That is ${meeting / first} cycles of the first and ${meeting / second} of the second. The two clocks line up.`,
    takeaway: 'The least common multiple tells you when two repeating schedules first line up again.',
  };
}

const generators = { route: handoff, balance: ballast, clock, checksum, filter, schedule };
const topics = { route: 'Signal routing', balance: 'Exact sums', clock: 'Clock offsets', checksum: 'Error detection', filter: 'Thresholds', schedule: 'Timing cycles' };

export function buildEpisode(seed) {
  const pick = random(seed);
  const chapter = seed % formats.length;
  const shift = Math.floor(seed / formats.length);
  const format = formats[chapter];
  const pool = stories[format];
  const [title, opening, theory, ending] = pool[shift % pool.length];
  const [logTitle, entries] = shiftLogs[shift % shiftLogs.length];
  const data = generators[format](pick);
  const beats = [
    { phase: 'OPEN', actor: 'Mira', text: opening },
    { phase: 'OPEN', actor: 'Patch', text: theory },
    { phase: 'CLUES', actor: format === 'schedule' || format === 'balance' ? 'Patch' : 'Mira', text: data.prompt },
    { phase: 'THINK', text: 'Take a moment to work it out.', ms: 9300 },
    { phase: 'CLUES', actor: 'Mira', text: data.method },
    { phase: 'REVEAL', actor: format === 'filter' || format === 'clock' ? 'Patch' : 'Mira', text: data.reveal },
    { phase: 'RESOLUTION', actor: 'Patch', text: ending },
    { phase: 'RESOLUTION', actor: format === 'checksum' || format === 'schedule' ? 'Patch' : 'Mira', text: data.takeaway },
    { phase: 'LOG', actor: chapter % 2 ? 'Mira' : 'Patch', text: entries[chapter] },
    { phase: 'CLOSED', text: 'Case closed. The next dispatch is on its way.', ms: 4000 },
  ];
  return { ...data, format, title, seed, topic: topics[format], logTitle, chapter: chapter + 1, beats };
}
