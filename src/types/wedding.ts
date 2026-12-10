export type ThemePresetId = 'champagne' | 'sage' | 'rose' | 'emerald';

export type CoverFrameId =
  | 'botanical-arch'
  | 'gold-line-arch'
  | 'editorial-typo'
  | 'songket-corner'
  | 'custom-image';

export type CoverBackgroundId =
  | 'cotton-paper'
  | 'minimalist-ivory'
  | 'sage-mist'
  | 'blush-silk'
  | 'midnight-emerald';

export type WaxSealColorId =
  | 'antique-gold'
  | 'sage-olive'
  | 'dusty-rose'
  | 'burgundy'
  | 'pearl-white';

export type InnerBorderId =
  | 'rattan-vine'
  | 'double-gold'
  | 'songket-lattice'
  | 'wildflower-fern'
  | 'clean-minimal';

export type AnimationStyleId =
  | 'envelope-unfold'
  | 'royal-doors'
  | 'botanical-breeze'
  | 'editorial-slide';

export type AmbientParticleId =
  | 'gold-dust'
  | 'rose-petals'
  | 'soft-snowfall'
  | 'none';

export type MusicTrackId =
  | 'piano-romance'
  | 'acoustic-guitar'
  | 'warm-cello'
  | 'malay-gambus'
  | 'custom-url';

export interface ScheduleItem {
  id: string;
  title: string;
  timeRange: string;
  note?: string;
}

export interface WeddingData {
  brideFullName: string;
  brideNickname: string;
  groomFullName: string;
  groomNickname: string;
  formalGreeting: string;
  invitationSubtext: string;
  brideParents: string;
  groomParents: string;
  ceremonyDate: string; // YYYY-MM-DD
  countdownTime: string; // HH:MM (24h)
  schedule: ScheduleItem[];
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
  wazeUrl: string;
  googleMapsEmbedUrl: string;
  theme: ThemePresetId;
  // Cover & Background Library customization
  coverFrame: CoverFrameId;
  coverBackground: CoverBackgroundId;
  customBgColor?: string;
  customCoverImage: string;
  waxSealColor: WaxSealColorId;
  coverSubtitle: string;
  coverMonogram: string;
  coverVenueTeaser: string;
  // Inner Stationery, Animation, Ambient Particles & Music
  innerBorder?: InnerBorderId;
  animationStyle?: AnimationStyleId;
  ambientParticle?: AmbientParticleId;
  musicTrack?: MusicTrackId;
  customMusicUrl?: string;
  // Optional PIN locks
  adminPin?: string;
  coupleRsvpPin?: string;
}

export interface RsvpWish {
  id: string;
  guestName: string;
  status: 'attending' | 'declined';
  guestCount: number;
  message: string;
  createdAt: string;
}

export const DEFAULT_WEDDING_DATA: WeddingData = {
  brideFullName: 'Nur Amira Sofia binti Ahmad Zaki',
  brideNickname: 'Amira',
  groomFullName: 'Muhammad Hakim Danial bin Ibrahim',
  groomNickname: 'Hakim',
  formalGreeting: 'Assalamualaikum Warahmatullahi Wabarakatuh',
  invitationSubtext:
    'With gratitude and joy, our families invite you to share in the blessing and celebration of the marriage of our beloved children',
  brideParents: 'Encik Ahmad Zaki bin Sulaiman & Puan Siti Aminah binti Yusof',
  groomParents: "Dato' Haji Ibrahim bin Mansor & Datin Hajah Norliza binti Karim",
  ceremonyDate: '2027-06-19',
  countdownTime: '09:30',
  schedule: [
    {
      id: 'akad',
      title: 'Akad Nikah Ceremony',
      timeRange: '09:30 AM – 11:00 AM',
      note: 'Solemnization & ring exchange at the Glass Conservatory',
    },
    {
      id: 'reception',
      title: 'Wedding Banquet & Reception',
      timeRange: '12:00 PM – 04:00 PM',
      note: 'Luncheon service, bersanding & family portraits',
    },
    {
      id: 'cake',
      title: 'Evening Tea & Cake Cutting',
      timeRange: '02:30 PM – 03:30 PM',
      note: 'Garden terrace acoustic serenade',
    },
  ],
  venueName: 'Glasshouse Seputeh',
  venueAddress: '17, Lorong Syed Putra Kiri, Taman Seputeh, 50460 Kuala Lumpur',
  googleMapsUrl: 'https://maps.google.com/?q=Glasshouse+Seputeh+Kuala+Lumpur',
  wazeUrl: 'https://waze.com/ul?q=Glasshouse+Seputeh+Kuala+Lumpur&navigate=yes',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Glasshouse%20Seputeh%20Kuala%20Lumpur&t=&z=15&ie=UTF8&iwloc=&output=embed',
  theme: 'champagne',
  coverFrame: 'botanical-arch',
  coverBackground: 'cotton-paper',
  customBgColor: '',
  customCoverImage: '',
  waxSealColor: 'antique-gold',
  coverSubtitle: 'Walimatulurus',
  coverMonogram: 'A & H',
  coverVenueTeaser: 'Glasshouse Seputeh · Kuala Lumpur',
  innerBorder: 'rattan-vine',
  animationStyle: 'envelope-unfold',
  ambientParticle: 'gold-dust',
  musicTrack: 'piano-romance',
  customMusicUrl: '',
  adminPin: '1234',
  coupleRsvpPin: '',
};

export const INITIAL_WISHES: RsvpWish[] = [
  {
    id: 'seed-1',
    guestName: 'Farah & Amirul',
    status: 'attending',
    guestCount: 2,
    message:
      'Barakallahu lakuma! Wishing you both a lifetime of tenderness, laughter, and shared blessings.',
    createdAt: '2026-12-07T09:15:00.000Z',
  },
  {
    id: 'seed-2',
    guestName: 'Dr. Hajah Aminah',
    status: 'attending',
    guestCount: 3,
    message:
      'May your home always be filled with peace, grace, and enduring affection. Counting down the days!',
    createdAt: '2026-12-08T14:20:00.000Z',
  },
  {
    id: 'seed-3',
    guestName: 'Daniel & Mei Ling',
    status: 'declined',
    guestCount: 1,
    message:
      'Sending our warmest congratulations from Melbourne. Wishing Amira & Hakim an unforgettable celebration.',
    createdAt: '2026-12-09T04:00:00.000Z',
  },
];
