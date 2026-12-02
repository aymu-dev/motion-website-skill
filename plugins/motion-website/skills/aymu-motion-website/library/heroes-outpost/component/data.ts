/**
 * Outpost sample content: the booking the card types out and the stay numbers. The landscape photo
 * is a prop (`photo`), never a default: without it the card and the landscape show a neutral slot.
 */
/** What the paper card on the table types out in beat 2. */
export const booking = {
  ref: 'No. OP-2417',
  cabin: 'Rorbu No. 7',
  place: 'Hamnøy · Lofoten · Norway',
  coords: '67.95° N  13.13° E',
  fields: [
    { k: 'Arrive', v: 'Thu 12 Mar, from 15:00' },
    { k: 'Leave', v: 'Sun 15 Mar, by 11:00' },
    { k: 'Nights', v: '3' },
    { k: 'Guests', v: '2' },
    { k: 'Getting there', v: 'Leknes airport, 65 min' },
  ],
  note: 'Key in the lockbox by the door · Code arrives 48 h before check-in',
  stamp: { top: 'Stay', mid: 'Confirmed', bottom: '3 nights' },
};

/** The booking panel at the end of the scroll. Numbers count up from zero. */
export const stay = [
  { k: 'Per night', value: 184, format: 'eur' },
  { k: 'Nights', value: 3, format: 'int' },
  { k: 'From the airport', value: 65, format: 'drive' },
  { k: 'Sleeps', value: 4, format: 'int' },
] as const;

export type StayFormat = (typeof stay)[number]['format'];

export const formatStay = (v: number, f: StayFormat) =>
  f === 'eur' ? `€${Math.round(v)}` : f === 'drive' ? `${Math.floor(v / 60) ? `${Math.floor(v / 60)} h ` : ''}${String(Math.round(v) % 60).padStart(Math.floor(v / 60) ? 2 : 1, '0')} min` : String(Math.round(v));
