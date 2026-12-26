/**
 * The long story of each project: what we were handed, what we decided, and what it became.
 * Every line here is something we did or something the client's own site shows. Nothing is rounded up.
 */

export type Clip = { src: string; alt: string; ar?: number };
export type Chapter = { label: string; h: string; p: string; clip: Clip };
export type Story = {
  /** the colours of the page, and the client's own typeface */
  theme: { bg: string; fg: string; hot: string; ink: boolean; face: string; weight: number; track: string; size: number; title?: number };
  /** where the full stop opens onto their world, as a share of the picture: x, y, radius. Then the same on a phone. */
  lens: [number, number, number]; lensM: [number, number, number];
  open?: string; // what fills the screen at the top of its page, where the home page's own clip would sit badly under the name
  /** width over height of the main film */
  ar: number;
  line: string;
  facts: [string, string][];
  brief: string;
  set: "quotes" | "stone" | "lamp" | "walk" | "slam";
  setLines: string[];
  /** how the chapters are told: panels that land on each other, a picture that stays while you read, or a walk sideways */
  told: "stack" | "stick" | "walk";
  panels?: { bg: string; fg: string }[];
  chapters: Chapter[];
  kit: { h: string; p: string; colours: [string, string][]; glyphs: string };
  phone: { h: string; p: string };
  numbers?: [string, string][];
  ask: string;
};

const clip = (name: string, alt: string, ar?: number): Clip => ({ src: `/films/${name}`, alt, ar });

export const stories: Record<string, Story> = {
  coachivaa: {
    theme: { bg: "#0033dd", fg: "#ffffff", hot: "#ff4b2b", ink: false, face: "Inter Tight", weight: 700, track: "-0.045em", size: 1 },
    open: "coach-open", lens: [0.383, 0.235, 0.15], lensM: [0.17, 0.165, 0.075], ar: 16 / 10,
    line: "Coaching software that walks out like an athlete.",
    facts: [["What it is", "Software for fitness coaches"], ["What we did", "Positioning, words, design, launch film, build"], ["How long", "Ten days"]],
    brief: "Four founders had built something coaches would love, and a website nobody could feel. They read quotations for a month. More than two hundred of them. Then they called us.",
    set: "quotes", setLines: ["Two hundred quotations.", "One of them was ours.", "Day"],
    told: "stack",
    panels: [{ bg: "#0a0c12", fg: "#ffffff" }, { bg: "#ffffff", fg: "#0a0c12" }, { bg: "#0033dd", fg: "#ffffff" }, { bg: "#e9edf8", fg: "#0a0c12" }],
    chapters: [
      { label: "The brand", h: "We took it out of the software aisle", p: "Every coaching tool looks like a spreadsheet with a logo on top. Coachivaa looks like the poster on the gym wall: one royal blue, real sweat, and type as tall as the athlete. It feels premium before you\u2019ve read a word.", clip: clip("coach-1", "A boxer in red gloves beside the week of admin a coach has to get through") },
      { label: "The film", h: "First a film. Then the pitch", p: "You arrive to twenty-eight seconds of cinema. A swimmer, a boxer, the paperwork nobody became a coach for. Then the logo lands, shrinks into a window, and the window turns out to be the product.", clip: clip("coach-2", "The Coachivaa logo shrinking into the coach\u2019s dashboard") },
      { label: "The words", h: "It talks like a coach talks", p: "We sat with the founders\u2019 own sentences and threw out everything a brochure would say. What stayed: \u201cIt\u2019s your twelfth check-in today. It\u2019s their only one this week.\u201d Any coach who reads that feels caught.", clip: clip("coach-3", "A line on the Coachivaa page about the twelfth check-in of the day") },
      { label: "The product", h: "You use it before you sign up", p: "There isn\u2019t one flat screenshot. The dashboard, the planner and the client\u2019s phone are rebuilt in code, so they tick, type and reply while you read. By the bottom of the page you already know how it works.", clip: clip("coach-4", "A coach replying to a client, live on the page") },
    ],
    kit: { h: "One blue, and no gradients", p: "Royal blue, white, near black. The mark leans forward like a sprinter out of the blocks, and everything else gets out of its way.", colours: [["Royal", "#0033dd"], ["Bright", "#2355f6"], ["White", "#ffffff"], ["Ink", "#0a0c12"]], glyphs: "Coach. Connect. Conquer." },
    phone: { h: "Coaches live on their phones. So does this", p: "Between sessions, one thumb, bad gym wifi. The whole story still lands." },
    numbers: [["10", "days, start to finish"], ["17", "pages, one voice"], ["28", "seconds of launch film"], ["200+", "quotations they\u2019d read before ours"]],
    ask: "Is your product better than your website?",
  },

  araaha: {
    theme: { bg: "#f8eee1", fg: "#2a1219", hot: "#a3274a", ink: true, face: "Bodoni Moda", weight: 400, track: "-0.03em", size: 1.06 },
    lens: [0.56, 0.6, 0.15], lensM: [0.71, 0.59, 0.14], ar: 16 / 10,
    line: "A jewellery store that opens like a velvet box.",
    facts: [["What it is", "Fine jewellery and lab-grown diamonds"], ["What we do", "Brand story, words, film, store design, build"], ["Where it is", "In progress"]],
    brief: "Araaha comes from a family of goldsmiths. For generations, buying from them meant sitting across a counter while someone tilted a stone into the light. We had to put that light on a screen.",
    set: "stone", setLines: ["Go on, tilt it.", "Every jeweller lives for this second.", "So we built it into a screen."],
    told: "stick",
    chapters: [
      { label: "The brand", h: "A name that means something, twice", p: "Raah is Hindi for path. Arha is Sanskrit for worthy. Most stores would hide that in an about page. We built the whole house on it, starting with four words: Worthy of every milestone.", clip: clip("araaha-1", "The Araaha pendant worn at the neck under the line Worthy of every milestone") },
      { label: "The look", h: "Morning light, not black velvet", p: "Jewellery sites are either a dark vault or a white void. Araaha is the hour after sunrise: cream silk, warm skin, one berry red, and a serif as fine as a prong.", clip: clip("araaha-2", "A woman in a cream sari and gold earrings, turned to the light") },
      { label: "The words", h: "Eight words instead of a lecture", p: "Lab-grown diamonds need explaining, and nobody wants a science lesson with their engagement ring. So it says: The same fire. A new kind of diamond. Then it shows you the stones.", clip: clip("araaha-3", "Loose diamonds on folded paper beside the line about a new kind of diamond") },
      { label: "The craft", h: "You can almost smell the workshop", p: "A flame, gold dust, hands that know exactly how hard to press. The people who make the piece stand on the page beside it, because that is what you\u2019re really paying for.", clip: clip("araaha-4", "A goldsmith\u2019s hands shaping a ring over gold dust") },
      { label: "The store", h: "A price you can read", p: "Metal, stone, making, tax, line by line, moving with the day\u2019s gold rate. Shop by stone, by person or by moment. Underneath: Shopify, live rates, and a desk for custom orders.", clip: clip("araaha-5", "A gold ring with its purity, colour and full price breakdown") },
    ],
    kit: { h: "Cream, berry, gold", p: "Bodoni has looked expensive since the 1790s. We let it whisper, kept the red for the one thing you should press, and gave the gold to the jewellery.", colours: [["Silk", "#f8eee1"], ["Berry", "#a3274a"], ["Gold", "#d4b26a"], ["Clove", "#2a1219"]], glyphs: "Worthy of every milestone" },
    phone: { h: "Held in the hand, like it should be", p: "Somebody is going to fall for a ring at midnight, in bed, zooming in. The film, the stones and the price all fit the palm." },
    ask: "Do people have to feel what you sell before they\u2019ll buy it?",
  },

  dheer: {
    theme: { bg: "#151419", fg: "#fbfbfb", hot: "#f56e0f", ink: false, face: "Instrument Serif", weight: 400, track: "-0.03em", size: 1.24 },
    lens: [0.392, 0.35, 0.137], lensM: [0.5, 0.35, 0.137], ar: 16 / 10,
    line: "A portfolio where the lights come on first.",
    facts: [["What it is", "Interior design portfolio"], ["What we did", "Art direction, words, motion, design, build"], ["Since then", "He\u2019s been offered work"]],
    brief: "Dheer designs rooms you want to stay in: low lamps, deep shadow, the right chair in the right corner. All of it was stuck inside a PDF, one page after another. We let people walk in.",
    set: "lamp", setLines: ["Every room begins", "with the light.", "The rest is how it feels."],
    told: "stack",
    panels: [{ bg: "#fbfbfb", fg: "#151419" }, { bg: "#151419", fg: "#fbfbfb" }, { bg: "#2b1408", fg: "#fbfbfb" }, { bg: "#efeeeb", fg: "#151419" }],
    chapters: [
      { label: "The name", h: "His name, the size of a wall", p: "Eleven letters across the whole screen, with his rooms hung above it like a studio pin-up. Scroll, and the pictures lift off the wall and start to turn around you.", clip: clip("dheer-1", "Dheer Chheda\u2019s name set across the screen under a turning ring of his renders") },
      { label: "The idea", h: "Feeling before form", p: "He starts with how a room should feel, not how it should look. So before you see a single room you fall through his words, and one lit doorway is waiting at the end of them.", clip: clip("dheer-2", "Words scattering into a tunnel with a lit bar at the end") },
      { label: "The rooms", h: "Go on, walk in", p: "His own walkthrough, tied to your scroll. You set the pace, you stop where you like, and the lines on screen flirt with you the way the bar would.", clip: clip("dheer-3", "A walk through the rooms of Shararat") },
      { label: "The process", h: "From one line to a whole place", p: "Clients pay for thinking, so we show it. A pencil line becomes a truss, the truss becomes a roof, the roof becomes somewhere you could have lunch.", clip: clip("dheer-4", "A pencil sketch of a roof growing into a finished structure") },
    ],
    kit: { h: "One orange, used like a lamp", p: "The orange is lifted from his lamps and his pen. Everything else is void, snow and shadow, so when it glows, you look.", colours: [["Dark void", "#151419"], ["Snow", "#fbfbfb"], ["Dusty grey", "#878787"], ["Liquid lava", "#f56e0f"]], glyphs: "Feeling before form" },
    phone: { h: "It passes the across-the-table test", p: "Someone asks what you do. You hand them your phone. Three seconds later they\u2019re in the room." },
    ask: "Is your best work buried in a PDF?",
  },

  sumedh: {
    theme: { bg: "#0d1a26", fg: "#f4eee2", hot: "#f2c48d", ink: false, face: "Cormorant Garamond", weight: 500, track: "-0.03em", size: 1.2, title: 0.96 },
    lens: [0.833, 0.17, 0.045], lensM: [0.5, 0.71, 0.07], ar: 16 / 10,
    line: "Marine Drive after dark, painted in code.",
    facts: [["What it is", "One half of Alro, on his own"], ["What went in", "Art direction, illustration, words, build"], ["Painted with", "Nothing but code"]],
    brief: "An engineer\u2019s portfolio is usually a list. His is an evening. The promenade, the sea breeze, a lit kitchen, a laptop on a caf\u00e9 table. You leave feeling like you\u2019ve met him.",
    set: "walk", setLines: [],
    told: "walk",
    chapters: [
      { label: "9 pm", h: "Start on the sea wall", p: "Windows blink on, taxis pass, moonlight slides over the bay. The boy with the laptop is him, probably debugging. None of it is a photograph.", clip: clip("sumedh-1", "Marine Drive at night, painted, with the moon over the bay") },
      { label: "Dinner", h: "Anyone can buy ingredients", p: "Prompts, templates, components: they float around until a kitchen turns them into a plate. The whole argument for taste, made without a single bullet point.", clip: clip("sumedh-2", "A lit kitchen window with a finished plate on the counter") },
      { label: "The billboard", h: "The work is up in lights", p: "Projects don\u2019t sit in a grid. This one plays on the side of a building, across the road from the sea, typing as you pass.", clip: clip("sumedh-3", "A typing test playing on a billboard on a building at night") },
      { label: "The shoe", h: "Then it makes its point", p: "A cheap copy looks perfect in the photo. Keep scrolling and the sole comes away. You\u2019ve just been sold on doing it properly, by a shoe.", clip: clip("sumedh-4", "A painted running shoe on the promenade as its sole comes away") },
    ],
    kit: { h: "Night, paper and one lamp", p: "Every blue is mixed to sit next to that single warm light. A book serif does the talking, like a novel you\u2019d read on the train home.", colours: [["Night", "#0b1520"], ["Yale blue", "#284b63"], ["Stormy teal", "#3c6e71"], ["Lamp", "#f2c48d"], ["Moon", "#f4eee2"]], glyphs: "If you\u2019ve read this far, we should talk" },
    phone: { h: "The whole bay, in one hand", p: "The street is redrawn for a tall screen, so the moon still rises where it should." },
    ask: "Want a place instead of a page?",
  },

  jash: {
    theme: { bg: "#050203", fg: "#b7ab98", hot: "#c9271a", ink: false, face: "Archivo", weight: 800, track: "-0.05em", size: 0.94 },
    lens: [0.5, 0.45, 0.09], lensM: [0.5, 0.45, 0.075], ar: 16 / 10,
    line: "One name, one red light, and no small talk.",
    facts: [["What it is", "The other half of Alro, on his own"], ["What went in", "Identity, words, design, build"], ["Volume", "Loud"]],
    brief: "Jash builds AI systems, lifts, and writes exactly the way he talks. A polite website would have been a lie. So we made one that doesn\u2019t blink.",
    set: "slam", setLines: ["WHO AM I?", "GROWTH, TIMESTAMPED", "BLOGS I WROTE INSTEAD OF THERAPY", "let\u2019s talk."],
    told: "stack",
    panels: [{ bg: "#c9271a", fg: "#fff6ee" }, { bg: "#050203", fg: "#b7ab98" }, { bg: "#b7ab98", fg: "#050203" }],
    chapters: [
      { label: "The name", h: "Nine letters do the talking", p: "No tagline, no hello. His name takes the glass, his portrait sits in the middle of it, and the ring around him never stops turning. You could read it from across the street.", clip: clip("jash-1", "Jash Doshi\u2019s name set huge around a red circular portrait") },
      { label: "The words", h: "It comes into focus one word at a time", p: "\u201ccode, products, designs. sometimes myself.\u201d All lower case, all him. Each word sharpens as if he\u2019s deciding, right then, whether to tell you.", clip: clip("jash-2", "The Who am I section, its words coming into focus") },
      { label: "The last word", h: "He leaves the door open", p: "Most sites end on a contact form. His ends on the truth: \u201cstill figuring it out. building anyway.\u201d Then the lights flip, and his name is standing there again, bigger.", clip: clip("jash-3", "The bone-coloured end of the page, with Jash in huge letters") },
    ],
    kit: { h: "Black, bone, one red", p: "Three colours and one very heavy typeface. When there\u2019s this little on the page, every bit of it has to be right.", colours: [["Black", "#050203"], ["Bone", "#b7ab98"], ["Red light", "#c9271a"], ["Burgundy", "#800020"]], glyphs: "JASH DOSHI" },
    phone: { h: "Smaller screen, same volume", p: "It doesn\u2019t shrink on a phone. It leans in." },
    ask: "Tired of sounding like everyone else?",
  },
};
