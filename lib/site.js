// All church details in one place. Change here, rebuild, upload.
export const SITE = {
  name: 'Grace Point Chapel',
  tagline: 'A Reformed Congregation',
  motto: 'Soli Deo Gloria',
  url: 'https://gracepointchapel.org',
  city: 'Camberwell, London',
  venue: 'Harry Caddick Community Centre',
  street: '63 Lilford Road',
  postcode: 'SE5 9HN',
  address: 'Harry Caddick Community Centre, 63 Lilford Road, Camberwell, London SE5 9HN',
  serviceDay: 'Sunday',
  serviceTime: '1:30 – 4:30 PM',
  phone: '+44 7393 103005',
  whatsapp: '447393103005',
  email: 'gracepointchapel@gmail.com',
  youtube: 'https://www.youtube.com/@GracePointChapel',
  youtubeHandle: '@GracePointChapel',
  channelId: 'UCtILuwrB5qGiGWw-8Y-XCPg',
  pastor: { name: 'Kennedy Ng’ang’a K.', title: 'Pastor', known: 'Ngash' },
  bank: { name: 'Grace Point Chapel', sort: '23-05-80', account: '58862096' },
  verse: { text: 'O come, let us worship and bow down: let us kneel before the LORD our maker.', ref: 'Psalm 95:6' },
};
export const MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(SITE.address);
export const MAP_EMBED = 'https://maps.google.com/maps?q=' + encodeURIComponent('63 Lilford Road, London SE5 9HN') + '&z=15&output=embed';
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const asset = (p) => (p && p.startsWith('/') && !p.startsWith('//') ? (process.env.NEXT_PUBLIC_REL ? p.slice(1) : BASE + p) : p);
