/**
 * ============================================================
 * THE WALL — Master Content Configuration
 * ============================================================
 * Edit any hero text, footer copy, Hashim's letter, or
 * wall guidelines in this single file.
 */

export const WALL_CONTENT = {
  hero: {
    title: 'THE WALL',
    batchBadge: '’23',
    tagline: '“Say anything. Leave something behind.”',
    subtitle:
      '“A space for our random thoughts, unfiltered confessions, favourite memories, inside jokes, and everything we might want to remember.”',
    ctaLabel: 'Leave a note',
  },

  letter: {
    cardTitle: 'A note from Hashim',
    cardTeaser: '“Hey batchmates, I built this little space so we’d have a place...”',
    cardCta: 'Read letter →',
    modalTitle: 'A note from Hashim',
    greeting: 'Hey batchmates,',
    paragraphs: [
      'I built this little space so we’d have a place to leave behind all the random thoughts, late-night memories, inside jokes, and things we never got around to saying out loud.',
      'No sign-ups, no algorithms, just pick a sticky note, choose whether to put your name on it or stay completely anonymous, and pin it to the wall.',
      'Years from now, I hope coming back and reading this feels like walking past our old Uni days one more time.',
    ],
    signOff: '— #im',
  },

  guidelines: {
    cardTitle: 'Wall Guidelines',
    cardBullets: ['Be kind & respectful', 'No private info', 'Flag anything off'],
    cardCta: 'Read rules →',
    modalTitle: 'Wall Guidelines',
    intro: 'A few simple house rules to keep this wall welcoming for everyone:',
    rules: [
      {
        title: 'Be kind & respectful.',
        description:
          'Jokes and teasing are fine, but no harassment, hate speech, or targeted bullying.',
      },
      {
        title: 'Protect privacy.',
        description:
          'Never post someone’s phone number, address, or private personal info.',
      },
      {
        title: 'No spam or promos.',
        description:
          'Keep the wall for genuine batch memories, confessions, and shoutouts.',
      },
      {
        title: 'See something off?',
        description:
          'Tap the small flag icon on any note to send it to moderation.',
      },
    ],
  },

  footer: {
    quote: '“Made with memories, for the people who made them.”',
    creditPrefix: 'Put together by',
    authorName: 'Hashim Malik',
    authorUrl: 'https://hashimmalik.in',
    creditSuffix: '· One wall. A thousand thoughts.',
  },

  decor: {
    polaroidLeft: 'good old days',
    polaroidRight: 'chai breaks',
    polaroidBottomRight: 'attendance?',
  },
} as const;
