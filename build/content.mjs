// Every word on the site, in both languages.
//
// Nothing here is typed by visitors and nothing here comes from the stage
// door — this is the furniture of the site. What Cayden edits in the panel
// (show title, dates, prices, the record) is the same in both languages and
// is filled in at runtime by script.js.
//
// Maltese by Claude, and it wants a native eye over it before it is trusted.

export const SITE = {
  name: 'C Dramatics',
  tagline: 'Fejn il-Ħolm, Isir Realtà',
  email: 'cdramaticsmalta@gmail.com',
  author: 'Cayden Scicluna',
  social: [
    ['facebook', 'https://www.facebook.com/profile.php?id=61597353295343', 'Facebook'],
    ['instagram', 'https://www.instagram.com/cdramatics.official/', 'Instagram'],
    ['tiktok', 'https://www.tiktok.com/@c.dramatics', 'TikTok'],
    ['youtube', 'https://www.youtube.com/@C-Dramatics', 'YouTube']
  ]
};

export const PAGES = ['index', 'about', 'plan', 'record', 'join', 'cast', 'crew', 'contact', 'privacy', 'confirm', 'bye'];

export const T = {
  en: {
    code: 'en', other: 'mt', otherName: 'Malti', thisName: 'English',
    dir: '',

    skip: 'Skip to content',
    menu: 'Menu',
    switchTo: 'Aqra bil-Malti',
    langLabel: 'Language',

    nav: {
      index: 'Home', about: 'About', plan: 'The plan',
      record: 'The record', join: 'Join us', contact: 'Contact'
    },

    title: {
      index: 'C Dramatics — a new amateur theatre company in Malta',
      about: 'Who we are — C Dramatics',
      plan: 'The road to opening night — C Dramatics',
      record: 'The record — C Dramatics',
      join: 'Join us — C Dramatics',
      cast: 'Register as cast — C Dramatics',
      crew: 'Register as crew — C Dramatics',
      contact: 'Contact — C Dramatics',
      privacy: 'Privacy — C Dramatics',
      confirm: 'Confirming your email — C Dramatics',
      bye: 'Leaving the list — C Dramatics'
    },

    desc: {
      index: 'C Dramatics is a new amateur theatre company in Malta. Our first show opens in December 2027, and we are looking for people to put it on.',
      about: 'A new amateur theatre company in Malta, started in 2026, working towards a first show in December 2027.',
      plan: 'Six steps between a name on a page and a house full of people: finding members, choosing the play, casting, rehearsing, building, and opening night.',
      record: 'Every show C Dramatics puts on, kept here afterwards with the photographs.',
      join: 'No experience needed. Tell us what you would like to try, on stage or behind it, and we will be in touch.',
      cast: 'Register to audition for our first production. No experience needed, and nothing to prepare.',
      crew: 'Register to work behind the show: lighting, sound, set, costume, props, stage management or front of house.',
      contact: 'How to reach C Dramatics, and where to follow what we are doing.',
      privacy: 'What this website does with the few details you give it, and how to get them back or removed.',
      confirm: 'Confirming your email address for the C Dramatics mailing list.',
      bye: 'Removing your email address from the C Dramatics mailing list.'
    },

    ogDesc: 'Fejn il-Ħolm, Isir Realtà — a new amateur theatre company. First curtain, December 2027.',
    logoAlt: 'The comedy and tragedy masks of the C Dramatics emblem, one gold and one blue.',

    hero: {
      en: 'Where dreams become reality',
      blurb: ['A new amateur theatre company in ', '. Comedy, tragedy, and everything that happens between the two.'],
      date: 'First curtain, December 2027',
      datePre: 'First curtain, ',
      join: 'Join the company',
      plan: 'See the plan'
    },

    show: {
      h: 'Our first show',
      sub: 'We have a date. The play, the cast and the crew are all still to come, and that is the whole invitation.',
      kicker: 'Our first production',
      title: 'Title to be announced',
      by: 'To be announced',
      note: 'We are reading widely and arguing happily about what our first play should be. Whatever wins, it will be cast from whoever walks through the door between now and then.',
      month: 'December', day: 'TBC', year: '2027',
      venue: 'Venue', curtain: 'Curtain', auditions: 'Auditions',
      tbc: 'To be confirmed',
      cta: 'Be part of it',
      nightH: 'The night itself',
      dates: 'Dates',
      countDays: ' days to opening night.',
      countDay: ' day to opening night.',
      countTonight: 'Tonight.'
    },

    box: {
      h: 'Box office',
      status: 'Tickets are not on sale yet.',
      onSale: 'On sale', price: 'Prices', tba: 'To be announced',
      buy: 'Buy tickets', tell: 'Tell me when they go on sale'
    },

    about: {
      h: 'Who we are',
      lede: ['C Dramatics is new. We started in ', ' with a handful of people, a name we like, and a date to work towards.'],
      p2: 'Between here and that first curtain there is a play to choose, a company to cast, a set to build and a great deal to learn. Most of us have not done this before, which is rather the point of starting a company rather than joining one.',
      p3: 'Nobody is paid. Everyone is welcome — on stage, backstage, or in the audience when we finally get there.',
      stand: 'A company being built from nothing, in public, by people who mostly have not done this before.',
      glanceH: 'At a glance',
      more: 'More about us \u2192',
      started: 'Started', firstShow: 'First show', members: 'Members',
      membersV: 'A handful, and growing'
    },

    plan: {
      h: 'The road to opening night',
      sub: 'Six steps between a name on a page and a house full of people.',
      more: 'The whole road \u2192',
      steps: [
        ['Now', 'Finding our people', 'Open evenings, play readings and a lot of tea. No experience asked for and nothing to prepare.'],
        ['Early 2027', 'Choosing the play', 'Shortlist, read it aloud, check what the rights cost and whether we can actually stage it.'],
        ['Spring 2027', 'Auditions and casting', 'Open to anyone. We read from the script in the room, then post the cast list within the week.'],
        ['Summer 2027', 'Rehearsals begin', 'Blocking, lines, and the long honest middle where it stops being an idea and starts being a play.'],
        ['Autumn 2027', 'Build and tech', 'Set construction, the get-in, lighting plot, costume fittings and a tech weekend nobody forgets.'],
        ['December 2027', 'Opening night', 'House lights down. Everything above was for this.']
      ]
    },

    record: {
      h: 'The record',
      sub: 'Every show we put on, kept here afterwards with the photographs.',
      none: 'Nothing to show yet. Our first production opens in December 2027, and this is where it will live once the set is struck.'
    },

    join: {
      h: 'We are casting our first company',
      p: 'You do not need experience, a drama school or a monologue ready. You need a free evening and the nerve to walk in. Tell us what you would like to try — or that you have no idea, which is also a fine answer.',
      name: 'Your name',
      contact: 'Email or phone',
      what: 'What would you like to try?',
      opts: ['Not sure yet, tell me more', 'On stage', 'Backstage', 'Front of house', 'Anything that needs doing'],
      note: 'Anything we should know',
      hint: 'Nights you cannot do, access needs, never been on a stage in your life — all useful, none of it a problem.',
      trap: 'Leave this empty',
      send: 'Send',
      sending: 'Sending…',
      seePlan: 'See the plan',
      needName: 'Add your name, so we know who we are replying to.',
      needContact: 'Add an email address or a phone number, or we cannot answer you.',
      sent: 'Sent — thank you. We will be in touch at ',
      tooSoon: 'That one is already on its way. Give it a moment before sending another.',
      privacyNote: 'We keep what you send so we can reply, and nothing else. ',
      privacyLink: 'What we do with it'
    },

    sub: {
      h: 'Be the first to know',
      p: 'We will write when the play is chosen, when auditions open, and when tickets go on sale. Nothing else, and never often.',
      name: 'First name',
      email: 'Email',
      consent: 'Yes, email me about C Dramatics.',
      trap: 'Leave this empty',
      send: 'Keep me posted',
      sending: 'Signing you up…',
      needEmail: 'We need an email address to write to.',
      badEmail: 'That does not look like an email address.',
      needConsent: 'Tick the box and we can add you.',
      done: 'Almost there \u2014 check your email and press the link to confirm.',
      tooSoon: 'You are already on your way onto the list. Give it a moment.',
      small: 'One click to leave, any time. '
    },

    joinPage: {
      stand: 'Two ways in. Neither needs a drama school.',
      castH: 'On stage',
      castP: 'Acting, singing, moving, standing very still and being lit. No experience asked for \u2014 our first company is being built from people who have mostly never done this.',
      castCta: 'Register as cast \u2192',
      crewH: 'Behind it',
      crewP: 'Lighting, sound, set, costume, props, stage management, front of house. If you can hold a drill, run a desk, sew a hem or keep a list, there is a job here.',
      crewCta: 'Register as crew \u2192',
      open: 'Registrations open indefinitely',
      backToChoice: '\u2190 Both routes',
      elseH: 'Neither of those?',
      elseP: 'Anything else at all \u2014 a question, an offer of a hall, or you simply want to come and watch \u2014 goes through the contact page, and we read every one.',
      elseCta: 'Ask us anything \u2192',

      formCastH: 'Tell us about yourself',
      formCrewH: 'Tell us about yourself',
      required: 'Fields marked with an asterisk (*) are required.',

      first: 'First name', last: 'Surname',
      email: 'Email address', dob: 'Date of birth',
      phone: 'Contact number', phoneCode: 'Country',
      exp: 'Experience', expCast: ['Never been on a stage', 'School or youth theatre', 'Some amateur work', 'A good deal of it'],
      spec: 'What you would like to do',
      specCrew: ['Not sure yet, tell me more', 'Lighting', 'Sound', 'Set building', 'Costume', 'Props', 'Stage management', 'Front of house', 'Something else'],
      other: 'Other speciality',
      about: 'Tell us about yourself',
      aboutHintCast: 'What draws you to it, anything you have done before, nights you cannot do, access needs. None of it counts against you.',
      aboutHintCrew: 'What you have worked on, what you are good at, what you would like to learn.',
      cv: 'CV or portfolio document',
      cvHint: 'Optional. PDF, up to 3 MB.',
      portfolio: 'Portfolio or showreel link',
      under18: 'I am under 18',
      under18Note: 'If you are under 18 we will ask a parent or guardian to confirm before anything else happens.',
      agreePrivacy: 'I have read how you handle my details.',
      agreeNews: 'Email me about auditions, performances and tickets.',
      disclaimer: 'Registering does not guarantee a part or a place. Casting and crewing decisions are made for each production. Nobody at C Dramatics is paid, including us.',
      agreeTerms: 'I understand that registering is not an offer of a part.',
      submitCast: 'Register as cast',
      submitCrew: 'Register as crew',
      sending: 'Sending\u2026',
      needFirst: 'We need a first name.',
      needLast: 'We need a surname.',
      needEmail: 'We need an email address to reply to.',
      badEmail: 'That does not look like an email address.',
      needPrivacy: 'Please tick to say you have read how we handle your details.',
      needTerms: 'Please tick the last box to continue.',
      cvTooBig: 'That file is over 3 MB. Send a smaller one, or leave it out and email it to us later.',
      cvWrongType: 'That needs to be a PDF.',
      sent: 'Thank you. We have you down, and we will be in touch.',
      tooSoon: 'That one is already on its way. Give it a moment.',
      failed: 'That did not go through. Email us instead and we will add you by hand.'
    },

    contactForm: {
      stand: 'A proposal, a question, or somewhere we could rehearse \u2014 all welcome.',
      h: 'Get in touch',
      first: 'First name', last: 'Surname',
      email: 'Email address', phone: 'Contact number',
      org: 'Company or organisation',
      nature: 'What is it about',
      natures: ['Choose one', 'Joining the company', 'A venue or rehearsal space', 'Working together', 'Press or media', 'Tickets', 'Something else'],
      subject: 'Subject',
      message: 'Your message',
      agreePrivacy: 'I have read how you handle my details.',
      agreeNews: 'Email me about auditions, performances and tickets.',
      send: 'Send enquiry',
      sending: 'Sending\u2026',
      needMessage: 'Write us a line and we will answer it.',
      needSubject: 'Give it a subject so we know what it is about.',
      sent: 'Sent. We read everything and reply within a week.',
      failed: 'That did not go through. Email us directly at '
    },

    consent: {
      h: 'Before you read on',
      p: 'This site sets nothing on your device and counts nobody. The one outside thing it does is fetch its typefaces from Google, which lets Google see that your browser asked for them. You can say no and the page will use the ones already on your device.',
      accept: 'Allow the typefaces',
      decline: 'Use my own',
      manage: 'What is this?',
      more: 'Nothing else is loaded from anywhere else: no analytics, no advertising, no tracking of any kind. Your choice is remembered in this browser alone and you can change it at the bottom of any page.',
      change: 'Cookies and fonts',
      onNow: 'Typefaces are being loaded from Google.',
      offNow: 'Typefaces are coming from your own device.'
    },

    mail: {
      checkH: 'Check your email',
      checkP: 'We have sent a message to the address you gave. Open it and press the link inside, and you are on the list. If it is not there in a few minutes, look in your spam folder.',
      confirmSubject: 'Confirm your email for C Dramatics',
      confirmLine: 'Press the link below and we will keep you posted about auditions, performances and tickets.',
      confirmBtn: 'Yes, keep me posted',
      confirmIgnore: 'If you did not ask for this, ignore this email and nothing happens. Your address will not be used.',
      okH: 'You are on the list',
      okP: 'Thank you. We will write when the play is chosen, when auditions open, and when tickets go on sale. Nothing else.',
      badH: 'That link did not work',
      badP: 'It may have already been used, or it may have expired. Sign up again and we will send a fresh one.',
      goneH: 'You are off the list',
      goneP: 'We will not email you about C Dramatics again. If that was a mistake, you can sign up again any time.',
      goneAlready: 'That address was not on the list, so there was nothing to remove.',
      unsubLine: 'You are getting this because you asked us to keep you posted.',
      unsubLink: 'Take me off the list',
      home: 'Back to the site \u2192'
    },

    contact: {
      h: 'Find us',
      emailH: 'Email',
      emailSmall: 'We read everything and reply within a week.',
      followH: 'Follow',
      followSmall: 'Rehearsal photographs, open evenings and the occasional bad pun.'
    },

    foot: {
      explore: 'Explore',
      involved: 'Get involved',
      touch: 'Get in touch',
      joinUs: 'Join the company',
      newsletter: 'Keep me posted',
      privacy: 'Privacy',
      by: 'Website by ',
      rights: 'C Dramatics'
    },

    privacy: {
      h: 'Privacy Policy',
      updated: 'Last updated 31 December 2026',
      intro: 'This policy explains what C Dramatics does with the details you give this website, who can see them, how long they are kept, and how to get them back or removed. It is written in plain language on purpose.',
      contentsH: 'On this page',
      secs: [
        { h: 'Who we are',
          ps: ['C Dramatics is an amateur theatre company in Malta. We decide what happens to the details collected through this website, which in data protection law makes us the controller of them.',
               'There is no company behind us and nobody is paid. You can reach us at the address at the end of this page.'] },
        { h: 'What we collect',
          ps: ['Only what you type into one of the four forms. There is no account to create, and nothing is collected from you just for reading the site.'],
          table: { head: ['Form', 'What we ask for', 'Why'],
            rows: [
              ['Keep me posted', 'First name, email address', 'To write to you about auditions, performances and tickets'],
              ['Register as cast', 'Name, email address, date of birth, phone number, stage experience, anything you add', 'To consider you for a part and to contact you about auditions'],
              ['Register as crew', 'The same, plus what you would like to do and, if you attach one, a CV and a portfolio link', 'To consider you for a role behind the show'],
              ['Contact', 'Name, email address, phone number, organisation, what your message is about, your message', 'To answer you']
            ] },
          after: ['Both registration forms ask whether you are under 18. If you are, we will ask a parent or guardian to confirm before anything else happens.'] },
        { h: 'The mailing list',
          ps: ['Giving us your address does not put you on the list. We send one message to that address with a link in it, and you are on the list only once you press that link. If you never press it, nothing more is sent and the half-finished signup is deleted.',
               'Every newsletter carries a link at the bottom that takes you off the list in one press \u2014 no account, no form, no reply needed. The moment you press it, your name and address are deleted rather than marked inactive.',
               'We write about auditions, performances and tickets, and about nothing else. We never let anybody else write to you.'] },
        { h: 'Why we are allowed to hold it',
          ps: ['Because you chose to give it to us, and we use it only for the thing you gave it for. In the GDPR that is consent.',
               'You can take that consent back at any time by writing to us. It does not affect anything done before you did.'] },
        { h: 'Who else sees it',
          ps: ['Only the people running C Dramatics, and three services that act on our instructions and nobody else\u2019s:'],
          table: { head: ['Service', 'What it does', 'Where'],
            rows: [
              ['Cloudflare', 'Hosts the website and stores what the forms collect', 'Servers worldwide, including inside the EU'],
              ['Google (Gmail)', 'Receives a copy of each form submission by email', 'Google\u2019s servers'],
              ['Resend', 'Sends the confirmation message and the newsletter to you', 'Servers in the EU and the United States']
            ] },
          after: ['We do not sell your details, swap them, or pass them to anyone for their own use.'] },
        { h: 'How long we keep it',
          ps: [],
          table: { head: ['What', 'How long'],
            rows: [
              ['A signup nobody confirmed', 'Deleted, and never written to again'],
              ['News signups', 'Until you press the unsubscribe link, or ask us'],
              ['Cast and crew registrations', 'Until you ask us to remove them, or until they are plainly out of date'],
              ['CVs', 'With the registration they came with'],
              ['Contact enquiries', 'Until the matter is finished and a reasonable time after']
            ] } },
        { h: 'Cookies and what is stored in your browser',
          ps: ['This site sets no cookies. It has no analytics, no advertising and no third-party scripts watching you read.',
               'It stores exactly one thing in your browser, and only once you have answered the banner:'],
          table: { head: ['Name', 'What it is for', 'How long'],
            rows: [['cd-fonts', 'Remembers whether you allowed the typefaces to be fetched from Google', 'Until you clear your browser storage']] },
          after: ['That is browser storage rather than a cookie, which means it is never sent to us or to anyone else \u2014 it stays on your device.',
                  'The one request this page makes outside Cloudflare is for its typefaces, which come from Google Fonts. Fetching them lets Google see that your browser asked. That is what the banner is asking about, and if you decline, the request is never made and the page uses the typefaces already on your device. You can change your answer from \u201cCookies and fonts\u201d at the bottom of any page.'] },
        { h: 'Your rights',
          ps: ['Malta follows the GDPR, so you can ask us to:'],
          list: ['give you a copy of everything we hold about you',
                 'correct anything that is wrong',
                 'delete it',
                 'stop using it while a question about it is sorted out',
                 'hand it to you in a form you can take elsewhere',
                 'stop using it altogether'],
          after: ['Write to the address below. We will do it as soon as we can, and within a month at the very latest. It costs you nothing.',
                  'If you think we have handled your details badly, you can complain to the Information and Data Protection Commissioner in Malta at idpc.org.mt.'] },
        { h: 'Changes to this policy',
          ps: ['If we start collecting something new, or use what we have for something different, we will change this page and move the date at the top. We will not quietly start doing something this page says we do not.'] },
        { h: 'How to contact us',
          ps: ['By email, at the address below. It is read by the people running the company and nobody else.'] }
      ],
      notLawyer: 'Written in plain language rather than legal language. If anything here is unclear, ask us and we will explain it.'
    }
  },

  mt: {
    code: 'mt', other: 'en', otherName: 'English', thisName: 'Malti',
    dir: 'mt/',

    skip: 'Aqbeż għall-kontenut',
    menu: 'Menu',
    switchTo: 'Read in English',
    langLabel: 'Lingwa',

    nav: {
      index: 'Daħla', about: 'Min aħna', plan: 'Il-pjan',
      record: 'L-arkivju', join: 'Ingħaqad magħna', contact: 'Ikkuntattjana'
    },

    title: {
      index: 'C Dramatics — kumpanija teatrali ġdida f\u2019Malta',
      about: 'Min aħna — C Dramatics',
      plan: 'It-triq lejn il-lejl tal-ftuħ — C Dramatics',
      record: 'L-arkivju — C Dramatics',
      join: 'Ingħaqad magħna — C Dramatics',
      cast: 'Irreġistra bħala attur — C Dramatics',
      crew: 'Irreġistra bħala ħaddiem — C Dramatics',
      contact: 'Ikkuntattjana — C Dramatics',
      privacy: 'Privatezza — C Dramatics',
      confirm: 'Qed nikkonfermaw l-email tiegħek — C Dramatics',
      bye: 'Ħruġ mil-lista — C Dramatics'
    },

    desc: {
      index: 'C Dramatics hija kumpanija teatrali dilettanti ġdida f\u2019Malta. L-ewwel spettaklu tagħna jiftaħ f\u2019Diċembru 2027, u qed infittxu nies biex itellgħuh magħna.',
      about: 'Kumpanija teatrali dilettanti ġdida f\u2019Malta, mibdija fl-2026, taħdem lejn l-ewwel spettaklu f\u2019Diċembru 2027.',
      plan: 'Sitt passi bejn isem fuq paġna u sala mimlija nies: insibu l-membri, nagħżlu d-dramm, l-awdizzjonijiet, il-provi, il-bini, u l-lejl tal-ftuħ.',
      record: 'Kull spettaklu li ntellgħu, miżmum hawn wara, bir-ritratti.',
      join: 'M\u2019hemmx bżonn esperjenza. Għidilna x\u2019tixtieq tipprova, fuq il-palk jew warajh, u nersqu lejk.',
      cast: 'Irreġistra għall-awdizzjonijiet tal-ewwel produzzjoni tagħna. M\u2019hemmx bżonn esperjenza, u xejn x\u2019tipprepara.',
      crew: 'Irreġistra biex taħdem wara l-ispettaklu: dawl, ħoss, sett, kostumi, props, immaniġġjar tal-palk jew mal-udjenza.',
      contact: 'Kif tilħaqna, u fejn issegwi dak li qed nagħmlu.',
      privacy: 'X\u2019jagħmel dan is-sit bid-dettalji ftit li tagħtih, u kif terġa\u2019 tiksibhom jew tneħħihom.',
      confirm: 'Qed nikkonfermaw l-indirizz tal-email tiegħek għal-lista ta\u2019 C Dramatics.',
      bye: 'Qed inneħħu l-indirizz tal-email tiegħek mil-lista ta\u2019 C Dramatics.'
    },

    ogDesc: 'Fejn il-Ħolm, Isir Realtà — kumpanija teatrali dilettanti ġdida. L-ewwel siparju, Diċembru 2027.',
    logoAlt: 'Il-maskri tal-kummiedja u t-traġedja tal-emblema ta\u2019 C Dramatics, waħda deheb u l-oħra blu.',

    hero: {
      en: 'Where dreams become reality',
      blurb: ['Kumpanija teatrali dilettanti ġdida f\u2019', '. Kummiedja, traġedja, u kull ma jiġri bejniethom.'],
      date: 'L-ewwel siparju, Diċembru 2027',
      datePre: 'L-ewwel siparju, ',
      join: 'Ingħaqad mal-kumpanija',
      plan: 'Ara l-pjan'
    },

    show: {
      h: 'L-ewwel spettaklu tagħna',
      sub: 'Għandna d-data. Id-dramm, l-atturi u l-ħaddiema għadhom kollha ġejjin, u dik hija l-istedina kollha.',
      kicker: 'L-ewwel produzzjoni tagħna',
      title: 'It-titlu għad irid jitħabbar',
      by: 'Għad irid jitħabbar',
      note: 'Qed naqraw ħafna u nitlewmu bil-gost dwar liema għandu jkun l-ewwel dramm tagħna. Ikun xi jkun, se jittella\u2019 minn kull min jidħol minn dik il-bieb minn issa sa dakinhar.',
      month: 'Diċembru', day: 'TBC', year: '2027',
      venue: 'Post', curtain: 'Siparju', auditions: 'Awdizzjonijiet',
      tbc: 'Għad irid jiġi kkonfermat',
      cta: 'Kun parti minnu',
      nightH: 'Il-lejl innifsu',
      dates: 'Dati',
      countDays: ' ġurnata sal-lejl tal-ftuħ.',
      countDay: ' ġurnata sal-lejl tal-ftuħ.',
      countTonight: 'Illejla.'
    },

    box: {
      h: 'Biljetti',
      status: 'Il-biljetti għadhom mhumiex għall-bejgħ.',
      onSale: 'Jinbiegħu', price: 'Prezzijiet', tba: 'Għad irid jitħabbar',
      buy: 'Ixtri l-biljetti', tell: 'Għidli meta jinbiegħu'
    },

    about: {
      h: 'Min aħna',
      lede: ['C Dramatics hija ġdida. Bdejna fl-', ' bi ftit nies, isem li għoġobna, u data x\u2019naħdmu lejha.'],
      p2: 'Bejn hawn u dak l-ewwel siparju hemm dramm x\u2019nagħżlu, kumpanija x\u2019nibnu, sett x\u2019intellgħu u ħafna x\u2019nitgħallmu. Ħafna minna qatt ma għamlu dan qabel, u dik hija proprju r-raġuni għaliex tibda kumpanija minflok tissieħeb f\u2019waħda.',
      p3: 'Ħadd mhu mħallas. Kulħadd huwa milqugħ — fuq il-palk, wara l-palk, jew fl-udjenza meta fl-aħħar naslu hemm.',
      stand: 'Kumpanija li qed tinbena mix-xejn, quddiem kulħadd, minn nies li fil-biċċa l-kbira qatt ma għamlu dan qabel.',
      glanceH: 'F\u2019daqqa t\u2019għajn',
      more: 'Aktar dwarna \u2192',
      started: 'Bdejna', firstShow: 'L-ewwel spettaklu', members: 'Membri',
      membersV: 'Ftit, u qed jiżdiedu'
    },

    plan: {
      h: 'It-triq lejn il-lejl tal-ftuħ',
      sub: 'Sitt passi bejn isem fuq paġna u sala mimlija nies.',
      more: 'It-triq kollha \u2192',
      steps: [
        ['Issa', 'Insibu n-nies tagħna', 'Laqgħat miftuħa, qari ta\u2019 drammi u ħafna te. Ma nitolbu l-ebda esperjenza u m\u2019hemm xejn x\u2019tipprepara.'],
        ['Kmieni fl-2027', 'Nagħżlu d-dramm', 'Lista qasira, naqrawh b\u2019leħen għoli, naraw kemm jiswew id-drittijiet u jekk nifilħux intellgħuh.'],
        ['Rebbiegħa 2027', 'Awdizzjonijiet u għażla', 'Miftuħa għal kulħadd. Naqraw mill-iskritt fil-kamra, imbagħad intellgħu l-lista fi żmien ġimgħa.'],
        ['Sajf 2027', 'Jibdew il-provi', 'Il-movimenti, il-kliem, u n-nofs twil u onest fejn tieqaf tkun idea u tibda tkun dramm.'],
        ['Ħarifa 2027', 'Bini u teknika', 'Bini tas-sett, id-dħul fit-teatru, id-dawl, il-kostumi u tmiem ġimgħa teknika li ħadd ma jinsa.'],
        ['Diċembru 2027', 'Il-lejl tal-ftuħ', 'Jintfew id-dwal tas-sala. Kull ma hemm fuq kien għal dan.']
      ]
    },

    record: {
      h: 'L-arkivju',
      sub: 'Kull spettaklu li ntellgħu, miżmum hawn wara, bir-ritratti.',
      none: 'Għad m\u2019hemm xejn x\u2019nuru. L-ewwel produzzjoni tagħna tiftaħ f\u2019Diċembru 2027, u hawn hu fejn se tgħix ladarba jinżel is-sett.'
    },

    join: {
      h: 'Qed nagħżlu l-ewwel kumpanija tagħna',
      p: 'M\u2019għandekx bżonn esperjenza, skola tad-drama jew monologu lest. Għandek bżonn lejla libera u l-kuraġġ li tidħol. Għidilna x\u2019tixtieq tipprova — jew li m\u2019għandek l-ebda idea, li hija wkoll tweġiba tajba.',
      name: 'Ismek',
      contact: 'Email jew telefon',
      what: 'X\u2019tixtieq tipprova?',
      opts: ['Għadni ma nafx, għidli aktar', 'Fuq il-palk', 'Wara l-palk', 'Mal-udjenza', 'Kull ma jkun hemm bżonn'],
      note: 'Xi ħaġa li għandna nkunu nafu',
      hint: 'Iljieli li ma tistax, bżonnijiet ta\u2019 aċċess, qatt ma tlajt fuq palk f\u2019ħajtek — kollox utli, xejn minnu mhu problema.',
      trap: 'Ħalli dan vojt',
      send: 'Ibgħat',
      sending: 'Qed jintbagħat…',
      seePlan: 'Ara l-pjan',
      needName: 'Żid ismek, biex inkunu nafu lil min qed inweġbu.',
      needContact: 'Żid indirizz tal-email jew numru tat-telefon, inkella ma nistgħux inweġbuk.',
      sent: 'Intbagħat — grazzi. Nersqu lejk fuq ',
      tooSoon: 'Dak diġà fi triqtu. Agħtih ftit ħin qabel tibgħat ieħor.',
      privacyNote: 'Inżommu dak li tibgħat biex inweġbuk, u xejn aktar. ',
      privacyLink: 'X\u2019nagħmlu bih'
    },

    sub: {
      h: 'Kun l-ewwel li tkun taf',
      p: 'Niktbulek meta jintgħażel id-dramm, meta jinfetħu l-awdizzjonijiet, u meta jinbiegħu l-biljetti. Xejn aktar, u qatt ta\u2019 spiss.',
      name: 'L-ewwel isem',
      email: 'Email',
      consent: 'Iva, ibagħtuli email dwar C Dramatics.',
      trap: 'Ħalli dan vojt',
      send: 'Żommni infurmat',
      sending: 'Qed inniżżluk…',
      needEmail: 'Għandna bżonn indirizz tal-email biex niktbulek.',
      badEmail: 'Dak ma jidhirx qisu indirizz tal-email.',
      needConsent: 'Immarka l-kaxxa u nkunu nistgħu nżiduk.',
      done: 'Kważi lest \u2014 iċċekkja l-email tiegħek u agħfas il-link biex tikkonferma.',
      tooSoon: 'Diġà qed tiddaħħal fil-lista. Agħtih ftit ħin.',
      small: 'Toħroġ b\u2019klikk waħda, meta trid. '
    },

    joinPage: {
      stand: 'Żewġ toroq \u2019l ġewwa. L-ebda waħda ma teħtieġ skola tad-drama.',
      castH: 'Fuq il-palk',
      castP: 'Reċtar, kant, moviment, u li toqgħod wieqaf fis-skiet taħt id-dawl. Ma nitolbu l-ebda esperjenza \u2014 l-ewwel kumpanija tagħna qed tinbena minn nies li fil-biċċa l-kbira qatt ma għamlu dan.',
      castCta: 'Irreġistra bħala attur \u2192',
      crewH: 'Wara l-palk',
      crewP: 'Dawl, ħoss, sett, kostumi, props, immaniġġjar tal-palk, udjenza. Jekk taf iżżomm trapan, tmexxi desk, tħit tarf jew iżżomm lista, hemm xogħol għalik.',
      crewCta: 'Irreġistra bħala ħaddiem \u2192',
      open: 'Ir-reġistrazzjonijiet miftuħa bla limitu ta\u2019 żmien',
      backToChoice: '\u2190 Iż-żewġ toroq',
      elseH: 'La waħda u lanqas l-oħra?',
      elseP: 'Kull ħaġa oħra \u2014 mistoqsija, offerta ta\u2019 sala, jew sempliċement tixtieq tiġi tara \u2014 tgħaddi mill-paġna tal-kuntatt, u naqraw kull waħda.',
      elseCta: 'Staqsina kull ma trid \u2192',

      formCastH: 'Għidilna dwarek',
      formCrewH: 'Għidilna dwarek',
      required: 'Il-kaxxi mmarkati b\u2019asterisk (*) huma meħtieġa.',

      first: 'Isem', last: 'Kunjom',
      email: 'Indirizz tal-email', dob: 'Data tat-twelid',
      phone: 'Numru tat-telefon', phoneCode: 'Pajjiż',
      exp: 'Esperjenza', expCast: ['Qatt ma tlajt fuq palk', 'Teatru tal-iskola jew taż-żgħażagħ', 'Ftit xogħol dilettanti', 'Ħafna minnu'],
      spec: 'X\u2019tixtieq tagħmel',
      specCrew: ['Għadni ma nafx, għidli aktar', 'Dawl', 'Ħoss', 'Bini tas-sett', 'Kostumi', 'Props', 'Immaniġġjar tal-palk', 'Mal-udjenza', 'Xi ħaġa oħra'],
      other: 'Speċjalità oħra',
      about: 'Għidilna dwarek',
      aboutHintCast: 'X\u2019jiġbdek lejh, x\u2019għamilt qabel, iljieli li ma tistax, bżonnijiet ta\u2019 aċċess. Xejn minn dan ma jaħdem kontrik.',
      aboutHintCrew: 'Fuq xiex ħdimt, f\u2019xiex int tajjeb, x\u2019tixtieq titgħallem.',
      cv: 'CV jew dokument tal-portfolio',
      cvHint: 'Mhux obbligatorju. PDF, sa 3 MB.',
      portfolio: 'Link għall-portfolio jew showreel',
      under18: 'Għandi inqas minn 18-il sena',
      under18Note: 'Jekk għandek inqas minn 18-il sena nitolbu lil ġenitur jew kustodju jikkonferma qabel kollox.',
      agreePrivacy: 'Qrajt kif tittrattaw id-dettalji tiegħi.',
      agreeNews: 'Ibagħtuli email dwar awdizzjonijiet, spettakli u biljetti.',
      disclaimer: 'Ir-reġistrazzjoni ma tiggarantixxix parti jew post. L-għażliet isiru għal kull produzzjoni għaliha. Ħadd f\u2019C Dramatics mhu mħallas, inklużi aħna.',
      agreeTerms: 'Nifhem li r-reġistrazzjoni mhix offerta ta\u2019 parti.',
      submitCast: 'Irreġistra bħala attur',
      submitCrew: 'Irreġistra bħala ħaddiem',
      sending: 'Qed jintbagħat\u2026',
      needFirst: 'Għandna bżonn isem.',
      needLast: 'Għandna bżonn kunjom.',
      needEmail: 'Għandna bżonn indirizz tal-email biex inweġbuk.',
      badEmail: 'Dak ma jidhirx qisu indirizz tal-email.',
      needPrivacy: 'Jekk jogħġbok immarka biex tgħid li qrajt kif nittrattaw id-dettalji tiegħek.',
      needTerms: 'Jekk jogħġbok immarka l-aħħar kaxxa biex tkompli.',
      cvTooBig: 'Dak il-fajl jaqbeż it-3 MB. Ibgħat wieħed iżgħar, jew ħallih barra u ibagħtulna bl-email aktar tard.',
      cvWrongType: 'Dak irid ikun PDF.',
      sent: 'Grazzi. Niżżilnik, u nersqu lejk.',
      tooSoon: 'Dak diġà fi triqtu. Agħtih ftit ħin.',
      failed: 'Dak ma għaddiex. Ibagħtilna email minflok u nniżżluk bl-idejn.'
    },

    contactForm: {
      stand: 'Proposta, mistoqsija, jew post fejn nistgħu nagħmlu l-provi \u2014 kollox milqugħ.',
      h: 'Ikkuntattjana',
      first: 'Isem', last: 'Kunjom',
      email: 'Indirizz tal-email', phone: 'Numru tat-telefon',
      org: 'Kumpanija jew organizzazzjoni',
      nature: 'Dwar xiex',
      natures: ['Agħżel wieħed', 'Biex ningħaqad mal-kumpanija', 'Post għall-provi jew teatru', 'Naħdmu flimkien', 'Stampa jew midja', 'Biljetti', 'Xi ħaġa oħra'],
      subject: 'Suġġett',
      message: 'Il-messaġġ tiegħek',
      agreePrivacy: 'Qrajt kif tittrattaw id-dettalji tiegħi.',
      agreeNews: 'Ibagħtuli email dwar awdizzjonijiet, spettakli u biljetti.',
      send: 'Ibgħat',
      sending: 'Qed jintbagħat\u2026',
      needMessage: 'Iktbilna xi ħaġa u nweġbuha.',
      needSubject: 'Agħtih suġġett biex inkunu nafu dwar xiex hu.',
      sent: 'Intbagħat. Naqraw kollox u nweġbu fi żmien ġimgħa.',
      failed: 'Dak ma għaddiex. Ibagħtilna email dirett fuq '
    },

    consent: {
      h: 'Qabel tkompli',
      p: 'Dan is-sit ma jqiegħed xejn fuq l-apparat tiegħek u ma jgħodd lil ħadd. L-unika ħaġa barranija li jagħmel hi li jġib it-tipi tal-kitba minn Google, li jfisser li Google jara li l-brawżer tiegħek talabhom. Tista\u2019 tgħid le u l-paġna tuża dawk li diġà għandek.',
      accept: 'Ħalli t-tipi jitniżżlu',
      decline: 'Uża tiegħi',
      manage: 'X\u2019inhu dan?',
      more: 'Xejn aktar ma jitniżżel minn imkien ieħor: l-ebda analitika, l-ebda reklamar, l-ebda traċċar ta\u2019 xejn. L-għażla tiegħek tinżamm f\u2019dan il-brawżer biss u tista\u2019 tibdilha fil-qiegħ ta\u2019 kull paġna.',
      change: 'Cookies u tipi tal-kitba',
      onNow: 'It-tipi tal-kitba qed jitniżżlu minn Google.',
      offNow: 'It-tipi tal-kitba ġejjin mill-apparat tiegħek.'
    },

    mail: {
      checkH: 'Iċċekkja l-email tiegħek',
      checkP: 'Bgħatna messaġġ fl-indirizz li tajtna. Iftħu u agħfas il-link ta\u2019 ġewwa, u tkun fuq il-lista. Jekk ma jkunx hemm fi ftit minuti, ara fil-folder tal-ispam.',
      confirmSubject: 'Ikkonferma l-email tiegħek għal C Dramatics',
      confirmLine: 'Agħfas il-link t\u2019hawn taħt u nżommuk infurmat dwar awdizzjonijiet, spettakli u biljetti.',
      confirmBtn: 'Iva, żommuni infurmat',
      confirmIgnore: 'Jekk ma tlabtx dan, injora din l-email u ma jiġri xejn. L-indirizz tiegħek mhux se jintuża.',
      okH: 'Qiegħed fuq il-lista',
      okP: 'Grazzi. Niktbulek meta jintgħażel id-dramm, meta jinfetħu l-awdizzjonijiet, u meta jinbiegħu l-biljetti. Xejn aktar.',
      badH: 'Dak il-link ma ħadimx',
      badP: 'Jista\u2019 jkun diġà ntuża, jew skada. Niżżel ismek mill-ġdid u nibagħtulek wieħed ġdid.',
      goneH: 'Int imneħħi mil-lista',
      goneP: 'Ma nibagħtulekx aktar emails dwar C Dramatics. Jekk dan kien żball, tista\u2019 tniżżel ismek mill-ġdid meta trid.',
      goneAlready: 'Dak l-indirizz ma kienx fuq il-lista, għalhekk ma kien hemm xejn x\u2019jitneħħa.',
      unsubLine: 'Qed tirċievi dan għax tlabtna nżommuk infurmat.',
      unsubLink: 'Neħħini mil-lista',
      home: 'Lura lejn is-sit \u2192'
    },

    contact: {
      h: 'Fejn issibna',
      emailH: 'Email',
      emailSmall: 'Naqraw kollox u nweġbu fi żmien ġimgħa.',
      followH: 'Segwina',
      followSmall: 'Ritratti tal-provi, laqgħat miftuħa u xi ċajta ħażina kultant.'
    },

    foot: {
      explore: 'Esplora',
      involved: 'Ingħaqad',
      touch: 'Ikkuntattjana',
      joinUs: 'Ingħaqad mal-kumpanija',
      newsletter: 'Żommni infurmat',
      privacy: 'Privatezza',
      by: 'Sit web minn ',
      rights: 'C Dramatics'
    },

    privacy: {
      h: 'Politika tal-Privatezza',
      updated: 'L-aħħar aġġornament 31 ta\u2019 Diċembru 2026',
      intro: 'Din il-politika tispjega x\u2019tagħmel C Dramatics bid-dettalji li tagħti lil dan is-sit, min jista\u2019 jarahom, kemm jinżammu, u kif terġa\u2019 tiksibhom jew tneħħihom. Hija miktuba b\u2019lingwaġġ sempliċi apposta.',
      contentsH: 'F\u2019din il-paġna',
      secs: [
        { h: 'Min aħna',
          ps: ['C Dramatics hija kumpanija teatrali dilettanti f\u2019Malta. Aħna niddeċiedu x\u2019jiġri mid-dettalji miġbura minn dan is-sit, u fil-liġi tal-protezzjoni tad-data dan jagħmilna l-kontrollur tagħhom.',
               'M\u2019hemmx kumpanija warajna u ħadd mhu mħallas. Tista\u2019 tilħaqna fl-indirizz fl-aħħar ta\u2019 din il-paġna.'] },
        { h: 'X\u2019niġbru',
          ps: ['Dak biss li tikteb f\u2019waħda mill-erba\u2019 formoli. M\u2019hemmx kont x\u2019toħloq, u ma jinġabar xejn mingħandek talli taqra s-sit.'],
          table: { head: ['Formola', 'X\u2019nitolbu', 'Għaliex'],
            rows: [
              ['Żommni infurmat', 'L-ewwel isem, indirizz tal-email', 'Biex niktbulek dwar awdizzjonijiet, spettakli u biljetti'],
              ['Irreġistra bħala attur', 'Isem, email, data tat-twelid, numru tat-telefon, esperjenza fuq il-palk, u dak li żżid', 'Biex nikkunsidrawk għal parti u nikkuntattjawk dwar l-awdizzjonijiet'],
              ['Irreġistra bħala ħaddiem', 'L-istess, flimkien ma\u2019 x\u2019tixtieq tagħmel u, jekk tehmeż, CV u link għall-portfolio', 'Biex nikkunsidrawk għal rwol wara l-ispettaklu'],
              ['Kuntatt', 'Isem, email, telefon, organizzazzjoni, dwar xiex hu l-messaġġ, u l-messaġġ innifsu', 'Biex inweġbuk']
            ] },
          after: ['Iż-żewġ formoli tar-reġistrazzjoni jistaqsu jekk għandekx inqas minn 18-il sena. Jekk iva, nitolbu lil ġenitur jew kustodju jikkonferma qabel kollox.'] },
        { h: 'Il-lista tal-aħbarijiet',
          ps: ['Li tagħtina l-indirizz tiegħek ma jpoġġikx fuq il-lista. Nibagħtu messaġġ wieħed f\u2019dak l-indirizz b\u2019link ġewwa, u tkun fuq il-lista biss meta tagħfas dak il-link. Jekk qatt ma tagħfsu, ma nibagħtu xejn aktar u l-iskrizzjoni mhux mitmuma titħassar.',
               'Kull newsletter iġġorr link fil-qiegħ li jneħħik mil-lista b\u2019għafsa waħda \u2014 bla kont, bla formola, bla bżonn ta\u2019 tweġiba. Malli tagħfsu, l-isem u l-indirizz tiegħek jitħassru, mhux immarkati bħala inattivi.',
               'Niktbu dwar awdizzjonijiet, spettakli u biljetti, u dwar xejn aktar. Qatt ma nħallu lil ħaddieħor jiktiblek.'] },
        { h: 'Għaliex nistgħu nżommuhom',
          ps: ['Għax int għażilt li tagħtihomlna, u nużawhom biss għall-ħaġa li tajthomlna għaliha. Fil-GDPR dan jissejjaħ kunsens.',
               'Tista\u2019 tirtira dak il-kunsens meta trid billi tiktbilna. Dan ma jaffettwax dak li sar qabel.'] },
        { h: 'Min aktar jarahom',
          ps: ['In-nies li jmexxu C Dramatics biss, u tliet servizzi li jaġixxu fuq struzzjonijiet tagħna u ta\u2019 ħadd aktar:'],
          table: { head: ['Servizz', 'X\u2019jagħmel', 'Fejn'],
            rows: [
              ['Cloudflare', 'Jospita s-sit u jżomm dak li jiġbru l-formoli', 'Servers madwar id-dinja, inkluż fl-UE'],
              ['Google (Gmail)', 'Jirċievi kopja ta\u2019 kull formola bl-email', 'Is-servers ta\u2019 Google'],
              ['Resend', 'Jibgħatlek il-messaġġ ta\u2019 konferma u n-newsletter', 'Servers fl-UE u fl-Istati Uniti']
            ] },
          after: ['Ma nbigħux id-dettalji tiegħek, ma nbiddluhomx, u ma ngħadduhom lil ħadd għall-użu tiegħu.'] },
        { h: 'Kemm indumu nżommuhom',
          ps: [],
          table: { head: ['Xiex', 'Kemm'],
            rows: [
              ['Skrizzjoni li ħadd ma kkonferma', 'Titħassar, u qatt ma niktbulu aktar'],
              ['Min niżżel ismu għall-aħbarijiet', 'Sakemm tagħfas il-link biex toħroġ, jew titlobna'],
              ['Reġistrazzjonijiet ta\u2019 atturi u ħaddiema', 'Sakemm titlobna nneħħuhom, jew sakemm ikunu ċarament skaduti'],
              ['CVs', 'Mar-reġistrazzjoni li ġew magħha'],
              ['Mistoqsijiet mill-paġna tal-kuntatt', 'Sakemm tingħalaq il-kwistjoni u żmien raġonevoli wara']
            ] } },
        { h: 'Cookies u x\u2019jinżamm fil-brawżer tiegħek',
          ps: ['Dan is-sit ma jqiegħed l-ebda cookie. M\u2019għandu l-ebda analitika, l-ebda reklamar u l-ebda skript ta\u2019 ħaddieħor jarak taqra.',
               'Iżomm ħaġa waħda biss fil-brawżer tiegħek, u biss wara li twieġeb il-banner:'],
          table: { head: ['Isem', 'Għal xiex hu', 'Kemm idum'],
            rows: [['cd-fonts', 'Jiftakar jekk ħallejtx it-tipi tal-kitba jitniżżlu minn Google', 'Sakemm tnaddaf il-ħażna tal-brawżer']] },
          after: ['Dik hija ħażna tal-brawżer u mhux cookie, li jfisser li qatt ma tintbagħat lilna jew lil ħaddieħor \u2014 tibqa\u2019 fuq l-apparat tiegħek.',
                  'L-unika talba li tagħmel din il-paġna barra minn Cloudflare hija għat-tipi tal-kitba, li ġejjin minn Google Fonts. Dan iħalli lil Google jara li l-brawżer tiegħek talabhom. Dak hu li jistaqsi l-banner, u jekk tgħid le, it-talba qatt ma ssir u l-paġna tuża t-tipi li diġà għandek. Tista\u2019 tibdel it-tweġiba tiegħek minn \u201cCookies u tipi tal-kitba\u201d fil-qiegħ ta\u2019 kull paġna.'] },
        { h: 'Id-drittijiet tiegħek',
          ps: ['Malta timxi mal-GDPR, għalhekk tista\u2019 titlobna:'],
          list: ['nagħtuk kopja ta\u2019 kull ma għandna dwarek',
                 'nikkoreġu kull ma hu żbaljat',
                 'inħassruh',
                 'nieqfu nużawh waqt li tiġi ċċarata xi mistoqsija dwaru',
                 'ngħadduhulek f\u2019forma li tista\u2019 teħodha band\u2019oħra',
                 'nieqfu nużawh għalkollox'],
          after: ['Ikteb fl-indirizz t\u2019hawn taħt. Nagħmluh malajr kemm nistgħu, u l-aktar tard fi żmien xahar. Ma jiswielek xejn.',
                  'Jekk taħseb li mxejna ħażin bid-dettalji tiegħek, tista\u2019 tilmenta għand il-Kummissarju għall-Informazzjoni u l-Protezzjoni tad-Data f\u2019Malta fuq idpc.org.mt.'] },
        { h: 'Bidliet f\u2019din il-politika',
          ps: ['Jekk nibdew niġbru xi ħaġa ġdida, jew nużaw dak li għandna għal xi ħaġa differenti, inbiddlu din il-paġna u nċaqalqu d-data ta\u2019 fuq. Ma nibdewx bil-moħbi nagħmlu xi ħaġa li din il-paġna tgħid li ma nagħmlux.'] },
        { h: 'Kif tikkuntattjana',
          ps: ['Bl-email, fl-indirizz t\u2019hawn taħt. Jinqara min-nies li jmexxu l-kumpanija u minn ħadd aktar.'] }
      ],
      notLawyer: 'Miktub b\u2019lingwaġġ sempliċi aktar milli legali. Jekk xi ħaġa hawn mhix ċara, staqsina u nfissruhielek.'
    }
  }
};
