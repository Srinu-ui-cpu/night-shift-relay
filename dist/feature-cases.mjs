const mira = (phase, text) => ({ phase, actor: 'Mira', text });
const patch = (phase, text) => ({ phase, actor: 'Patch', text });
const think = (text, ms = 6500) => ({ phase: 'THINK', text, ms });
const close = text => ({ phase: 'CLOSED', text, ms: 3500 });

function board(question, columns, answer, rows) {
  return {
    board: question,
    columns,
    answer,
    candidates: rows.map(([label, ...values]) => ({ label, values })),
  };
}

export const featureCases = [
  {
    title: 'The Voice From Tomorrow',
    hook: 'Mira hears her own voice say the west door must stay shut. The message is dated tomorrow.',
    clueBoard: board('Which transmitter records our voices?', ['MICROPHONE', 'CLOCK SOURCE'], 'Rehearsal', [
      ['Weather', 'None', 'Station'],
      ['Rehearsal', 'Stage', 'Scene clock'],
      ['Dock', 'None', 'Station'],
    ]),
    beats: [
      patch('OPEN', 'I just heard you on the radio. You said, whatever happens, do not open the west door. The message is dated tomorrow.'),
      mira('OPEN', 'I did not send it. Keep that door shut while we find out who did.'),
      patch('CLUES', 'The transmission starts with two little taps. They sound exactly like the cue clapper we use in the rehearsal room.'),
      mira('CLUES', 'Only the rehearsal rig has a microphone and a clock that can be set to a scene date. Yesterday we rehearsed a play set tomorrow.'),
      think('Why would yesterday’s recording arrive tonight?'),
      patch('REVEAL', 'The rehearsal rig stores a cue until somebody presses its button. I leaned on the button while getting my coat.'),
      mira('RESOLUTION', 'And the next line said why the hero must keep the door shut. Someone was setting up a surprise party.'),
      patch('RESOLUTION', 'You could have let me believe I saved the station for one more minute.'),
      close('Dispatch complete. The west door is clear.'),
    ],
  },
  {
    title: 'The Goodbye in the Queue',
    hook: 'A farewell will broadcast at departure unless the crew can find its sender in time.',
    clueBoard: board('Who can change the farewell?', ['PUBLIC POST', 'DEPARTURE'], 'Sol', [
      ['Ivo', 'No', 'Tomorrow'],
      ['Sol', 'Queued', 'Tonight'],
      ['Lena', 'Sent', 'Yesterday'],
    ]),
    beats: [
      mira('OPEN', 'There is a farewell queued for tonight. A second note from the sender says, please let me say it myself.'),
      patch('CLUES', 'The message is sealed. All we can read is its schedule: send when my shuttle clears the dock.'),
      mira('CLUES', 'We can leave the recording sealed. Check the three departure notices for the one that still has a queued message attached.'),
      patch('CLUES', 'Lena left yesterday. Ivo is on tomorrow’s shuttle. Sol’s boarding bell is about to ring.'),
      mira('REVEAL', 'Sol is still here. I asked them to approve the broadcast, and they cancelled it themselves.'),
      patch('RESOLUTION', 'They just came back to the window. They have two cups of tea and a very long goodbye.'),
      mira('RESOLUTION', 'Then we can give them something the schedule could not. A whole minute without announcements.'),
      close('The next departure will be announced shortly.'),
    ],
  },
  {
    title: 'The Station Had Two Sunrises',
    hook: 'Dawn lights every cabin while the solar panels still register lunar night.',
    clueBoard: board('What lit the cabins?', ['SOLAR OUTPUT', 'TIMING'], 'Daylight Rig', [
      ['Sun', 'High', 'Later'],
      ['Dock Lamp', 'Zero', 'Manual'],
      ['Daylight Rig', 'Zero', 'Scheduled'],
    ]),
    beats: [
      patch('OPEN', 'Sunrise just lit every cabin on the east side. The solar panels say we are still in darkness.'),
      mira('CLUES', 'The light appeared at exactly six, too early for the real sunrise. The dock lamp has no schedule, but the old daylight rig does.'),
      patch('CLUES', 'The rig is meant for the greenhouse. Yesterday I moved its program to the new windows and kept the greenhouse group selected.'),
      mira('CLUES', 'The program sees every east cabin as a greenhouse window. It turned them all on together.'),
      patch('REVEAL', 'The rig made the extra dawn. It even got a thank-you from the early shift.'),
      mira('RESOLUTION', 'We will restore the original settings and offer the early shift a sunrise button they can use by choice.'),
      patch('RESOLUTION', 'Excellent. I would like to sleep through one of the sunrises, and I do not mind which.'),
      close('The next dawn is the real one.'),
    ],
  },
  {
    title: 'The Room the Map Erased',
    hook: 'A room vanishes from the station map while someone is still inside.',
    clueBoard: board('What disappeared from the map?', ['ON FLOOR PLAN', 'ON PUBLIC MAP'], 'Quiet Room', [
      ['Workshop', 'Yes', 'Yes'],
      ['Quiet Room', 'Yes', 'No'],
      ['Storage', 'Yes', 'Yes'],
    ]),
    beats: [
      mira('OPEN', 'The room across the hall vanished from the map. There is still a light on under the door.'),
      patch('CLUES', 'The floor plan shows the room. The public map has blank space in exactly the same shape.'),
      mira('CLUES', 'The public map hides rooms when they are closed for events. It cannot tell when a closed room is meant to be used.'),
      think('What is special about a room that is useful when quiet?'),
      patch('REVEAL', 'It is the quiet room. The new privacy switch closed the calendar, and the map decided the room no longer existed.'),
      mira('RESOLUTION', 'The crew asked for a place to sit without being watched. We can put the room back on the map and leave the calendar private.'),
      patch('RESOLUTION', 'I will give it a sign that says you can come in. In very small letters.'),
      close('Quiet room restored to the public map.'),
    ],
  },
  {
    title: 'Distress Call From a Museum',
    hook: 'A rescue beacon from a sealed exhibit repeats a strange sound absent from any old recording.',
    clueBoard: board('Which part of the signal is live?', ['SIGNAL', 'REACTION'], 'Second Tone', [
      ['Voice', 'Repeats', 'None'],
      ['First Tone', 'Fixed', 'None'],
      ['Second Tone', 'Changes', 'Replies'],
    ]),
    beats: [
      patch('OPEN', 'We have a distress call from the museum. The transmitter is inside a sealed exhibit.'),
      mira('CLUES', 'The voice is an old training recording. The second tone changes every time Patch keys his microphone.'),
      patch('CLUES', 'I tapped twice and it tapped twice back. The exhibit has a working microphone.'),
      mira('CLUES', 'Its instruction card says a trainee is supposed to answer the recording from outside the case. We can finish the drill.'),
      patch('REVEAL', 'The second tone was listening for an answer. I gave the return signal and the exhibit printed a completion certificate.'),
      mira('RESOLUTION', 'It has the date from the training recording. That means the museum was waiting forty years for a reply.'),
      patch('RESOLUTION', 'Please frame it. I have just completed a course I did not know I was taking.'),
      close('Training exercise complete.'),
    ],
  },
  {
    title: 'The Last Ticket Home',
    hook: 'Two travelers show up holding the same final ticket to Earth.',
    clueBoard: board('What does the ticket admit?', ['TABLE', 'FLIGHT ID'], 'Listening', [
      ['Shuttle', 'None', 'Required'],
      ['Cargo', 'None', 'Required'],
      ['Listening', 'Four', 'None'],
    ]),
    beats: [
      mira('OPEN', 'Two travelers are here with the same ticket home to Earth. Both insist they got the last one.'),
      patch('CLUES', 'The tickets have the same start time, but neither has a flight number. They both say table four.'),
      mira('CLUES', 'Check the hall schedule next to the departure board. Someone booked the listening room for an event called Home to Earth.'),
      patch('REVEAL', 'It is a listening table. People bring one recording from home, then pass the headphones around.'),
      mira('RESOLUTION', 'One traveler has the sound of their front gate. The other has a rainstorm from a town we have never seen.'),
      patch('RESOLUTION', 'Table four leaves in two minutes. We still have room if anybody wants the sound of this window closing.'),
      close('Home to Earth is now seating listeners.'),
    ],
  },
  {
    title: 'The River Under the Moon',
    hook: 'A river starts whispering beneath a dry station floor.',
    clueBoard: board('What matches the sound?', ['WATER SENSOR', 'RHYTHM'], 'Fan', [
      ['Leak', 'Wet', 'Uneven'],
      ['Recording', 'Dry', 'Fixed'],
      ['Fan', 'Dry', 'Follows dial'],
    ]),
    beats: [
      patch('OPEN', 'Come put your ear to the floor. I can hear a river under the station.'),
      mira('CLUES', 'The floor sensor is dry. Listen to the swells while I raise the vent fan one step.'),
      patch('CLUES', 'The river sped up when you turned the dial. The sound is coming through that row of little metal fins.'),
      think('How can a dry fan make moving water sounds?', 5400),
      mira('REVEAL', 'The fan is trying to breathe through a loose grille. Warm air catches each fin and makes it flutter like water over stones.'),
      patch('RESOLUTION', 'The vent is steady again. I recorded the last ten seconds before you tightened it.'),
      mira('RESOLUTION', 'Keep it. We just fixed the only river on the moon. Somebody might want to hear where it used to run.'),
      close('Vent clear. River sound archived.'),
    ],
  },
  {
    title: 'The Button for Lost Things',
    hook: 'The lost-and-found machine returns a note written in Patch’s own handwriting.',
    clueBoard: board('Where was the note kept?', ['DRAWER', 'DATE'], 'Early Shift', [
      ['Workshop', 'Tools', 'Today'],
      ['Cargo', 'Spare tags', 'Today'],
      ['Early Shift', 'Notes', 'Years ago'],
    ]),
    beats: [
      patch('OPEN', 'The lost-and-found button just returned a note in my handwriting. I do not remember writing it.'),
      mira('CLUES', 'The paper has the old shift mark. See the fold at the bottom? That held it in the old dispatch notes drawer.'),
      patch('CLUES', 'The vending cabinet used to contain the dispatch drawers. The installer left the bottom tray in place.'),
      mira('REVEAL', 'The early shift drawer must have slid forward when you pressed the button. What did your note say?'),
      patch('RESOLUTION', 'Wait until the tea is ready before you decide you are having a bad day. It is a recipe, just too small for a cookbook.'),
      mira('RESOLUTION', 'Put it where you can find it tomorrow. The machine has had custody long enough.'),
      patch('RESOLUTION', 'I was thinking of leaving a copy. The next person to lose a button might be having a bad day.'),
      close('One paper item returned. Copy retained.'),
    ],
  },
  {
    title: 'A Seat for the Silent Singer',
    hook: 'A choir reports a singer missing. The mysterious empty track has a part in the performance.',
    clueBoard: board('Who comes in on the missing track?', ['CUE', 'PART'], 'Audience', [
      ['Lead', 'Lamp on', 'Verse'],
      ['Choir', 'Two taps', 'Harmony'],
      ['Audience', 'Silence', 'Chorus'],
    ]),
    beats: [
      mira('OPEN', 'There is a missing singer on the last track. The recording schedule says they were the whole reason we booked the room.'),
      patch('CLUES', 'Every time the singer should come in, the entire choir stops. Even the conductor waits without counting.'),
      mira('CLUES', 'The chart marks a line we already know, and the silence lasts just long enough for us to sing it back.'),
      patch('REVEAL', 'The audience has the missing part. The choir left the chorus empty on purpose.'),
      mira('RESOLUTION', 'We could fill it from the recording booth. Or we could send the invitation out and listen to what comes back.'),
      patch('RESOLUTION', 'Open the room. Some voices should get to arrive without an audition.'),
      close('The next chorus belongs to the room.'),
    ],
  },
  {
    title: 'The Library’s Emergency Signal',
    hook: 'The station library transmits one strange distress signal made entirely of page turns.',
    clueBoard: board('What interrupts every page turn?', ['INTERVAL', 'SOUND'], 'Fan', [
      ['Reader', 'Uneven', 'Breath'],
      ['Recorder', 'Fixed', 'Click'],
      ['Fan', 'Even', 'Rattle'],
    ]),
    beats: [
      patch('OPEN', 'The library sent an emergency signal. It is just someone turning pages faster and faster.'),
      mira('CLUES', 'There is a rattle before every turn, at exactly the same interval. That sounds mechanical.'),
      patch('CLUES', 'I found the talk switch under an open desk book. Air from the fan is whipping the pages and hitting the switch.'),
      mira('REVEAL', 'The fan made the call. Look at where the pages have stopped now that you moved the grille.'),
      patch('RESOLUTION', 'This is my old repair manual. Someone used my first toolbox list as a bookmark.'),
      mira('RESOLUTION', 'You were right to come quickly. An old repair manual deserves to be rescued too.'),
      patch('RESOLUTION', 'I am replacing the bookmark with a receipt that says the library owes me one adventure.'),
      close('Library line clear. One bookmark recovered.'),
    ],
  },
  {
    title: 'The Photograph With No Faces',
    hook: 'Every face is gone from a crew photograph. Their empty chairs reveal who it was meant for.',
    clueBoard: board('What makes the missing figures visible?', ['CONDITION', 'FIGURES'], 'Warm Light', [
      ['Dark', 'Cold', 'Hidden'],
      ['Blue Light', 'Cold', 'Hidden'],
      ['Warm Light', 'Warm', 'Visible'],
    ]),
    beats: [
      mira('OPEN', 'I found the crew photograph from opening day. Every chair is empty. Somebody still signed the back.'),
      patch('CLUES', 'There are fingerprints where people should be. They look warmer than the paper when I hold it under the desk lamp.'),
      mira('CLUES', 'It is an image printed with heat-sensitive ink. Move it closer to the lamp and let it warm slowly.'),
      think('Why would someone make a crew photo that starts empty?', 5200),
      patch('REVEAL', 'The warm light is bringing the figures out. They left one chair empty, even after the others appeared.'),
      mira('RESOLUTION', 'The note on the back says, for whoever takes the next shift. That last chair was meant for someone they had never met.'),
      patch('RESOLUTION', 'We can send it forward. Before we do, would you mind if I sat there for a minute?'),
      close('Photograph returned to the shift desk.'),
    ],
  },
  {
    title: 'The Laugh That Closed the Station',
    hook: 'The lights go out during a comedy broadcast, but it happens exactly on the same joke every night.',
    clueBoard: board('What is switching off the hall lights?', ['MATCHED BY', 'LIGHT ACTION'], 'Show Cue', [
      ['Power Fault', 'Load', 'Irregular'],
      ['Time Clock', 'Clock', 'Scheduled'],
      ['Show Cue', 'Phrase', 'Fade out'],
    ]),
    beats: [
      patch('OPEN', 'The hall goes dark after the same joke every night. Either the station has a sense of timing, or somebody has wired it to a punch line.'),
      mira('CLUES', 'The blackout follows the joke even when the performer tells it late. We can cross the time clock off the list.'),
      patch('CLUES', 'I said the last three words from the empty stage. The lights faded smoothly, like the sound crew had been expecting me.'),
      mira('REVEAL', 'An old stage cue still listens for those words. It thinks the act is over.'),
      patch('RESOLUTION', 'Can we change the cue and keep the joke? It is the only one I can tell in the dark.'),
      mira('RESOLUTION', 'Done. I asked the crew to leave the microphone live after the last line, so we can hear whether anyone laughs.'),
      patch('RESOLUTION', 'That is a fair test. It is also the bravest thing either of us has done all night.'),
      close('The hall is open. The joke remains.'),
    ],
  },
];
