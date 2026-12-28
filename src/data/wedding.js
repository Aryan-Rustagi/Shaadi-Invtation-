export const WEDDING = {
  couple: {
    bride: 'Saakshi',
    groom: 'Ved',
    short: 'Saakshi weds Ved',
  },
  event: {
    eyebrow: 'Save The Date',
    dateDisplay: '22 January 2027, Friday',
    dateShort: '22 January 2027',
    city: 'Delhi',
    countdownTargetISO: '2027-01-22T20:00:00+05:30',
  },
  hosts: {
    blessingsLine: 'By the grace of the Almighty & blessings of our elders',
    introLine: 'Together with our families, we joyfully invite you to celebrate our union',
    note: 'Your Presence Is Our Joy',
  },
  family: {
    eyebrow: 'Hosted With Love',
    heading: 'Royal Invitation',
    grandmother: 'Smt. Bala Rustagi',
    grandfatherNote: 'w/o Late Sh. Roshan Lal Rustagi',
    brideParents: 'Smt. Sandhya Rustagi & Sh. Manu Rustagi',
    inviteText:
      'request the honour of your gracious presence to bless the wedding of their beloved granddaughter & daughter',
    groomParentsPrefix: 'S/o',
    groomParents: 'Smt. Manoj Kumari & Sh. Chandrika Gupta',
    compliments: 'With warm regards from the entire Rustagi & Gupta families',
  },
  rsvp: {
    heading: 'R.S.V.P.',
    phones: ['8580799610', '9882340496'],
  },
  ceremonies: [
    {
      num: '01',
      title: 'Barat Arrival',
      subtitle: 'The Royal Procession',
      dateDisplay: '22 January 2027, Friday',
      timeDisplay: '8:00 PM',
      dateISO: '2027-01-22T20:00:00+05:30',
      venueLine: 'Vivaan Banquet (Royal Hall), Karkardooma, Delhi',
    },
    {
      num: '02',
      title: 'Dinner',
      subtitle: 'An Evening of Royal Feast',
      dateDisplay: '22 January 2027, Friday',
      timeDisplay: '9:00 PM',
      dateISO: '2027-01-22T21:00:00+05:30',
      venueLine: 'Vivaan Banquet (Royal Hall), Karkardooma, Delhi',
    },
    {
      num: '03',
      title: 'Vidai',
      subtitle: 'Under a Starlit Farewell',
      dateDisplay: '22 January 2027, Friday',
      timeDisplay: 'Taaron ki chhaon mein',
      dateISO: '',
      venueLine: 'Vivaan Banquet (Royal Hall), Karkardooma, Delhi',
    },
  ],
  venue: {
    name: 'Vivaan Banquet (Royal Hall)',
    address: 'CBD Ground, Opp. Park Plaza, Karkardooma, Delhi',
    parkingNote: 'Complimentary valet parking available at the venue',
    mapQuery: 'Vivaan Banquet Royal Hall, CBD Ground, Opp. Park Plaza, Karkardooma, Delhi',
  },
  media: {
    heroVideoDesktop: './desktop_arti.webm',
    heroVideoDesktopMp4: './desktop_arti.mp4',
    heroVideoMobile: './mobile_arti.webm',
    heroVideoMobileMp4: './mobile_arti.mp4',
    introImage: './image1.jpg',
    bgMusicPrimary: './ganesh_mantra.mp3',
    bgMusicSecondary: './wedding_song.mp3',
    elephant: './assets/royal-elephant.webp',
    toran: './assets/royal-toran.webp',
    mandala: './assets/royal-mandala.webp',
    bell: './assets/royal-bell.webp',
    diya: './assets/royal-diya.webp',
  },
  footer: {
    blessing: 'Your blessings and warm presence will make this celebration truly unforgettable',
  },
};

export function formatPhone(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) {
    return {
      tel: `tel:+91${digits}`,
      label: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
    };
  }
  return { tel: `tel:+${digits}`, label: String(raw) };
}

export function buildGoogleCalendarUrl(event) {
  if (!event.dateISO) return '';
  const start = new Date(event.dateISO);
  if (Number.isNaN(start.getTime())) return '';
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const title = encodeURIComponent(
    `${event.title} — ${WEDDING.couple.bride} & ${WEDDING.couple.groom}`
  );
  const location = encodeURIComponent(
    event.venueLine || `${WEDDING.venue.name}, ${WEDDING.venue.address}`
  );
  const details = encodeURIComponent(event.subtitle || event.title);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${fmt(start)}/${fmt(end)}&details=${details}&location=${location}`;
}
