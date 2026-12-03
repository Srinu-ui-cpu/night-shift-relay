import { buildEpisode } from './episodes.mjs';

const sites = ['Glass Marsh', 'North Observatory', 'Orchard Ring', 'Crescent Pier', 'Ice Arcade', 'Crater Gardens', 'Floodlight Hall', 'High Dust Depot', 'Tide Museum', 'Low Rail Terminus', 'The Paper Quarter', 'Beacon Market'];
const callers = [['night porters','Porters'], ['repair trainees','Trainees'], ['signal librarians','Archives'], ['guest artists','Artists'], ['freight crew','Freight'], ['observatory staff','Survey'], ['volunteer stewards','Stewards'], ['returning pilots','Pilots']];

const incidents = [
  ['A little frost knocked out the display. The crew can check our answer over the voice line.', 'We can have the scratched display replaced after this shift.'],
  ['The manual is buried in a time capsule. The current crew is working from notes on a napkin.', 'Send the solution with a blank page so the notes can become a proper manual.'],
  ['The relief team is about to take over. If we leave our work unexplained, they will solve it all again.', 'I marked the working on the handover sheet. The relief team can see how we got there.'],
  ['Their loudspeaker reaches three galleries and there is only one quiet hour in the schedule.', 'The announcement can wait. The answer is on their private line.'],
  ['The crew called during a power-saving drill. We can help them without turning any extra equipment on.', 'They finished the drill with the spare lights still off.'],
  ['One of the old labels is upside down. The night crew is using the entries read back to us, in this order.', 'I left the good labels in the evidence log so nobody has to flip the cabinet over again.'],
  ['A trainee wants to make the decision, but asked us to show enough working that they can check it.', 'The trainee made the call. I signed only the part of the sheet we worked out.'],
  ['A witness remembers the wrong sequence. They are honest about it, and the board has the readings we need.', 'The witness helped update the log. Our memories get a little less lonely that way.'],
  ['The crew can finish locally if we send exactly one recommendation. They are sharing a single headset.', 'The headset is back in its drawer. We tucked a copy of the reasoning underneath it.'],
  ['They tried a shortcut on yesterday’s shift. It worked once, which is the most annoying kind of wrong answer.', 'We marked the method next to yesterday’s shortcut so both stories stay in the record.'],
  ['The standby radio is warming up. We have time to check the working before the proper transmission.', 'The proper transmission went out once, with the answer and the reason.'],
  ['A supply cart is standing by. The driver refuses to take a guess as a delivery address.', 'The driver got a clear dispatch. It even had a space for a signature.'],
  ['This shift is the first to inherit the new checklist. They would like something they can use next time.', 'They put the method on the checklist. The answer stays in tonight’s case file.'],
  ['The equipment is all working, for once. The difficulty is deciding what to do with the readings.', 'Nobody had to hit the cabinet with a wrench. I find this a surprisingly good outcome.'],
  ['There are two teams waiting on different channels. Let us give them both the same explanation.', 'We sent the same working to both channels. They agreed on the instruction without a second call.'],
  ['The station archivist wants the case on record, including the reason we ruled the other options out.', 'The answer and its reasoning are together in the archive. Future Patch may find this unusually kind.'],
];

const missions = {
  route: [
    ['A Wake-Up Call', 'a sleeping weather buoy needs the fastest reset pulse', 'The weather buoy is awake and taking its first reading.'],
    ['The Curtain Cue', 'the understudy’s entrance cue has to beat the orchestra to the stage', 'The understudy made the entrance exactly in time.'],
    ['A Window of Light', 'a hatch camera has a tiny window to photograph a passing kite', 'The camera caught the kite, down to the blue ribbon on its tail.'],
    ['The Last Photo Request', 'a rover can accept one last command before it packs away its antenna', 'The rover sent the photo and folded away its antenna.'],
    ['A Pulse for the Clock', 'a stopped wall clock needs the quickest calibration signal', 'The wall clock can ring with the others again.'],
    ['A Radio for the Ferry', 'the ferry wants its docking signal sent by the least delayed line', 'The ferry took its docking cue and drifted into the right slip.'],
    ['A Bell for the Seeds', 'a greenhouse bell needs a signal before the warm lamps cycle off', 'The bell rang and the seedlings got their evening light.'],
    ['The Listening Test', 'a long-distance listening test can only use the quickest two-leg route', 'The listening booth heard the test pulse and wrote down a clean result.'],
  ],
  balance: [
    ['The Floating Library', 'the book lift needs a matched ballast pair before it can take the reading cart down', 'The cart reached the reading room with every bookmark in place.'],
    ['The Poppy Display', 'a display of paper flowers needs the exact marked ballast to stay on its stand', 'The paper flowers are upright and open for visitors.'],
    ['The Soup Cart', 'the tray lift has to carry an exact marked counterweight before the soup can travel', 'The soup cart reached the galley with its lids still dry.'],
    ['A Moon on a Shelf', 'a painted moon model has to be balanced before its exhibition can open', 'The model is safe on its stand. The sea of tranquility looks especially calm.'],
    ['The Fragile Antenna', 'the antenna cradle needs an exact ballast pair while the replacement dish is fitted', 'The cradle stayed level while the new dish went in.'],
    ['The Music Trolley', 'the traveling piano platform needs the total load stamped on its permit', 'The piano arrived in tune, which has surprised the entire loading crew.'],
    ['The Cartographer’s Chest', 'a map courier needs to match the sealed crate’s recorded ballast before releasing it', 'The chest is on its way to a clerk who knows why its papers matter.'],
    ['The Balance of Bells', 'two trays must match a marked load to hold a delicate bell steady for recording', 'The recording has one clear bell and no wobble.'],
  ],
  clock: [
    ['First Light', 'three clocks recorded a sunrise test, and the earliest corrected entry gets the credit', 'The sunrise record now points to the actual first observer.'],
    ['The Early Courier', 'the receipt log has to establish which courier got the parcel first', 'The receipt was matched to the courier who actually handled the parcel first.'],
    ['The First Note', 'the curator wants the earliest real chime in a set of rehearsal recordings', 'The curator put the original first note at the head of the exhibit.'],
    ['The Quiet Handover', 'the maintenance log needs the first real call, even though all three displays were fast', 'The original caller is on the corrected record.'],
    ['The Weather Witness', 'a sensor report should credit the first verified drop in the roof garden', 'The weather log finally credits the first recorded drop.'],
    ['An Unglamorous Record', 'the station has to work out which machine filed its first repair ticket earliest', 'The repair crew put the oldest outstanding ticket first in the queue.'],
    ['The Time Capsule’s Receipt', 'three kiosks logged the capsule, and its corrected earliest receipt is the one for the archive', 'The capsule has a valid receipt that a future reader can untangle.'],
    ['The First Knock', 'the board needs the actual earliest arrival time for a visitor’s recorded knock', 'The visitor’s earliest arrival was restored to the ledger.'],
  ],
  checksum: [
    ['The Smudged Postcard', 'a postcard arrived with three candidate codes and a surviving check value', 'The postcard can go to its intended reader.'],
    ['A String of Numbers', 'a radio log has three guesses for a label and a separately stored remainder', 'The label is back in the log with its recovered digits.'],
    ['The Seat With No Name', 'a torn ticket still has its check strip, and the usher needs the right seat code', 'The owner has their seat. The usher kept the torn stub for the scrapbook.'],
    ['Return to the Lighthouse', 'a beacon log has one valid three-digit reply among three possible readings', 'The beacon recognized the correct reply.'],
    ['The Spare Key Tag', 'a worn tag has three possible codes, but its independent checksum is legible', 'The key is back beside the locker it belongs to.'],
    ['The Channel With a Hole', 'three possible IDs survived a burst of static, along with a recorded remainder', 'The recovered channel ID is in the repair log.'],
    ['A Ticket for the Instrument', 'an exhibit receipt lost its main code, and the inventory has its check strip', 'The missing code was restored and the instrument can join the exhibit.'],
    ['The Envelope of Three Guesses', 'the courier wrote three candidate routing numbers next to the original check value', 'The envelope was delivered to the right drop box.'],
  ],
  filter: [
    ['A Choir Without an Echo', 'a recording booth must pass two acoustic readings in the same marked band', 'The choir is in a booth that passes both checks.'],
    ['A Delicate Seed', 'a seed tray must keep both sensor readings inside its comfort band', 'The seed has a tray that fits its whole comfort range.'],
    ['The Careful Crate', 'a museum crate needs both vibration readings in range before the exhibit can move', 'The exhibit moved in a case vetted at both checkpoints.'],
    ['The Glass Thermometer', 'a case for a delicate sample needs both temperature readings to pass', 'The sample is now standing in the validated case.'],
    ['A Seat for the Tuning Fork', 'a tuning fork needs a cabinet whose two humidity readings both pass', 'The tuning fork is in the verified cabinet and will be ready for rehearsal.'],
    ['The Two Pressure Doors', 'a demonstration door has to have both pressure readings inside the marked band', 'The demonstration is using the door that passed both checks.'],
    ['A Lamp That Will Last', 'a museum lamp can only use a socket with both test readings inside its operating band', 'The lamp is up in the validated socket.'],
    ['A Safe Rest for the Cell', 'a display cell needs both cabinet readings in its approved range', 'Both readings were logged with the display cell’s safety card.'],
  ],
  schedule: [
    ['The Two Slow Carts', 'two carts just crossed paths and a parcel needs their next shared stop', 'The parcel made the handover at the shared stop.'],
    ['The Beacons’ First Duet', 'a camera must catch two regularly blinking beacons on their next shared flash', 'The camera caught both lights together in one exposure.'],
    ['The Parade Crossing', 'two practice parade loops need their next meeting to pass a flag between teams', 'The flag changed hands exactly when both loops reached the crossing.'],
    ['Tea at the Junction', 'two shuttles are on different loops and a tea flask needs the next rendezvous', 'The flask managed to arrive warm at the handover.'],
    ['A Picture of Both Satellites', 'the photographer needs the first shared time window for two repeating orbital markers', 'Both marked objects were in view at the chosen window.'],
    ['The Station’s Last Note', 'two mechanical drums need their first common beat to end a recording cleanly', 'The recording finishes with both drums on one beat.'],
    ['The Shared Timetable', 'two maintenance teams just met and must synchronize the next time their loops cross', 'The maintenance teams have a precise time for their next handover.'],
    ['The Wind-Up Stage', 'two winding mechanisms have to meet on their first shared cycle for a miniature stage cue', 'The miniature actors moved together on the chosen cue.'],
  ],
};

function select(round, choices, order) {
  return choices[(Math.floor(round / order) + round % order) % choices.length];
}

export function buildNewDispatch(ordinal) {
  const base = buildEpisode(ordinal);
  const round = Math.floor(ordinal / Object.keys(missions).length);
  const list = missions[base.format];
  const [headline, goal, consequence] = select(round, list, 1);
  const site = select(round, sites, list.length);
  const [caller, desk] = select(round, callers, list.length * sites.length);
  const [pressure, followThrough] = select(round, incidents, list.length * sites.length * callers.length);
  const title = `${headline} · ${site} · ${desk}`;
  const opening = `Dispatch from ${site}. A call from the ${caller} says ${goal}.`;
  const beats = [
    { phase: 'OPEN', actor: 'Mira', text: opening },
    { phase: 'OPEN', actor: 'Patch', text: pressure },
    ...base.beats.slice(2, 6),
    { phase: 'RESOLUTION', actor: 'Mira', text: consequence },
    { phase: 'RESOLUTION', actor: 'Patch', text: followThrough },
    base.beats[7],
    ...(ordinal < 78 ? [base.beats[8]] : []),
    base.beats[9],
  ];
  return { ...base, title, beats };
}
