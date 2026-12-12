/* ===========================================================================
   CONTENT FILE: the only file you edit per client.
   Everything on the site (wheel/orbit, persona pages, collages, form) is built
   from this object. Photos go in site/img/ and are referenced as "img/name.jpg".
   Any photo left empty ("") shows a styled placeholder with its hint text,
   so you can preview the layout before the client's photos arrive.
   ===========================================================================*/
window.SITE = {
  // Look & layout. theme: "jewel" | "midnight" | "editorial"   layout: "wheel" | "orbit"
  style: { theme: "jewel", layout: "wheel" },

  // Set to false once the client's real content is in.
  sample: true,

  brand: {
    first: "maya",            // light word in the wordmark
    last: "OKAFOR",           // formal word in the wordmark
    full: "Maya Okafor",      // used in titles, aria labels, footer
    handle: "mayaokafor",     // shown on social-style photo frames
    tagline: ["Interconnected roles", "// connecting ideas, people and places"],
    email: "hello@example.com"
  },

  hub: {
    title: "Six roles, one circle",
    text: "Each role feeds the next. Choose any of them to zoom in.",
    hint: "Select a role to zoom in"
  },

  // Small links under the hub text (use "#collaborate" for the form)
  links: [
    { label: "Work with me", href: "#collaborate" },
    { label: "Media kit", href: "#" }
  ],

  /* PERSONAS: 4 to 8 work best. Order = order around the circle; the last loops back to the first.
     name: wheel label, "|" splits it over two lines.  color: optional, otherwise the theme palette is used.
     image: the round photo on the wheel/orbit.  line: hover text.  why: the bridge sentence to the next persona.
     blocks: collage rows on the persona page. frame: social | polaroid | log | heritage | badge | video | product
     items: { type:"photo", src, alt, caption, shape:"po"|"ls"|"sq", place, badge }
            { type:"video", src, poster, caption, shape }
            { type:"note", kicker, title, text, foot }
            { type:"stat", value, label }                                            */
  personas: [
    {
      id: "speaker", name: "Keynote|Speaker", full: "Keynote Speaker", image: "",
      line: "Keynotes, panels and fireside chats on the future of work and capital.",
      why: "Every talk ends with a conversation worth recording.",
      title: "On stage and in the room",
      intro: "Keynotes, panels and moderated sessions at conferences, summits and private gatherings.",
      blocks: [
        { label: "Keynotes & panels", frame: "badge", items: [
          { type: "photo", shape: "ls", badge: "SPEAKER", src: "", alt: "Speaking on a panel", caption: "Panel · The next decade of private capital · Singapore" },
          { type: "note", kicker: "TOPICS", title: "Capital, technology and the people in between", text: "Talks built for investor, founder and leadership audiences.", foot: "BOOKING ENQUIRIES WELCOME" },
          { type: "photo", shape: "po", badge: "ON SITE", src: "", alt: "Backstage before a keynote", caption: "Backstage before the keynote · Dubai" },
          { type: "photo", shape: "po", badge: "MODERATOR", src: "", alt: "Moderating a fireside chat", caption: "Fireside chat moderator · London" }
        ]},
        { label: "By the numbers", frame: "badge", items: [
          { type: "stat", value: "40+", label: "STAGES" },
          { type: "stat", value: "12", label: "COUNTRIES" },
          { type: "stat", value: "3", label: "CONTINENTS" }
        ]}
      ]
    },
    {
      id: "host", name: "Podcast|Host", full: "Podcast Host", image: "",
      line: "Long-form conversations with founders, investors and builders.",
      why: "The best conversations turn into ideas worth writing down.",
      title: "Conversations that travel",
      intro: "Studio and on-location interviews, cut for long-form listening and short social clips.",
      blocks: [
        { label: "In the studio", frame: "video", items: [
          { type: "photo", shape: "ls", src: "", alt: "Recording with a guest", caption: "Episode 24 · Building across borders" },
          { type: "photo", shape: "ls", src: "", alt: "Host at the microphone", caption: "Hosting in the studio" },
          { type: "photo", shape: "ls", src: "", alt: "On-location interview", caption: "On location · hotel lounge interview" },
          { type: "note", kicker: "THE SHOW", title: "Guests who build things", text: "Founders, investors and operators on what they learned the hard way.", foot: "LISTEN ON YOUR FAVOURITE APP" }
        ]}
      ]
    },
    {
      id: "author", name: "Author", full: "Author", image: "",
      line: "Books, essays and a monthly letter on ideas that compound.",
      why: "Ideas on the page become advice in the room.",
      title: "Ideas worth a second read",
      intro: "A book, a monthly letter and essays published in places people actually read.",
      blocks: [
        { label: "Books & essays", frame: "polaroid", items: [
          { type: "photo", shape: "po", src: "", alt: "Book cover", caption: "The Compounding Circle (2025)" },
          { type: "photo", shape: "po", src: "", alt: "Book signing", caption: "Signing day · New York" },
          { type: "note", kicker: "MONTHLY LETTER", title: "One idea, explained well", text: "A short letter each month for subscribers.", foot: "SUBSCRIBE LINK TO COME" },
          { type: "photo", shape: "sq", src: "", alt: "Writing desk", caption: "Where the drafts happen" }
        ]}
      ]
    },
    {
      id: "advisor", name: "Advisor", full: "Advisor", image: "",
      line: "Board seats, founder advisory and family office strategy.",
      why: "Good advice opens doors to places worth seeing.",
      title: "In the boardroom",
      intro: "Hands-on advisory for founders, boards and family offices across three regions.",
      blocks: [
        { label: "Engagements", frame: "log", frameLabel: "ENGAGEMENT", items: [
          { type: "photo", shape: "po", src: "", alt: "Board meeting", caption: "Board advisory · growth-stage fintech" },
          { type: "photo", shape: "po", src: "", alt: "Workshop session", caption: "Strategy workshop · family office" },
          { type: "note", kicker: "HOW I WORK", title: "Few clients, deep work", text: "Quarterly retainers with a small number of founders and families.", foot: "" },
          { type: "photo", shape: "ls", src: "", alt: "Founder session", caption: "Founder session · Singapore" }
        ]}
      ]
    },
    {
      id: "explorer", name: "Explorer", full: "Explorer", image: "",
      line: "Places, hotels and experiences that change how you think.",
      why: "Every journey ends with something worth giving back.",
      title: "Places that change how you think",
      intro: "Destinations, stays and experiences, reviewed firsthand and shared with the network.",
      blocks: [
        { label: "On the road", frame: "social", items: [
          { type: "photo", shape: "po", src: "", place: "Kyoto, Japan", alt: "Temple garden", caption: "Morning in the temple garden · Kyoto" },
          { type: "photo", shape: "po", src: "", place: "Lisbon, Portugal", alt: "Rooftop at sunset", caption: "Rooftop at golden hour · Lisbon" },
          { type: "photo", shape: "ls", src: "", place: "Atlas Mountains", alt: "Mountain lodge", caption: "Lodge stay · Atlas Mountains" },
          { type: "note", kicker: "HOW I FEATURE PLACES", title: "Shown as I found them", text: "Hotels, venues and destinations photographed where I actually am.", foot: "VENUE PARTNERSHIPS WELCOME" }
        ]}
      ]
    },
    {
      id: "giving", name: "Philan-|thropist", full: "Philanthropist", image: "",
      line: "Scholarships, mentoring and causes close to home.",
      why: "And giving back starts the next conversation.",
      title: "Giving that compounds",
      intro: "Scholarships, mentoring circles and causes supported with time as well as capital.",
      blocks: [
        { label: "Causes & programmes", frame: "heritage", items: [
          { type: "photo", shape: "po", src: "", alt: "Scholarship ceremony", caption: "Scholarship ceremony · Lagos" },
          { type: "photo", shape: "po", src: "", alt: "Mentoring circle", caption: "Mentoring circle · first cohort" },
          { type: "note", kicker: "THE FUND", title: "Education first", text: "Supporting first-generation students in technology and finance.", foot: "" }
        ]}
      ]
    }
  ],

  // Lines drawn between personas inside the circle. Leave empty to connect neighbours only.
  connections: [
    ["speaker", "host"], ["speaker", "author"], ["speaker", "advisor"], ["host", "author"],
    ["author", "advisor"], ["advisor", "giving"], ["explorer", "giving"], ["explorer", "host"]
  ],

  collaborate: {
    heading: "Let's build something together",
    text: "I work with conferences, brands, venues and founders on talks, interviews, advisory and content.",
    types: ["Speaking", "Podcast guests", "Advisory", "Venues & travel", "Causes"],
    options: ["Event or conference", "Brand or product", "Venue or hotel", "Founder or company", "Non-profit", "Other"],
    // Paste the client's Formspree endpoint, e.g. "https://formspree.io/f/abcdwxyz"
    formAction: "https://formspree.io/f/YOUR_FORM_ID",
    subject: "Website collaboration inquiry",
    success: "Thank you. Your message has been sent, and I will be in touch soon."
  },

  footer: "Maya Okafor"
};
