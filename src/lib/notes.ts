export type Scope = "passage" | "section";

export type Alongside = { chapter: number; v1: number; v2: number; label: string };

export type Note = {
  id: string;
  book: string;
  c1: number;
  v1: number;
  c2: number;
  v2: number;
  scope: Scope;
  title: string;
  theology: string;
  history: string;
  anthropology?: string;
  words?: string;
  interpretation?: string;
  interpretationTitle?: string;
  alongside?: Alongside;
};

export type Dossier = { theology: string; history: string };

export type Compare = { book: string; c: number; v: number; note: string };

const span = (n: Note) => (n.c2 - n.c1) * 200 + (n.v2 - n.v1);

const inside = (n: Note, c: number, v: number) => {
  const x = c * 1000 + v;
  return x >= n.c1 * 1000 + n.v1 && x <= n.c2 * 1000 + n.v2;
};

export function layersFor(book: string, chapter: number, verse: number) {
  const hits = PASSAGES.filter((n) => n.book === book && inside(n, chapter, verse)).sort(
    (a, b) => span(a) - span(b),
  );
  return { primary: hits[0] ?? null, wider: hits[1] ?? null };
}

export function hasPassage(book: string, chapter: number, verse: number) {
  return PASSAGES.some((n) => n.scope === "passage" && n.book === book && inside(n, chapter, verse));
}

export function notesInBook(book: string) {
  return PASSAGES.filter((n) => n.book === book);
}

export function dossier(book: string): Dossier {
  return DOSSIERS[book] ?? { theology: "A note for this book is not written yet.", history: "" };
}

export function compareAt(book: string, chapter: number, verse: number) {
  return COMPARES.find((n) => n.book === book && n.c === chapter && n.v === verse) ?? null;
}

const NO_COMPOSITION =
  "Bible historians have not been given a source or a date for this verse here. Where a passage has a defensible place in the history of the book, the note names the source and what is older.";

const NO_RABBI = "No rabbinic comment is attached to this verse yet.";

export function studyAt(book: string, chapter: number, verse: number) {
  const { primary } = layersFor(book, chapter, verse);
  const bookNote = dossier(book);
  const compare = compareAt(book, chapter, verse)?.note ?? "";
  const historyParts = [primary?.anthropology, primary?.history ?? (primary ? "" : bookNote.history)].filter(
    (part): part is string => Boolean(part),
  );
  const translationParts = [primary?.words, compare].filter((part): part is string => Boolean(part));
  return {
    interpretation: primary?.interpretation ?? NO_RABBI,
    interpretationTitle: primary?.interpretationTitle ?? "The rabbis",
    history: historyParts.join("\n\n") || NO_COMPOSITION,
    historyTitle: primary?.anthropology ? "Source and date" : "The historians",
    translation:
      translationParts.join("\n\n") ||
      "No note on the Hebrew of this verse yet. The line in the panel is the edition you have open.",
    translationTitle: "From the Hebrew",
    alongside: primary?.alongside ?? null,
  };
}

const DOSSIERS: Record<string, Dossier> = {
  gen: {
    theology:
      "Genesis narrows a cosmic story into one family. The world is ordered by speech, then fractured by violence, then entrusted to Abraham so that other families might be blessed. The book ends unresolved: Israel is alive in Egypt, and Joseph's bones are still waiting to go home.",
    history:
      "These are family sagas set against city-states, pastoral kinship, and imperial Egypt. Heirship, surrogate motherhood, burial caves, and household gods are the social machinery. Genealogies work as political maps of who belongs and who borders whom, not as modern population records.",
  },
  exo: {
    theology:
      "Exodus is the founding deliverance. Slaves become a covenant people, and the God who heard them binds himself to them with law, a name, and a tent. Freedom here is not the absence of obligation. It is life with the one who brought them out.",
    history:
      "The setting is New Kingdom Egypt and the Sinai corridor. The sea crossing and the plagues are told as liturgy: the book itself founds Passover. The tabernacle is a portable royal shrine, acacia and gold scaled to a camp rather than a stone temple-state.",
  },
  lev: {
    theology:
      "Leviticus answers how a holy God can live in the middle of a camp. Sacrifice, priesthood, purity, and the calendar are one system: gift, purification, and shared meal, not a vague idea of payment. Holiness is practical. It maps onto food, sex, debt, and the body.",
    history:
      "The rites belong to the wider ancient Near Eastern world of altars, blood, and graded sacred space, but the details are Israel's. Impurity is mostly a contact condition, like death or discharge, not a moral stain. The jubilee treats land as kin property that should not be sold forever. Whether a full jubilee was ever carried out is historically unclear.",
  },
  num: {
    theology:
      "Numbers is a march that keeps failing. The camp is arranged around the presence, then the first generation refuses the land and dies outside it. The book insists that promise survives rebellion, and that a priestly blessing can still be spoken over a tired people.",
    history:
      "The census lists, marching order, and wilderness complaints reflect a people imagined as a war camp. The places named are a southern desert route, though the narrative is shaped long after the events it remembers. Balaam is a hired seer of the kind known from inscriptions, including a plaster text from Deir Alla that remembers a seer of the same name.",
  },
  deu: {
    theology:
      "Deuteronomy is Moses' farewell and the covenant restated. Love of God, one sanctuary, care for the poor, and a king under the law are presented as the terms of staying alive in the land. The choice is put in the open: life or death, blessing or curse.",
    history:
      "The shape matches ancient vassal treaties: a history of what the lord has done, stipulations, witnesses, blessings and curses. Many historians hear the book's finished form in the world of the late monarchy and Josiah's reform, even where the voice stays Moses'. The laws assume villages, gleaning, debt, and the danger of a king who starts to look like the empires next door.",
  },
  jos: {
    theology:
      "Joshua tells the gift of land as a swift, total conquest under one faithful leader, then as a covenant renewal at Shechem. The theological claim is that the land is received, not earned, and can be lost.",
    history:
      "Archaeology does not support a single lightning military sweep that emptied Canaan. Some cities show destruction in the Late Bronze Age; Jericho's famous walls do not line up neatly with the story as it is often preached. The book is better read as a liturgical memory of settlement, conflict, and claim, written to say whose land this is.",
  },
  jdg: {
    theology:
      "Judges repeats a spiral: apostasy, oppression, a deliverer, rest, and a worse relapse. Charisma replaces dynasty. The refrain that everyone did what was right in their own eyes is the book's verdict, not a compliment.",
    history:
      "The world is local and tribal, before a stable crown: hill-country villages, iron chariots on the plains, and war leaders rather than a standing state. Several stories are horror told as diagnosis. Hospitality, kinship revenge, and the treatment of women show a society the narrator believes is coming apart.",
  },
  rut: {
    theology:
      "Ruth is a small story set in the violent age of the judges, and it refuses that violence. Loyalty, gleaning, and a levirate-like marriage bring a Moabite woman into the line of David. Kindness is the plot.",
    history:
      "Gleaning was a real welfare law: the edges of a field were left for the poor and the stranger. A childless widow's survival depended on male kin. The book takes the side of a foreign widow inside that system, and it knows Bethlehem as a village economy, not a court.",
  },
  sa1: {
    theology:
      "First Samuel moves Israel from shrine and judge to king. Saul is anointed and then rejected; David is chosen while Saul still wears the crown. The book is uneasy about monarchy even as it founds it. The ark, not the palace, is the real throne.",
    history:
      "The rise of a highland kingdom around the tenth century is historically debated: how large David's rule was, and how early Jerusalem became a capital. The stories assume a world of warlords, Philistine city-states on the coast, and a king who can seize labor, daughters, and fields. That warning in the request for a king reads like a checklist of what ancient states actually did.",
  },
  sa2: {
    theology:
      "Second Samuel is David's reign told without varnish. A dynasty is promised, and the same king takes a wife and a life. The theological nerve is that the promise stands and the king is still judged.",
    history:
      "Court narrative is the genre: succession, mercenaries, a census, and a royal rape that splits the household. Jerusalem is a captured Jebusite city turned into a capital. Bathsheba's story is about power on a roof, not a romance.",
  },
  kg1: {
    theology:
      "First Kings builds the temple and then splits the kingdom. Solomon's wisdom and Solomon's forced labor sit side by side. After the tear, prophets, not kings, carry the word. Elijah's contest is about who actually sends rain.",
    history:
      "The temple description fits Levantine royal shrines: a long room, a dark inner chamber, and a palace complex beside it. The northern kingdom's shrines at Bethel and Dan, and the Omride building at Samaria, belong to a real ninth-century state known also from Assyrian and Moabite inscriptions.",
  },
  kg2: {
    theology:
      "Second Kings walks both kingdoms into exile. Reform under Josiah is real and not enough. The last scene is a Judahite king eating at a Babylonian table: judgment, and a thread that is not quite cut.",
    history:
      "Assyria destroys Samaria in 722. Babylon destroys Jerusalem and the temple in 586. Those dates are among the firmest in the Hebrew Bible, matched by archaeology and imperial records. Deportation was an imperial tool: elites moved, villages left behind, a temple tax replaced by a foreign court.",
  },
  ch1: {
    theology:
      "Chronicles retells Samuel and Kings for a community that has a temple again and no king on the throne. David is idealized as the founder of worship. Genealogy opens the book because belonging to Israel has to be proved after exile.",
    history:
      "The writer knows the earlier histories and also temple lists, guilds of singers, and the Persian-period need to say who may stand in the assembly. It is a priestly rereading, not an independent eyewitness of the tenth century.",
  },
  ch2: {
    theology:
      "Second Chronicles stays with Judah and measures kings by the temple: reform or neglect. Exile is explained as sabbath for the land, and the book ends with Cyrus told to rebuild the house.",
    history:
      "Cyrus took Babylon in 539 and issued policies that let displaced peoples restore local cults. The decree at the end fits that imperial habit. The chronicler's own horizon is the restored temple community, looking backward to explain how it lost the land and how worship resumed.",
  },
  ezr: {
    theology:
      "Ezra is return: altar, temple, and then a public reading of the law. The harsh break with foreign wives is the book's most troubling act, framed as a fear that the people will dissolve.",
    history:
      "The return was a small, uneven migration under Persian permission, not a mass restoration of the old kingdom. Temple rebuilding met local opposition. The marriage crisis reflects a minority community anxious about land, language, and identity inside an empire.",
  },
  neh: {
    theology:
      "Nehemiah builds a wall and a people at the same time. Debt release, sabbath, and the reading of the law are part of the same project as the stones. Security without a just community is treated as failure.",
    history:
      "Nehemiah is a Persian court official posted to a poor province. Wall-building is political: it changes who controls a city. The debt crisis, with children pledged for grain, is ordinary agrarian economics after bad years, and the book has him cancel it in public.",
  },
  est: {
    theology:
      "Esther never names God. Deliverance comes through timing, courage, and a diaspora woman who uses a palace against a decree. Purim remembers a threat of genocide that was reversed, and the book is honest that the reversal includes counter-killing.",
    history:
      "The setting is the Persian court, drawn with banquet, eunuchs, and irrevocable edicts. Whether the plot is court legend or a memory of a real crisis, it reflects how a minority lived: visible enough to be hated, close enough to power to survive by wit. The absence of the divine name fits a story set entirely in imperial rooms.",
  },
  job: {
    theology:
      "Job refuses the proverb that suffering proves guilt. His friends defend the system. God, when he speaks, does not explain the wager. He answers with the scale of the world. The theological shock is that a righteous person may argue with God and not be destroyed.",
    history:
      "The frame uses an old eastern tale of a righteous sufferer, a genre known across the ancient Near East. The poetry is Israel's, probably from the period when easy moral formulas had broken under experience. The friends talk like wisdom teachers. The whirlwind talks like a creator who will not be cross-examined on human terms.",
  },
  psa: {
    theology:
      "The Psalms are the prayer book of the temple and of the centuries after it. Praise, lament, royal song, and curse sit in one collection. They teach Israel to say rage, thanks, and trust in public words, including when God seems absent.",
    history:
      "Many superscriptions tie songs to David or to temple guilds. The collection grew over centuries: monarchic pieces, exile laments, and later hymns. Musical notes in the Hebrew titles belong to a liturgical performance we can only partly reconstruct. Individual prayers were also used as the voice of the whole people.",
  },
  pro: {
    theology:
      "Proverbs trains a person to live in a world God made with a grain. Wisdom is skill: speech, work, sex, money, and the fear of the Lord as the start rather than the end. The book knows that proverbs are not promises. Life can still break them.",
    history:
      "Short instructional sayings are a regional art, close to Egyptian instruction texts. The audience is often a young man of some means: courtyards, markets, and the danger of other men's wives. Later sections personify Wisdom as a woman calling in the street, a teacher rather than a secret.",
  },
  ecc: {
    theology:
      "Ecclesiastes, Qohelet, tests pleasure, work, and wisdom and calls them vapor. The fear of God remains, but it does not restore a tidy moral arithmetic. The book is in the canon as a permitted argument, not as a mistake.",
    history:
      "The voice is a late wisdom teacher, possibly in the Persian or Hellenistic period, watching labor, courts, and death with a cool eye. 'Under the sun' is the human horizon. The epilogue, which tidies the book toward commandment-keeping, may be a later hand steadying a disturbing text.",
  },
  sng: {
    theology:
      "The Song of Songs is love poetry. It celebrates desire and mutual delight and never pauses to moralize. Later Jewish and Christian readers also heard an allegory of God and the people. The poem itself does not say that. Both readings have a long life; the literal one is the poem's own voice.",
    history:
      "The forms sit beside Egyptian love songs: garden imagery, the body praised in sequence, lovers seeking each other through a city. It is not a wedding manual and not a hidden sex rite. It is art about longing, placed in the Writings, where Israel refused to leave desire outside scripture.",
  },
  isa: {
    theology:
      "Isaiah holds more than one horizon: judgment on Jerusalem and the nations, comfort to exiles, and a servant who suffers and is vindicated. Holiness and justice are not rivals. A people who fast and crush workers is told the worship is empty.",
    history:
      "Most historical scholars read the book as a collection from the eighth-century prophet in Assyria's shadow, through the Babylonian exile, into a later restoration. The traditional shape is one book under Isaiah's name. Either way, the politics are imperial: Assyria, Babylon, and then Persia, with Zion as a small city talking back to empires.",
  },
  jer: {
    theology:
      "Jeremiah is a prophet who fails in public for decades. He attacks temple confidence, weeps, and is treated as a traitor for telling Judah to surrender. The new covenant promise is born inside that failure, written on the heart because the older bond was broken.",
    history:
      "The backdrop is Babylon's rise and Jerusalem's last kings. Jeremiah's scroll is burned by a king and rewritten, a scene about how this book understands its own survival. Siege, famine, and deportation are described from inside the city, not from the victor's inscription.",
  },
  lam: {
    theology:
      "Lamentations sits in the ruins of 586 and will not hurry to a happy ending. It accuses God, remembers starvation, and still says that the steadfast love is not finished. Grief is given a form so it can be prayed.",
    history:
      "The poems are mostly acrostics, grief forced through the alphabet. The city is Jerusalem after the Babylonian destruction: walls down, elites gone, children starving. The speaker uses the voice of the city as a woman, a common ancient way of mourning a fallen capital.",
  },
  ezk: {
    theology:
      "Ezekiel is a priest in exile who sees the glory leave the temple and, much later, return. Responsibility shifts toward the person, not only the family curse. The dry bones are a people, not a general theory of the afterlife.",
    history:
      "The community is by the canals of Babylon, a deported elite. His strange signs, lying on his side, shaving his hair, are street theater in a refugee settlement. The vision of a new temple is a plan for a purity the exiles do not yet have land to build.",
  },
  dan: {
    theology:
      "Daniel tells court tales of fidelity under empire, then visions in which beast-kingdoms rise and fall. The son of man receives a kingdom that is not like theirs. The theological claim is that empires are temporary and that loyalty is possible inside them.",
    history:
      "The tales are set in Babylon and Persia. The visions, as most historical scholars read them, reach into the Greek period and the crisis under Antiochus IV, when the temple was desecrated. Apocalyptic writing uses beasts and numbers because open speech under a persecutor is dangerous. Resurrection appears here as a hope for the murdered faithful.",
  },
  hos: {
    theology:
      "Hosea takes a broken marriage as a sign of Israel's breach with God. The shock is not the scandal. It is that the wronged party still refuses to let go. Knowledge of God is defined as loyalty, not as information.",
    history:
      "The audience is the northern kingdom in its last decades, prosperous and about to meet Assyria. Baal worship, political alliances, and a fertility cult are the world of the argument. Marriage as a metaphor only works because marriage, in that society, was a covenant with legal weight.",
  },
  jol: {
    theology:
      "Joel reads a locust plague as the day of the Lord already in the fields, then turns to mercy and to a promise that the spirit will cross the old lines of age, gender, and slave status. Peter will later quote that promise at Pentecost.",
    history:
      "Locusts were an economic catastrophe, not a metaphor first: they eat the grain, the offering stops, and the priests have nothing to put on the altar. The book's two chapter-numberings, English and Hebrew, split the spirit oracle from the plague. The crisis fits a Judah that already knows the temple service.",
  },
  amo: {
    theology:
      "Amos, a herdsman from Judah, indicts the northern shrine for worship that covers exploitation. The day of the Lord, which the people want, will be darkness if justice is missing. The famous line is that God hates festivals when the poor are sold for shoes.",
    history:
      "The setting is Jeroboam II's boom: ivory houses, oil, and a shrine at Bethel tied to the state. Amos names specific market abuses, false weights, and debt slavery. It is anthropology as accusation. Religion here is a state festival, and the prophet treats it as complicit.",
  },
  oba: {
    theology:
      "Obadiah is one chapter against Edom for standing aside, or worse, when Jerusalem fell. Kinship makes the betrayal worse. The book expects a day when mount Zion is restored and mount Esau is judged.",
    history:
      "Edom, south and east of the Dead Sea, is remembered in several exilic texts as exploiting Judah's collapse. Brother-people language comes from the Jacob and Esau story. The poem is political grief: neighbors looting a burned city.",
  },
  jon: {
    theology:
      "Jonah is a comedy with a sharp point. A prophet runs from a mission to the enemy capital, sulks when they repent, and cares more for a plant than for a city. The book argues that mercy is not Israel's private property.",
    history:
      "Nineveh was the Assyrian capital that had destroyed the northern kingdom. Sending a Hebrew prophet there is, in story terms, obscene. The great fish is told straight, in the style of a didactic tale rather than a naval report. The humor is part of the argument.",
  },
  mic: {
    theology:
      "Micah pairs judgment on rulers who skin the people with a hope that a small clan will produce a ruler. What God requires is put in one sentence: justice, loyal love, and walking humbly. Sacrifice is not refused; it is refused as a substitute.",
    history:
      "Micah is from Moresheth, a country town, speaking against Jerusalem's officials and prophets for hire. The Bethlehem oracle is local politics theologized: hope from an unimportant clan, not from the court. Land seizure by the powerful is the concrete crime.",
  },
  nam: {
    theology:
      "Nahum is a taunt over Nineveh's fall. There is almost no call to repent. The theological claim is that a predatory empire does not last, and that Judah may hear the news as relief.",
    history:
      "Nineveh fell to the Medes and Babylonians in 612. The poem enjoys the details of a siege ending: gates, plunder, and the silence of a cruel city. It should be read as the voice of people who had lived under Assyrian terror, not as a general license to gloat.",
  },
  hab: {
    theology:
      "Habakkuk asks how God can use a worse empire to punish a bad Judah, and he does not get a neat answer. He is told the righteous one lives by faithfulness, and he ends in a psalm of trust with the fields still empty.",
    history:
      "The violent nation on the horizon is Babylon. The dialogue form lets a prophet cross-examine God, which is itself a kind of faith. 'Write the vision on tablets' assumes a public, portable text in a crisis.",
  },
  zep: {
    theology:
      "Zephaniah announces a day of the Lord that searches Jerusalem itself, including the officials who think God will do nothing. A remnant is left, and the book ends with joy returning to Zion.",
    history:
      "The reign named is Josiah's, before or beside the reform. The enemies listed are real neighbors and imperial powers. 'The day of the Lord' is a prophetic phrase for a historical reversal, not first a map of the end of the planet.",
  },
  hag: {
    theology:
      "Haggai's whole message is to rebuild the temple now. The people's poor harvests are tied, in his preaching, to the fact that they paneled houses while the house of God lay in ruins. Glory is promised to a building that looks disappointing.",
    history:
      "The date is concrete: 520, under Darius, with Zerubbabel and the high priest Joshua. The community is small and economically thin. A temple in that world is not only a chapel. It is the economic and legal center of a people without a king.",
  },
  zec: {
    theology:
      "Zechariah sees horses, a lamp, and a high priest in filthy clothes, and he pushes the hopes of David onto a priest and a governor because there is no king. Later chapters grow more apocalyptic: a pierced one, a fountain, nations coming up to the feast.",
    history:
      "The early visions belong with Haggai's years, the temple rebuild under Persia. Night visions are a known way of authorizing a political program: who is clean to serve, whether a crown is allowed. The second half of the book reads like a later collection, and scholars usually treat it as such.",
  },
  mal: {
    theology:
      "Malachi answers a tired community that thinks service is pointless. Tithes, divorce, and corrupt sacrifices are the complaints. The book ends by sending readers back to Moses and forward to a messenger, Elijah, before the day.",
    history:
      "The setting is the second temple, when the first enthusiasm has cooled. Priests are bored, offerings are second-rate, and mixed marriage and divorce are social facts. The Hebrew and English chapter breaks differ at the end: the 'sun of righteousness' is still chapter 3 in the JPS.",
  },
  mat: {
    theology:
      "Matthew tells Jesus as Emmanuel, God with us, and as Israel concentrated in one life: exodus, wilderness, law on a mountain. The sermon does not cancel the law. It presses it inward. The risen Jesus claims all authority and stays with the disciples to the end of the age.",
    history:
      "The gospel is a Jewish text, in tense conversation with synagogue communities after the temple's fall in 70. It uses scripture the way a scribe would, and it knows Pharisees as the rival interpreters of Moses. The Great Commission sits in a world where a Galilean movement is already crossing ethnic lines.",
  },
  mrk: {
    theology:
      "Mark is urgent and stark. The kingdom is near, the disciples misunderstand, and the messiah is revealed most clearly on the cross. The first confession that Jesus is son of God from a human voice comes from the Roman executioner.",
    history:
      "Most scholars think Mark is the earliest narrative gospel, written around the Jewish-Roman war. It explains a suffering messiah to people who had no category for one. The pace, the secrecy, and the abrupt original ending all fit a community that does not yet own the story as triumph.",
  },
  luk: {
    theology:
      "Luke's Jesus is aimed at the poor, the sick, the outsider, and the lost inside Israel. Meals are theology. The Spirit drives the story from the womb to the ascension, and the same Spirit will drive Acts. Salvation is release, not only a verdict.",
    history:
      "The preface claims investigation in the manner of a Hellenistic history. The social world is patronage, debt, and honor. Tax collectors, widows, and Samaritans are not random color. They are the people a status system puts at the edge, and the narrative keeps putting them in the middle.",
  },
  jhn: {
    theology:
      "John begins before the creation with the Word, and then says the Word became flesh. Signs reveal glory, dialogues reveal misunderstanding, and love is defined as a foot-washing and a death. The book wants belief that leads to life.",
    history:
      "The community behind John speaks a language of synagogue expulsion and sharp debate over Jesus' identity. It is Jewish, not a later Gentile overlay, even where the argument with 'the Jews' has been misused. The festivals, the pool of Bethesda, and the temple courts are real Jerusalem geography.",
  },
  act: {
    theology:
      "Acts continues Luke: the Spirit makes a people, the table is shared, and the message moves from Jerusalem to Rome. The theological tension is who belongs, and on what terms, when Gentiles receive the same gift.",
    history:
      "The cities are real, the titles of officials are often precisely local, and the riots match the economics of temples and guilds. Paul is a Roman citizen and a Pharisee working the synagogue network of the diaspora. The speeches are composed in the style of ancient history, which put fitting words in a speaker's mouth.",
  },
  rom: {
    theology:
      "Romans argues that God has one way of setting people right, Jew and Gentile, through the faithfulness of Jesus, received by trust. The law is holy and not the means of the rescue. The end of the argument is mercy, not a theory for its own sake.",
    history:
      "Paul writes to house churches in Rome he did not found, before a planned visit, with a practical problem: Jewish and Gentile believers learning to eat together. The letter's rhetoric is diatribe, a teaching style of questions and imagined opponents. The empire is the silent backdrop. Caesar is not named, and does not need to be.",
  },
  co1: {
    theology:
      "First Corinthians is pastoral theology for a gifted, chaotic church. Status, sex, food offered to idols, and showy spiritual speech are all brought under the cross. Love outranks ecstasy. Resurrection is not a metaphor; without it the whole thing falls.",
    history:
      "Corinth was a Roman colony, wealthy, status-obsessed, and full of temples. House churches reproduced the patronage of the city unless someone stopped them. Meat markets, lawsuits before pagan judges, and the Isthmian games are the street outside the letter.",
  },
  co2: {
    theology:
      "Second Corinthians defends a ministry that looks weak. Paul boasts of beatings, anxiety, and a thorn, because power is being made perfect in that. Reconciliation is the message and the method.",
    history:
      "The letter, which may stitch more than one note, answers rivals who arrived with letters of recommendation and a more impressive style. Travel, collection for Jerusalem, and honor competition are the social facts. An apostle here is closer to a poor envoy than to a civic patron.",
  },
  gal: {
    theology:
      "Galatians is angry because Paul thinks the gospel is being added to. Gentile believers do not need to become Jews to belong to Abraham. The promise, not the later boundary markers, defines the family. Freedom is real, and it is not a license to consume each other.",
    history:
      "Circumcision, food, and calendar were the visible ways a male became and stayed Jewish in the diaspora. Asking Gentile men in Galatia for circumcision was a serious social demand, not a symbol only. Paul's own past as a zealous Pharisee is part of the argument.",
  },
  eph: {
    theology:
      "Ephesians sees the cross as the making of one new humanity from Jew and Gentile. The church is described as a body and a temple. Household life is pulled into that claim, which is why the letter both uses and unsettles the ordinary rules of a Roman house.",
    history:
      "Many scholars think a disciple of Paul wrote this in his name, in a more general style than the letters to a single crisis. The household code, wives and husbands, children, slaves, matches Greco-Roman moral teaching, then grounds it in Christ's self-giving. It does not abolish the household system. It puts a different lord inside it.",
  },
  php: {
    theology:
      "Philippians is joy written from custody. The center is a hymn: the one in the form of God takes the form of a slave and dies, and is exalted. Partnership in money and in suffering is how the church shares that pattern.",
    history:
      "Philippi was a Roman colony proud of its status. Citizenship language in the letter lands differently there. Paul is in prison, dependent on a gift carried by Epaphroditus, which in that culture creates a patronage bond he carefully honors without becoming owned by it.",
  },
  col: {
    theology:
      "Colossians sets Christ over every power and treats ascetic add-ons as a shadow. Fullness is in him, not in extra visions, food rules, or angel cults. The practical end is ordinary life retuned: speech, anger, households.",
    history:
      "The 'philosophy' opposed is hard to reconstruct: some mix of Jewish practice, local cult, and visionary discipline. Asia Minor was full of such combinations. Authorship is disputed. The cosmic Christ hymn may be older than the letter that quotes it.",
  },
  th1: {
    theology:
      "First Thessalonians is likely Paul's earliest letter. New believers are grieving their dead and afraid they have missed the Lord's coming. Paul tells them the dead are not left behind. Hope is communal, not an escape plan for the informed.",
    history:
      "Thessalonica was a free city on the Via Egnatia, with a strong imperial cult. Turning from idols had social cost: guilds, family rites, and civic festivals. The letter's warmth fits a young church Paul had to leave in a hurry.",
  },
  th2: {
    theology:
      "Second Thessalonians steadies people who think the day of the Lord has already arrived. It insists on staying at work. The 'man of lawlessness' is a figure of arrogant worship, not a puzzle key handed to later centuries first.",
    history:
      "Whether Paul or a follower wrote it, the letter answers idleness and panic in the same community. Manual labor was the normal life of the members. Apocalyptic restraint, telling people to keep working, is a social teaching as much as a prediction.",
  },
  ti1: {
    theology:
      "First Timothy orders a church in Paul's absence: prayer, qualified overseers, care for widows, and a warning against teachers who treat the faith as a speculation. The letter wants a community that can last.",
    history:
      "Most scholars read the pastoral letters as later than Paul, written in his name to settle churches into the second generation. Widows were a real welfare list. Overseers look partly like household managers because the church still met in houses. The instructions about women are among the most contested lines in the New Testament.",
  },
  ti2: {
    theology:
      "Second Timothy is a farewell. It passes on a trust, expects suffering, and treats scripture as enough equipment. Personal loyalty and doctrinal stability are the same charge.",
    history:
      "The names of friends, a cloak left at Troas, and parchments make the letter feel like a real last note, which is why many readers receive it as Paul's. Even scholars who date it later see it as a portrait of how the movement remembered his end in a Roman custody.",
  },
  tit: {
    theology:
      "Titus is told to appoint elders in Cretan towns and to teach a faith that shows up as sobriety and good work. Grace here trains a life. It is not opposed to one.",
    history:
      "Crete had a reputation in Greek proverb, which the letter quotes against it, for being a hard mission. The household instructions again mirror civic morals. The church is becoming visible enough to care what the surrounding city thinks.",
  },
  phm: {
    theology:
      "Philemon is Paul's request that a slave, Onesimus, be received as a brother. Paul does not write a general abolition law. He does make the old ownership morally impossible to keep unchanged, and he offers to cover any debt himself.",
    history:
      "Slavery in the Roman house was ordinary, brutal, and legal. A runaway, or a slave sent and now returned, stood in danger of severe punishment. The letter uses the honor codes of friendship and debt to corner a Christian owner. It is not a modern human-rights tract, and it is not a blessing of slavery.",
  },
  heb: {
    theology:
      "Hebrews argues that Jesus is the priest and the sacrifice the temple system was reaching for. The old covenant is not insulted. It is fulfilled and, in that sense, retired. Faith is the long loyalty of people who die without seeing the end.",
    history:
      "The author is unknown. The audience knows the scriptures in Greek and is tired, perhaps tempted to pull back from a public confession that costs them. The temple imagery is vivid. Whether the Jerusalem temple is still standing is debated. The logic works either way because it is about access to God, not about a tourism guide.",
  },
  jas: {
    theology:
      "James will not separate trust from practice. A faith that does not feed a sibling is dead. The tongue, the rich, and the patient poor are the tests. It is wisdom literature with Jesus' teaching in its bones.",
    history:
      "The 'twelve tribes in the dispersion' may be literal Jewish believers or the church pictured as Israel. The economic scenes are concrete: day laborers whose wages are withheld, and a court that favors the man in fine clothes. That is Roman provincial life.",
  },
  pe1: {
    theology:
      "First Peter writes to exiles and tells them their suffering is not a surprise. They are a priesthood and a people, and their ordinary conduct under pressure is the witness. Hope is a living inheritance, not an escape from the household.",
    history:
      "The addresses are provinces in Asia Minor. 'Exile' describes both social displacement and a theological identity. Household codes appear again, including for slaves suffering unjust masters. The letter does not romanticize that pain. It sets Christ's suffering beside it.",
  },
  pe2: {
    theology:
      "Second Peter answers scoffers who say the promised day is late. Delay is read as patience. The day will come like a thief, and the letter wants people found living in a certain way, not decoding a timetable.",
    history:
      "Most scholars think this is a later work in Peter's name, using a testament form, a hero's last words. It knows a collection of Paul's letters and calls them scripture, which itself suggests time has passed. The moral problem is teachers who turn freedom into appetite.",
  },
  jn1: {
    theology:
      "First John ties confession of Jesus come in the flesh to a life of love. Hate and claim of intimacy with God cannot share a mouth. The letter is pastoral, reassuring people whose community has split.",
    history:
      "The split seems to be over the reality of Jesus' humanity and over behavior. 'Antichrists' here are former insiders, not a single future figure. The warmth and the severity both fit a small network of house churches losing members.",
  },
  jn2: {
    theology:
      "Second John tells 'the elect lady,' likely a church, to keep the commandment of love and to refuse hospitality to teachers who deny Christ come in the flesh. Truth and welcome are both guarded.",
    history:
      "Traveling teachers depended on household hospitality. Shutting the door was a serious social act, the way a community policed a message before there were buildings or creeds. The letter is a short version of the same crisis as First John.",
  },
  jn3: {
    theology:
      "Third John praises Gaius for receiving strangers and rebukes Diotrephes for refusing them and spreading gossip. Authority in the church is already a struggle. The measure John uses is whether someone supports the mission.",
    history:
      "This is a glimpse of early church politics at the scale of a house: who controls the guest room, who will be put out. Letters of recommendation were the ordinary passport. Diotrephes is not described as a heretic. He is described as someone who loves to be first.",
  },
  jud: {
    theology:
      "Jude urges a community to contend for the faith against teachers who sneak in and turn grace into license. It remembers Israel in the wilderness, the angels who fell, and Sodom as warnings. Mercy still closes the letter.",
    history:
      "The letter quotes 1 Enoch, a popular Jewish apocalypse, as a recognized word. That shows a Jewish-Christian world where the canon's edges were still in use. The opponents are drawn in stock insults of the period. We know their effect, sexual and financial exploitation, better than their system.",
  },
  rev: {
    theology:
      "Revelation unveils the lamb who was slain as the one who actually reigns. Beast, whore, and Babylon are empire seen from underneath. The end is not an escape from the world. It is a city, a garden, and God dwelling with people. The invitation is endurance.",
    history:
      "The book is apocalyptic resistance literature, usually dated to Domitian's reign or the crisis after Nero. The seven cities are real Asian congregations under the pressure of imperial cult and trade guilds. 'Babylon' is Rome. The violence in the visions is symbolic judgment on a predatory system, written so that people who had no army could tell the truth about one.",
  },
};

const PASSAGES: Note[] = [
  {
    id: "gen-primeval",
    book: "gen",
    c1: 1, v1: 1, c2: 11, v2: 32,
    scope: "section",
    title: "The primeval history",
    theology:
      "Genesis 1–11 is the world before Abraham: creation, fracture, flood, and the scattering of languages. The claim is that the disorder is moral, not a flaw in the materials, and that God keeps starting again with a smaller group.",
    history:
      "These chapters speak the mythic dialect of the ancient Near East, creation and flood, in order to argue with it. Babylonian poems like Enuma Elish and Atrahasis are relatives, not sources copied line by line. Kingship, city-building, and violence are already the human problem before there is an Israel.",
  },
  {
    id: "gen-1-1",
    book: "gen",
    c1: 1, v1: 1, c2: 1, v2: 2,
    scope: "passage",
    title: "The first sentence",
    theology:
      "The line is a complete sentence in the King James and in the 1917 JPS: God creates, and the object is the whole. Later readers, including the 1985 JPS, hear the Hebrew as a clause, when God began, so that the deep is already there when the story starts. The claim either way is that the world is not self-made.",
    anthropology:
      "Verse 1 opens the Priestly source, which runs to 2:4a. It is not the oldest page in the Bible. Most critics place the Priestly writing in the sixth or fifth century BCE. The Song of Deborah, Judges 5, is the poem most often treated as older, along with the Song of the Sea in Exodus 15. The 'when God began' translation is part of the same question: how a Priestly account is supposed to start, not a change in the letters.",
    history:
      "Creation stories across the ancient Near East often begin with a temporal clause, when the heavens were not yet named. A freestanding first sentence is the less common choice, and it makes the opening sound like a title the compiler set over an older week-narrative.",
    words:
      "Bereshit is 'in the beginning,' or, if the verb is read as dependent, 'when God began.' Elohim is a plural noun with a singular verb. Bara is reserved for divine making. The King James and the 1917 JPS both print a complete sentence, 'In the beginning God created.' They do not follow Rashi's construct reading. A later Jewish translation is known for taking that road and opening with 'when.'",
    interpretationTitle: "Why the Torah begins here",
    interpretation:
      "Rashi's first comment asks why the Torah does not open with 'This month shall be for you,' the first commandment to Israel. His answer is that the beginning is there so Israel can say the earth belongs to its Creator, who assigned the land. On the grammar he reads bereshit as a construct, 'in the beginning of the creating,' not as a freestanding 'in the beginning.' Ibn Ezra disagrees and takes the verse as a complete sentence. Genesis Rabbah adds that the world was created with the letter bet, closed behind and open in front, so a person does not pry into what came before, only into what follows.",
  },
  {
    id: "gen-1-3",
    book: "gen",
    c1: 1, v1: 3, c2: 1, v2: 5,
    scope: "passage",
    title: "Creation by the spoken word",
    theology:
      "God speaks, and light appears. Command and result are one motion, which Jewish and Christian readings have taken as a sign of sovereignty: the world is addressed, not fought into being. Light is named before the sun and moon, which are not made until the fourth day. The first day is a distinction, not yet a solar measurement.",
    anthropology:
      "These lines sit inside the Priestly creation account. The refrain of evening and morning, and the sequence of separated days, are Priestly marks. The usual date is the sixth or fifth century BCE, well after the archaic poems. Judges 5, the Song of Deborah, remains the passage most often called the oldest Hebrew in the Bible.",
    history:
      "Light before the lamps that keep it is a pattern in ancient creation texts. Counting the day from evening to morning matches a liturgical calendar, nightfall opening the day, which later Jewish practice continues. The sun is demoted to a lamp. It is not a god.",
    words:
      "The Hebrew is yehi or, 'let light be,' then at once va-yehi or, 'and light was.' The command and the result are the same verb. Or means light, not shemesh, the sun. The 1917 JPS sets the speech off with a colon and quotation marks: And God said: 'Let there be light.' The King James does not quote it: And God said, Let there be light: and there was light. The wording of the event is the same in both. Neither translation says sun.",
    interpretationTitle: "The light set aside",
    interpretation:
      "Rashi, following the midrash, says the light of the first day was not for ordinary use. God saw that the wicked were not fit for it, and he stored it for the righteous in the time to come. The sun and the moon are not made until the fourth day, so this light is something else. Another line of interpretation says the lamps were created on the first day and only hung in the sky on the fourth. The Mishnah counts ten sayings by which the world was made. 'And God said' is one of them. Creation here is speech, not a tool in the hand.",
    alongside: { chapter: 1, v1: 14, v2: 19, label: "The lights of the fourth day" },
  },
  {
    id: "gen-1",
    book: "gen",
    c1: 1, v1: 1, c2: 2, v2: 3,
    scope: "passage",
    title: "The first creation account",
    theology:
      "God speaks a habitable world out of chaos and calls it good. Humans, male and female, are blessed inside that world, not parked above it as an afterthought. Rest on the seventh day is part of the creation, not a pause after it.",
    anthropology:
      "Genesis 1:1–2:4a is the Priestly source. The name is Elohim, the verb of making is bara, and the shape is a week. A compiler set this prose in front of another creation story: at 2:4b the Yahwist begins and the name becomes Lord God. The usual critical date for the Priestly writing is the Babylonian exile or the century after it, the sixth or fifth century BCE. That century is still argued. The comparison is firmer. The Song of Deborah in Judges 5 is the poem most often called the oldest Hebrew, with the Song of the Sea in Exodus 15 beside it. This chapter is later prose set at the front of the scroll.",
    history:
      "In surrounding empires the king was the image of the god, the one who represented divine rule. Genesis hands that title to humanity as such. The week of work and stop also founds Israel's later sabbath. It is cosmology with a social consequence: no one is the image and everyone else the raw material.",
    words:
      "Bereshit is 'in the beginning' or, as the grammar also allows, 'when God began.' Elohim is the word for God here, a plural form with a singular verb. Bara is reserved for divine making. Tov is 'good,' closer to 'fit for its purpose' than to a mood. Tselem, image, is a concrete representative, the way a statue in a temple stood in for a ruler.",
    interpretationTitle: "Ten sayings, and the image",
    interpretation:
      "The rabbis count ten sayings in this chapter, the 'and God said' lines by which the world was made. Each day is called good. On the sixth, 'very good' is read by the midrash as including the hard parts of a human life, not only the pleasant ones. Before the human is made, Genesis Rabbah pictures hesitation, a consultation, because this creature will be in the divine image and will also be able to spoil. The image is not beauty. It is that a human stands for God in the world, the way a seal stands for the one who owns it.",
  },
  {
    id: "gen-2",
    book: "gen",
    c1: 2, v1: 4, c2: 2, v2: 25,
    scope: "passage",
    title: "The human from the soil",
    theology:
      "The second account is intimate where the first was cosmic. The human is shaped and animated, given work and a limit, and completed by a partner who is an equal correspondent. Shame is absent. It arrives only in the next chapter.",
    history:
      "The scene is a planted garden in a dry landscape, the kind of royal garden ancient kings boasted of making. Life depends on water and soil. Kinship starts here as one flesh, a phrase about a new household, not about a feeling only.",
    words:
      "Adam is both 'the human' and, later, a name. Adamah is the ground. The human is ground that breathes. Nefesh chayyah, a living being, is used of animals too. The woman is built from the human's side, tsela, the same word as a side of the sanctuary. She is called ezer kenegdo, a strength corresponding to him, not an assistant in the later clerical sense.",
  },
  {
    id: "gen-3",
    book: "gen",
    c1: 3, v1: 1, c2: 3, v2: 24,
    scope: "passage",
    title: "The rupture",
    theology:
      "The break is a reach past a limit, then hiding. The consequences are agricultural pain, strained desire, and exile from the garden. Death enters as a return to soil. The text still clothes the pair and does not cancel the command to be fruitful.",
    history:
      "The snake is a creature, not yet the later devil of interpretation, though later readers, including the New Testament, heard the adversary in him. The punishments describe the actual economy of the ancient household: painful birth, contested marriage, and farming that fights the ground.",
  },
  {
    id: "gen-4",
    book: "gen",
    c1: 4, v1: 1, c2: 4, v2: 16,
    scope: "passage",
    title: "Cain and Abel",
    theology:
      "The first worship produces the first murder. God does not accept Cain's rage as a reason. The mark protects the killer from a cycle of revenge, which is already mercy inside judgment.",
    history:
      "Shepherd and farmer are the two oldest specialized livelihoods, and the story takes the side of the younger son's offering without explaining the chemistry of acceptance. Blood crying from the ground is an ancient way of saying that violence stains a place, not only a conscience.",
  },
  {
    id: "gen-flood",
    book: "gen",
    c1: 6, v1: 5, c2: 9, v2: 17,
    scope: "passage",
    title: "The flood",
    theology:
      "Violence fills the earth, and God grieves. The flood is un-creation, waters returning, and the ark is a fragile ordered space. Afterward God hangs up the bow and limits his own hand. The world is not restarted as innocent. It is restarted with a pledge.",
    history:
      "Flood stories are widespread; the Mesopotamian ones share the boat, the birds, and the sacrifice. Genesis differs in the reason, moral corruption, and in the ending, a covenant with all flesh, not a god annoyed by human noise. The bow is a weapon set aside in the clouds.",
  },
  {
    id: "gen-babel",
    book: "gen",
    c1: 11, v1: 1, c2: 11, v2: 9,
    scope: "passage",
    title: "Babel",
    theology:
      "A single project tries to make a name and a tower so the people will not be scattered. God scatters them anyway, by language. The judgment of unity-for-power sets up Abraham, who will be given a name he did not build.",
    history:
      "The tower is a ziggurat, the staged temple-mound of southern Mesopotamia, with its top imagined as a door of the gods. Babel sounds like Babylon. Brick and bitumen are the real building materials of that floodplain, where there is no stone. One language is told as an imperial dream.",
  },
  {
    id: "gen-abraham",
    book: "gen",
    c1: 12, v1: 1, c2: 25, v2: 18,
    scope: "section",
    title: "Abraham and Sarah",
    theology:
      "The promise is land, descendants, and a blessing that leaks outward. Abraham trusts and also schemes. Sarah's laughter and Hagar's expulsion are left in the story. Faith here is a long family argument, not a single feeling.",
    history:
      "The life is pastoral and mobile: tents, wells, a treaty at Beersheba, a burial cave bought in public so the claim is legal. Circumcision marks the male body as covenant property, a practice known in the region and here given a specific meaning. The heir is the whole crisis. Everything else waits on a child.",
  },
  {
    id: "gen-12",
    book: "gen",
    c1: 12, v1: 1, c2: 12, v2: 9,
    scope: "passage",
    title: "The call",
    theology:
      "Abram is told to go without a map, on the strength of a promise. Blessing is given in order to be a blessing. The story starts with departure, not with a moral résumé.",
    history:
      "Leaving kin was leaving your legal protection. A man's safety, marriage prospects, and burial were his clan's. The call is socially expensive before it is spiritually interesting.",
  },
  {
    id: "gen-15",
    book: "gen",
    c1: 15, v1: 1, c2: 15, v2: 21,
    scope: "passage",
    title: "The covenant of pieces",
    theology:
      "Abraham asks how he can know. God binds himself by passing between cut animals, a rite in which the one who walks the aisle takes the curse of breach. The promise is dated to a generation that will not see it, after a predicted slavery.",
    history:
      "Cutting a covenant is a known treaty gesture: the parties pass between pieces, calling the same fate on themselves if they break faith. Here only God, as fire and darkness, walks. Abraham is the witness, not the guarantor.",
  },
  {
    id: "gen-22",
    book: "gen",
    c1: 22, v1: 1, c2: 22, v2: 19,
    scope: "passage",
    title: "The binding of Isaac",
    theology:
      "The promise and the command collide: the child through whom descendants were sworn is the one demanded. Abraham obeys, and the story stops the knife. Later Jewish reading calls this the Akedah, the binding, and hears it as the most severe test of the covenant.",
    history:
      "Child sacrifice was known in the wider region and forbidden in Israel's later law. The narrative uses that horror and then refuses it. A ram caught in a thicket becomes the provided animal. The place is tied, in the telling, to the mountain where the temple will stand.",
  },
  {
    id: "gen-jacob",
    book: "gen",
    c1: 25, v1: 19, c2: 36, v2: 43,
    scope: "section",
    title: "Jacob",
    theology:
      "The younger son cheats and is cheated, loves one sister and is given the other, and wrestles a blessing out of a night. Israel, the people, is named after a man who limps. Election in this section is not a reward for charm.",
    history:
      "The household is polygynous, with two wives, two maidservants, and twelve sons who become tribes. Rivalry among mothers is rivalry among future clans. Household gods, the teraphim Rachel steals, were a real form of family religion and inheritance claim.",
  },
  {
    id: "gen-32",
    book: "gen",
    c1: 32, v1: 22, c2: 32, v2: 32,
    scope: "passage",
    title: "The wrestling at the Jabbok",
    theology:
      "Jacob is renamed Israel, 'he struggles with God,' and he leaves blessed and injured. The identity of the assailant stays half-hidden. The people will be those who contend with God and survive.",
    history:
      "The ford is a border. Jacob is about to meet the brother he cheated, and he has already divided the camp like a man expecting slaughter. Name-change in this world is a change of status. A wound in the hip is carried into a food taboo, the sciatic nerve, still observed in later Jewish practice.",
  },
  {
    id: "gen-joseph",
    book: "gen",
    c1: 37, v1: 1, c2: 50, v2: 26,
    scope: "section",
    title: "Joseph",
    theology:
      "A spoiled son is sold, rises in Egypt by interpretation and administration, and saves the family that betrayed him. Joseph's own summary is that they meant evil and God meant good. The book ends with a request to be buried in Canaan. Egypt is shelter, not home.",
    history:
      "Egypt's court, famine policy, and the reduction of farmers to dependents match how an ancient state actually handled grain. The Hyksos period shows that Semitic officials in Egypt are historically plausible, even if Joseph himself is not pinned to a dated inscription. Embalming and a coffin are Egyptian death practice inside a Hebrew story.",
  },
  {
    id: "exo-deliverance",
    book: "exo",
    c1: 1, v1: 1, c2: 15, v2: 21,
    scope: "section",
    title: "Out of Egypt",
    theology:
      "God hears slaves, reveals a name, judges the oppressor, and brings the people through the sea. The goal is worship, not only escape. Miriam's song is as old a layer as anything in the book.",
    history:
      "Forced labor, a state afraid of an immigrant population, and midwives caught between a decree and their work are a recognizable imperial pattern. The plagues strike the Nile economy. Passover is founded as a night ritual of blood, bread, and haste, a family's liturgy before it is a national holiday.",
  },
  {
    id: "exo-3",
    book: "exo",
    c1: 3, v1: 1, c2: 3, v2: 15,
    scope: "passage",
    title: "The name at the bush",
    theology:
      "The God of the ancestors now ties himself to a present rescue. 'I am who I am' is less a metaphysical definition than a promise of presence: I will be there. The name is given so Israel can call.",
    history:
      "A bush that burns without being consumed is theophany at a sacred site, Horeb, the mountain of God. Moses is a fugitive shepherd with an Egyptian name, the kind of border figure who can speak to both sides. Midianite kinship, Jethro's household, is his protection.",
    words:
      "Ehyeh asher ehyeh uses the verb 'to be.' The divine name YHWH is built from the same root. The 1917 JPS, like the KJV, prints 'I AM THAT I AM.' The 1985 JPS is known for spelling the name as the letters YHWH and for hearing the phrase as 'I will be what I will be,' presence rather than a frozen essence. Out of respect for the name, Jewish reading often says Adonai, my Lord, which is why English Bibles print LORD in small capitals.",
  },
  {
    id: "exo-12",
    book: "exo",
    c1: 12, v1: 1, c2: 12, v2: 28,
    scope: "passage",
    title: "Passover",
    theology:
      "The rescue is to be eaten and retold. A lamb, bitter herbs, and unleavened bread become the way children learn who they are. The firstborn of Egypt die. Israel is spared by a sign, not by being harmless.",
    history:
      "The rite mixes an older spring sacrifice of herders with the memory of a night departure. Blood on the door marks a house as protected and as belonging. Unleavened bread is the food of people who cannot wait for dough to rise, and it becomes a permanent annual practice.",
  },
  {
    id: "exo-20",
    book: "exo",
    c1: 20, v1: 1, c2: 20, v2: 17,
    scope: "passage",
    title: "The ten words",
    theology:
      "The commands begin with a rescue, not a threat: I brought you out. Exclusive loyalty, the sabbath, parents, and the neighbor's life, marriage, property, name, and household follow. The law is the shape of freedom, given to people who have just left a slave-state.",
    history:
      "Treaty form again: the great king identifies himself, then states the terms. The sabbath interrupts the labor a state can extract. The ban on coveting reaches into desire because households were economic units, and taking a neighbor's wife or slave was taking their livelihood. Numbering differs. The JPS gathers several short commands into fewer verses than the KJV.",
    words:
      "The Hebrew verb in 'you shall not kill' is ratsach, unlawful killing, not every taking of life. The same Torah commands capital punishment and war. The 1917 JPS prints 'murder.' The KJV prints 'kill.' That is a real difference in English, and the Hebrew leans toward the JPS.",
  },
  {
    id: "exo-tabernacle",
    book: "exo",
    c1: 25, v1: 1, c2: 40, v2: 38,
    scope: "section",
    title: "The tent and the calf",
    theology:
      "Instructions for a dwelling are interrupted by a golden calf, and then the tent is built anyway. Presence is gift, not a mood Israel can sustain. The book ends with the glory filling the tent so thickly that Moses cannot enter.",
    history:
      "The calf is a throne animal. In the region, gods stood on bulls. Israel makes a familiar religious object at the moment of anxiety. The tabernacle's joinery, lamps, and priestly vestments are elite craft, described the way a royal workshop would describe them, then assigned to a movable camp.",
  },
  {
    id: "lev-offerings",
    book: "lev",
    c1: 1, v1: 1, c2: 7, v2: 38,
    scope: "section",
    title: "The offerings",
    theology:
      "The sacrifices are not one thing. Some are wholly burned as a gift, some are eaten by priests, some are shared as a meal, some repair impurity or guilt. Blood is life, placed where God and the people meet. The system assumes that disorder can be ritually faced, not only regretted.",
    history:
      "An altar economy supported priests and also fed worshippers. The shalom offering was a feast. The chatat, often translated sin offering, is understood by many scholars as a purification offering, cleaning the sanctuary so that the presence can stay. That reading changes the picture from payment to maintenance of a holy space.",
  },
  {
    id: "lev-purity",
    book: "lev",
    c1: 11, v1: 1, c2: 15, v2: 33,
    scope: "section",
    title: "Purity",
    theology:
      "Food, skin, and bodily discharge mark a person as fit or unfit to approach the holy. Impurity is contagious and usually temporary. It is not the same thing as sin, though neglect of it becomes one.",
    history:
      "Anthropologically, these rules draw a map of the body and the kitchen onto a temple-centered world. Animals that chew the cud and part the hoof are 'like' the flock Israel already lives from. Childbirth, menstruation, and abnormal discharge take people out of circulation for a time, which had real effects on women's movement. The text is priestly classification, not a hygiene manual, even where some rules overlap with caution about blood and death.",
  },
  {
    id: "lev-16",
    book: "lev",
    c1: 16, v1: 1, c2: 16, v2: 34,
    scope: "passage",
    title: "The day of atonement",
    theology:
      "Once a year the high priest goes behind the curtain. One goat is slaughtered as purification. One is sent away, carrying the people's sins into the wilderness. Access to the holiest place is real and almost fatal. Nadab and Abihu's death is why the chapter opens carefully.",
    history:
      "Yom Kippur becomes the center of the later Jewish year. The scapegoat rite is unusual in the Bible and vivid: an animal led out, an inhabited wilderness treated as the place impurity belongs. The high priest's linen, not his golden vestments, is what he wears when he goes in. Humbler clothes for the most dangerous room.",
    words:
      "Kapporet, the cover of the ark, is where blood is applied. English 'mercy seat' is already an interpretation. Kipper, the verb, means to wipe, cover, or pacify. Azazel is the name or the place associated with the live goat. Its exact sense was already debated in antiquity.",
  },
  {
    id: "lev-holiness",
    book: "lev",
    c1: 17, v1: 1, c2: 26, v2: 46,
    scope: "section",
    title: "The holiness code",
    theology:
      "Holiness is imitated: be holy because I am holy. That sentence governs sex, food, honesty in trade, and love of neighbor. The code ends with blessings and curses. Land can vomit out its inhabitants.",
    history:
      "This is a community imagining itself as distinct inside a region of shared customs. Banned sexual relations and banned worship practices are boundary marks. So is the command to leave the edges of the field. Holiness has a budget.",
  },
  {
    id: "lev-25",
    book: "lev",
    c1: 25, v1: 8, c2: 25, v2: 55,
    scope: "passage",
    title: "Jubilee",
    theology:
      "Land may be leased, not sold forever, because the land is God's and Israel is a guest. Debts release. People who have sold themselves regain their household. The theology of creation becomes economics.",
    history:
      "Kin groups, the bet av, held land. A bad harvest pushed families into debt slavery, a common Near Eastern pattern, and kings sometimes decreed a release to restore stability. Whether Israel ever ran a full fifty-year jubilee is uncertain. There is no clear extra-biblical record of one. The law still shows what the priests thought a just land tenure was.",
  },
  {
    id: "num-camp",
    book: "num",
    c1: 1, v1: 1, c2: 10, v2: 10,
    scope: "section",
    title: "The camp",
    theology:
      "Israel is arranged as a square around the tent, tribe by tribe. Holiness has an address. The census is for movement and war, a people counted because they are about to go.",
    history:
      "The numbers are huge for a desert population and are read by many scholars as symbolic, inflated by transmission, or as clan-counts rather than a modern headcount. The layout itself is the point: graded space, Levites as a buffer, and the presence in the middle like a royal tent in a military camp.",
  },
  {
    id: "num-6",
    book: "num",
    c1: 6, v1: 22, c2: 6, v2: 27,
    scope: "passage",
    title: "The priestly blessing",
    theology:
      "The priests put God's name on the people. Blessing is protection, a face turned toward you, and peace. It is a gift spoken, not a reward calculated.",
    history:
      "Two tiny silver scrolls from a tomb near Jerusalem, dated around the late seventh or sixth century, carry a form of this blessing. It is among the oldest biblical texts we possess as an object. Amulets mean the words were worn on the body, not only said in a shrine.",
  },
  {
    id: "num-spies",
    book: "num",
    c1: 13, v1: 1, c2: 14, v2: 45,
    scope: "passage",
    title: "The spies",
    theology:
      "The land is good and the people refuse it. Fear is treated as rebellion. The generation of the exodus will die in the wilderness, and their children will enter. Promise is not canceled by panic, but it can skip a generation.",
    history:
      "Sending scouts before an entry is ordinary warfare. The report of fortified cities and tall inhabitants matches how hill-country towns looked to pastoral newcomers. Grasshopper language is honor-shame: they feel looked at as nothing, and they accept that gaze.",
  },
  {
    id: "deu-sermon",
    book: "deu",
    c1: 1, v1: 1, c2: 11, v2: 32,
    scope: "section",
    title: "Moses' first charge",
    theology:
      "Memory is the duty. Do not forget the wilderness once you eat well. Love of God is commanded with the whole self, and the words are to be taught, worn, and written on the door.",
    history:
      "The Shema becomes the central Jewish confession, said morning and evening, and later written in the mezuzah and in tefillin. That practice takes this chapter literally: bind them, write them on the doorposts. Education here is parental and oral before it is institutional.",
  },
  {
    id: "deu-6",
    book: "deu",
    c1: 6, v1: 4, c2: 6, v2: 9,
    scope: "passage",
    title: "The Shema",
    theology:
      "Hear, Israel: the Lord is our God, the Lord alone, or the Lord is one. The sentence is both allegiance and identity. Love follows as a command that takes in heart, life, and strength, and it is proven by what children hear at home.",
    history:
      "In a world of many gods, 'alone' is a political and ritual claim: no other patron. Monotheism in the later philosophical sense grows from this loyalty. The words were meant to be recited, not only agreed with.",
    words:
      "Shema is 'hear,' and in Hebrew hearing includes obeying. Echad is 'one.' The syntax can be read as numerical oneness or as exclusive loyalty. The 1917 JPS says 'the LORD is one.' The 1985 JPS is known for 'the LORD alone.' KJV has 'the Lord our God is one Lord.' All three are trying to carry a compact Hebrew line. Ahav is love as covenant loyalty, the term used in treaties, not only affection.",
  },
  {
    id: "deu-laws",
    book: "deu",
    c1: 12, v1: 1, c2: 26, v2: 19,
    scope: "section",
    title: "The laws in the land",
    theology:
      "One sanctuary, a king who writes himself a copy of the law, prophets tested by truth, and a string of protections for the poor, the widow, the worker, and the animal. Worship and neighborhood are one covenant.",
    history:
      "Centralizing sacrifice, which Josiah will attempt, pulls power and pilgrimage toward Jerusalem and away from local high places. The king law is striking for the region: no many wives, no great herd of horses, no pile of silver. It is a portrait of Solomon written as a warning. Gleaning, pledged cloaks returned at night, and wages paid the same day are village ethics.",
  },
  {
    id: "deu-34",
    book: "deu",
    c1: 34, v1: 1, c2: 34, v2: 12,
    scope: "passage",
    title: "The death of Moses",
    theology:
      "Moses sees the land and does not enter it. God buries him. The greatest prophet dies outside the promise, and the people go on. Leadership passes to Joshua without a dynasty.",
    history:
      "An unknown grave blocks pilgrimage to a Moses shrine. That may be the point. The view from Mount Nebo over the Jordan is a real sightline. The chapter also admits, by narrating Moses' death, that someone besides Moses finished the book.",
  },
  {
    id: "jos-24",
    book: "jos",
    c1: 24, v1: 1, c2: 24, v2: 28,
    scope: "passage",
    title: "Covenant at Shechem",
    theology:
      "Joshua retells the story from Abraham to the land and demands a choice. The people say they will serve the Lord. He tells them they cannot, and they insist. The covenant is renewed with witnesses, including a stone.",
    history:
      "Shechem is a real pass city with a long shrine tradition, not a place invented for a speech. Public oaths, a written statute, and a standing stone are how ancient communities made an agreement durable. The ceremony admits that other gods are in the family's past.",
  },
  {
    id: "jdg-cycle",
    book: "jdg",
    c1: 2, v1: 11, c2: 2, v2: 23,
    scope: "passage",
    title: "The cycle",
    theology:
      "The pattern is stated so the reader will recognize it in every story that follows. Deliverers are raised because God is moved by groaning, not because Israel has a plan. Rest never becomes permanence.",
    history:
      "The judges are not courtroom magistrates. They are local military chiefs. The picture fits a highland society before a stable bureaucracy, with loyalty to a leader rather than to an office.",
  },
  {
    id: "sa1-8",
    book: "sa1",
    c1: 8, v1: 4, c2: 8, v2: 22,
    scope: "passage",
    title: "Asking for a king",
    theology:
      "The request is treated as a rejection of God's kingship, and it is granted anyway. Samuel lists what kings do. The people want it because the nations have it. The warning becomes the charter.",
    history:
      "The list is an anthropologist's notes on monarchy: sons for chariots, daughters for the perfume workshop, fields taken, a tithe on flocks. That is how Levantine states fed a court. The elders want a king to fight Philistine pressure. Security is the motive, and the cost is named in advance.",
  },
  {
    id: "sa2-7",
    book: "sa2",
    c1: 7, v1: 1, c2: 7, v2: 17,
    scope: "passage",
    title: "The promise to David",
    theology:
      "David wants to build God a house. God says he will build David a house, a dynasty. The promise is the root of later messianic hope: a son of David whose kingdom is made sure. It is not a blank check for every king who follows.",
    history:
      "Temple building is what ancient kings did to stabilize a reign. Nathan's oracle reverses the gift. Archaeologically, a large tenth-century temple in Jerusalem is hard to prove. The theological claim of a lasting house outlives the buildings.",
  },
  {
    id: "sa2-11",
    book: "sa2",
    c1: 11, v1: 1, c2: 11, v2: 27,
    scope: "passage",
    title: "David and Bathsheba",
    theology:
      "The king stays home in the season when kings go to war, sees, sends, and then arranges a death to cover a pregnancy. The chapter's last line is that the thing was evil in the Lord's eyes. The narrative does not call it love.",
    history:
      "A roof in a dense city is a private view onto other households. The king can send for anyone. Uriah the Hittite is a foreign professional soldier, more honorable in the scene than his employer. This is a story about royal seizure of a wife, a known abuse of ancient kingship, followed by a murder that uses the army as a tool.",
  },
  {
    id: "isa-6",
    book: "isa",
    c1: 6, v1: 1, c2: 6, v2: 13,
    scope: "passage",
    title: "The call in the temple",
    theology:
      "In the year a king dies, Isaiah sees a king who has not. Holiness is dangerous. A coal from the altar cleans his mouth, and the commission is grim: speak until cities are empty. Hope is a stump that can still sprout.",
    history:
      "Uzziah's death dates the vision to the mid-eighth century. The temple is imagined as the earthly room of a heavenly court, with seraphim, burning ones, as attendants. Prophetic calls in this culture authorize a speaker who has no office.",
  },
  {
    id: "isa-7",
    book: "isa",
    c1: 7, v1: 1, c2: 7, v2: 17,
    scope: "passage",
    title: "The sign to Ahaz",
    theology:
      "Ahaz is told to trust God rather than Assyria while two neighbors squeeze him. The sign is a child, Immanuel, God-with-us, born to a young woman, and the threat of those two kings will fail before the child knows how to choose. Matthew will later hear the birth of Jesus in this promise. The chapter's own horizon is Ahaz's crisis.",
    history:
      "This is the Syro-Ephraimite war, around 735. A small Judah is deciding whether to become Assyria's client. That choice will cost tribute and, in time, idolatry imported with the alliance. The sign is political reassurance before it is a far prophecy.",
    words:
      "Almah is a young woman of marriageable age. Betulah is the more specific word for virgin, and it is not the word here. The KJV says 'virgin,' following a long Christian reading and the Greek parthenos used in the old Greek Bible. The 1917 JPS says 'young woman.' Both translations are arguing, in public, about one Hebrew noun.",
  },
  {
    id: "isa-40",
    book: "isa",
    c1: 40, v1: 1, c2: 40, v2: 11,
    scope: "passage",
    title: "Comfort",
    theology:
      "Speak tenderly to Jerusalem. Her term of service is over. A road is prepared, and the word of God outlasts grass. The arm that rules is the arm that gathers lambs. Comfort is not denial of the exile. It is the announcement that exile has a limit.",
    history:
      "The voice fits the late exile, when Babylon is weakening and a return can be imagined. Roads through the desert are how armies and deportees actually moved. 'All flesh is grass' is the scale of empires set next to a word that does not dry up.",
  },
  {
    id: "isa-53",
    book: "isa",
    c1: 52, v1: 13, c2: 53, v2: 12,
    scope: "passage",
    title: "The servant",
    theology:
      "A figure is disfigured, rejected, and treated as struck by God, and the poem says he bore the community's iniquity. Healing is in his wounds. Israel has been called servant in nearby chapters. Christian reading from the beginning heard Jesus. Jewish reading has heard Israel, or a righteous remnant. The poem is strong enough to carry both arguments, and it does not label itself.",
    history:
      "The exile produced reflection on innocent suffering, including the suffering of the faithful inside a punished nation. Disfigurement and silence before shearers use the ordinary violence of prisoners and of slaughter. The exaltation at the start and the end frames the humiliation as a task, not an accident.",
  },
  {
    id: "jer-31",
    book: "jer",
    c1: 31, v1: 31, c2: 31, v2: 34,
    scope: "passage",
    title: "A new covenant",
    theology:
      "The old bond was broken. The new one is not a different God. It is the law written on the heart, and a forgiveness that lets instruction start again. Everyone, from least to greatest, knows the Lord. Mediation is not abolished so much as spread.",
    history:
      "Jeremiah says this while the old covenant institutions, king and temple, are failing. A law in the heart answers a community that is about to lose the building where the law was kept. Later, the New Testament will take this paragraph as its name for itself.",
  },
  {
    id: "ezk-37",
    book: "ezk",
    c1: 37, v1: 1, c2: 37, v2: 14,
    scope: "passage",
    title: "The valley of bones",
    theology:
      "Dry bones are the whole house of Israel, saying their hope is lost. Breath enters, the same word as spirit and wind. The vision is national restoration before it is a doctrine of individual resurrection, though later readers rightly heard more in it.",
    history:
      "A valley of unburied bones is a battlefield or a massacre left without rites, the deepest dishonor. Exile felt like that. The prophet is told to preach to the dead, which is as hopeless a commission as Isaiah's, and then it works.",
  },
  {
    id: "amo-5",
    book: "amo",
    c1: 5, v1: 21, c2: 5, v2: 24,
    scope: "passage",
    title: "Let justice roll",
    theology:
      "Festivals, offerings, and songs are refused. What is wanted is justice and righteousness as a flood. Worship is not denied as such. It is denied as a cover.",
    history:
      "The festivals named are the state calendar. Selling the poor for a pair of sandals, a few verses earlier, is debt slavery for a trivial pledge. Amos is describing a market, not a mood. The shrine at Bethel made that economy feel blessed.",
  },
  {
    id: "mic-6",
    book: "mic",
    c1: 6, v1: 6, c2: 6, v2: 8,
    scope: "passage",
    title: "What is required",
    theology:
      "The worshipper offers more and more, up to the firstborn, and is told the requirement is already known: do justice, love loyalty, walk humbly with your God. Extravagant sacrifice is the wrong answer to a relational breach.",
    history:
      "The escalating offers mimic how people bargained with gods in a sacrificial culture, including the terrible logic of child offering. Micah cuts that ladder off. The three demands are social, covenantal, and modest.",
    words:
      "Mishpat is justice as a just decision, especially for people with less power. Chesed is loyal love, the bond that keeps a covenant when it is costly. Hatsnea lekhet is a humble, careful way of walking. Not one of the three is a feeling by itself.",
  },
  {
    id: "psa-22",
    book: "psa",
    c1: 22, v1: 1, c2: 22, v2: 31,
    scope: "passage",
    title: "Why have you forsaken me",
    theology:
      "The psalm starts in abandonment and ends in praise that includes the dead and the nations. Lament is allowed to be this stark and still be prayer. The Gospels put the opening line on Jesus' lips, reading his death inside Israel's prayer book.",
    history:
      "The JPS and the KJV number the superscription differently, so the famous cry is not the same verse number in both. The body images, bones, thirst, pierced hands in some readings of a difficult Hebrew verb, and lots cast for clothing, are why the crucifixion narratives echo this poem so closely. It was already a public prayer before it was a passion script.",
  },
  {
    id: "psa-23",
    book: "psa",
    c1: 23, v1: 1, c2: 23, v2: 6,
    scope: "passage",
    title: "The shepherd",
    theology:
      "The Lord is shepherd and host. The valley is not denied. Presence is the comfort, and the last word is dwelling, not escape. The psalm trusts a guide who also sets a table in front of enemies.",
    history:
      "Shepherd is a royal title across the ancient Near East. Kings called themselves shepherds of the people, often while shearing them. The psalm takes the title back for God. The table and the anointing oil shift the image from pasture to hospitality. You are a guest in a house that danger does not control.",
    words:
      "Ro'i is 'my shepherd.' Tsalmavet is traditionally 'the shadow of death.' Many modern readers, including the 1985 JPS, hear 'deep darkness,' a shadowed gorge. The 1917 stays close to the older 'valley of the shadow of death.' The Hebrew can carry both the literal dark and the mortal fear.",
  },
  {
    id: "psa-51",
    book: "psa",
    c1: 51, v1: 1, c2: 51, v2: 19,
    scope: "passage",
    title: "Create in me a clean heart",
    theology:
      "The prayer asks for mercy on the basis of God's loyalty, not the pray-er's record. Sin is against God even when a person was harmed. Sacrifice is postponed until the heart is true, and then it returns. The superscription ties the psalm to David after Bathsheba.",
    history:
      "Hyssop, washing, and broken bones are ritual and bodily language from the temple world. A clean heart is asked with the verb bara, the creation verb, which admits the speaker cannot renovate himself. The closing prayer for Zion shows the individual lament being used by the whole city.",
  },
  {
    id: "psa-137",
    book: "psa",
    c1: 137, v1: 1, c2: 137, v2: 9,
    scope: "passage",
    title: "By the rivers of Babylon",
    theology:
      "Memory of Zion is refused as entertainment for captors. The blessing on the person who remembers Jerusalem becomes a curse on Babylon's children. The psalm does not tidy that rage. It lets deportees pray it.",
    history:
      "The canals of Babylon are the actual landscape of the exile. Harps hung up are a guild of temple singers with no temple. The final lines use the warfare convention of a siege, in which infants were not spared, and they turn it back on the empire that did it. It is hatred spoken to God rather than acted.",
  },
  {
    id: "job-38",
    book: "job",
    c1: 38, v1: 1, c2: 38, v2: 18,
    scope: "passage",
    title: "The whirlwind",
    theology:
      "God does not explain the prologue's wager. He asks Job where he was when the world was founded. The answer dethrones Job as the center of the moral universe without calling him a liar. Scale is the reply.",
    history:
      "The questions move through masonry, the sea, dawn, and weather, the builder's knowledge a human does not have. In a culture where sages claimed to read suffering as a message, this chapter is a limit on wisdom itself.",
  },
  {
    id: "jon-book",
    book: "jon",
    c1: 1, v1: 1, c2: 4, v2: 11,
    scope: "passage",
    title: "Jonah",
    theology:
      "The outsider sailors and the enemy city repent faster than the prophet. Jonah would rather die than share mercy. The book's last word is God's pity for a city that does not know its right hand from its left, and for the animals.",
    history:
      "Tarshish is the far west, the opposite direction from Nineveh. A prophet booking passage is a comic use of real Mediterranean trade. Nineveh's size is told with storybook numbers. The plant that grows and dies overnight is the pettiest possible object lesson, which is the joke.",
  },
  {
    id: "dan-7",
    book: "dan",
    c1: 7, v1: 9, c2: 7, v2: 14,
    scope: "passage",
    title: "One like a son of man",
    theology:
      "Beasts come up from the sea. An ancient of days takes the throne. A human figure comes with the clouds and receives a kingdom that will not pass. Daniel is told the beasts are kings. The human one is the holy people, and later Jesus uses the phrase for himself.",
    history:
      "Sea monsters as empires are a known apocalyptic code. The court scene borrows the furniture of a great king's hall: thrones, fire, books. 'Son of man' in Aramaic can simply mean a human. Here the humanity is the contrast with the beasts. Israel's hope is pictured as the opposite of predatory rule.",
  },
  {
    id: "mat-5",
    book: "mat",
    c1: 5, v1: 1, c2: 5, v2: 12,
    scope: "passage",
    title: "The beatitudes",
    theology:
      "Blessing lands on the poor in spirit, the mourners, the meek, the hungry for justice, the merciful, the pure, the peacemakers, and the persecuted. The kingdom is announced as a reversal of who is doing well. It is not a list of spiritual hobbies.",
    history:
      "A teacher seated on a hillside matches Jewish teaching posture. Luke's version says 'poor' and 'hungry' without 'in spirit,' and Matthew's wording has been read both as spiritualized and as the same poor seen from inside. In a Galilee of tenants and taxes, 'blessed are the poor' is a social claim.",
  },
  {
    id: "mat-6",
    book: "mat",
    c1: 6, v1: 9, c2: 6, v2: 13,
    scope: "passage",
    title: "The prayer",
    theology:
      "The prayer is short, communal, and ordinary: the father's name, his reign, bread, debts, and rescue from trial. Forgiveness given and forgiveness received are locked together. It refuses religious display.",
    history:
      "Daily bread is a day-laborer's prayer. Debt forgiveness uses the same word as monetary debt, which in Galilee was not a metaphor first. 'Our Father' draws on Jewish prayer language. Jesus is not inventing the idea of God as father. He is handing a particular form to a group.",
  },
  {
    id: "luk-4",
    book: "luk",
    c1: 4, v1: 16, c2: 4, v2: 21,
    scope: "passage",
    title: "The sermon at Nazareth",
    theology:
      "Jesus reads Isaiah's release of captives and says the scripture is fulfilled in their hearing. The hometown first admires and then tries to kill him when he extends the grace to outsiders. The mission statement and the rejection arrive together.",
    history:
      "A synagogue service with a reading from the prophets and a seated comment is plausible first-century practice. Nazareth is a small village. The violence is a crowd pushing a man toward a cliff, honor outraged when a local will not prefer his own.",
  },
  {
    id: "luk-15",
    book: "luk",
    c1: 15, v1: 11, c2: 15, v2: 32,
    scope: "passage",
    title: "The two sons",
    theology:
      "A younger son burns the inheritance and is welcomed before he finishes his speech. An older son refuses the party. The father goes out to both. The story, told to critics of Jesus' table, is about who is willing to come in.",
    history:
      "Asking for the inheritance early is wishing the father dead in public. Hiring out to feed pigs is descent, for a Jewish hearer, below the food laws and below status. The robe, ring, and feast restore a son in front of the village, which is the only restoration that counts in an honor culture. The older brother's anger is socially intelligible. He has played by the rules.",
  },
  {
    id: "jhn-1",
    book: "jhn",
    c1: 1, v1: 1, c2: 1, v2: 18,
    scope: "passage",
    title: "The Word",
    theology:
      "The Word is with God and is God, the agent of creation, and then becomes flesh and takes up residence. Grace and truth are tied to a person, not only a law. The prologue is the gospel in advance.",
    history:
      "Logos was a living word in Jewish wisdom talk and in Greek philosophy. John uses a term both worlds could hear, then shocks it: the word became sarx, flesh, the mortal stuff Greek thought often wanted to escape. 'Dwelt' is the verb of pitching a tent, the tabernacle, now a human life.",
    words:
      "Logos is word, reason, and the intelligible order of things. Sarx is flesh, not a compliment in most Greek ears. Monogenes, often 'only begotten,' is closer to 'unique' or 'one of a kind.' The prologue is doing theology with a very small set of nouns.",
  },
  {
    id: "jhn-13",
    book: "jhn",
    c1: 13, v1: 1, c2: 13, v2: 15,
    scope: "passage",
    title: "The washing",
    theology:
      "Before the meal of his death, Jesus takes the slave's task. Peter resists because the status reversal is unbearable. The act is a pattern, not a performance. Love is defined as this kind of lowering.",
    history:
      "Roads were dust, dung, and distance. Washing feet was the work of the lowest slave or a courtesy a host assigned downward. A teacher doing it breaks the honor code of the room. The towel is an ordinary household object used as a claim about rank.",
  },
  {
    id: "act-2",
    book: "act",
    c1: 2, v1: 1, c2: 2, v2: 21,
    scope: "passage",
    title: "Pentecost",
    theology:
      "The Spirit comes on the gathered disciples and they speak in the languages of the diaspora. Peter reads it as Joel's promise, not as drunkenness. The church begins as understood speech, not as a private ecstasy.",
    history:
      "Pentecost, Shavuot, already drew pilgrims to Jerusalem. The list of nations is the Jewish diaspora plus a few converts, the actual map of who was in the city. Sharing languages reverses Babel's scatter without erasing the nations. They do not all start speaking one tongue. The crowd hears its own.",
  },
  {
    id: "rom-3",
    book: "rom",
    c1: 3, v1: 21, c2: 3, v2: 26,
    scope: "passage",
    title: "The righteousness of God",
    theology:
      "God's way of setting people right is shown apart from the law, though the law and the prophets witness it. It is for all who trust, and it shows God himself to be just while justifying. The cross is both gift and demonstration.",
    history:
      "Dikaiosyne, righteousness, belongs to covenant and to the courtroom. Paul is arguing inside Jewish scripture, especially the psalms, not against a cartoon of Judaism. 'Apart from law' means apart from boundary markers and performance as the basis, not that the law was a mistake.",
  },
  {
    id: "rom-8",
    book: "rom",
    c1: 8, v1: 31, c2: 8, v2: 39,
    scope: "passage",
    title: "Nothing can separate",
    theology:
      "If God is for us, the list of accusers fails. Trouble, blade, and powers are named and denied the last word. Love is located in Christ, not in the believer's grip.",
    history:
      "The list is not abstract. Famine, nakedness, sword, and peril are the résumé of Paul's travels and of a small movement under suspicion. 'Powers' includes the political and spiritual orders people actually feared.",
  },
  {
    id: "co1-13",
    book: "co1",
    c1: 13, v1: 1, c2: 13, v2: 13,
    scope: "passage",
    title: "Love",
    theology:
      "Tongues, prophecy, knowledge, and martyrdom are nothing without love. Love is patient and done with self-display. It outlasts the gifts the Corinthians are ranking. The chapter is a rebuke wearing the form of a hymn.",
    history:
      "The church is competing over spiritual status the way the city competes over patrons and rhetoric. Agape is chosen, not eros or philia. It is the love of choice and commitment. Paul spends it on a community that is suing itself and showing off.",
  },
  {
    id: "co1-15",
    book: "co1",
    c1: 15, v1: 3, c2: 15, v2: 8,
    scope: "passage",
    title: "The tradition of the resurrection",
    theology:
      "Paul passes on what he received: Christ died for sins, was buried, was raised, and appeared. The list of witnesses includes people still alive and ends with Paul himself, last and untimely. Resurrection is treated as a reported event before it is a doctrine.",
    history:
      "This paragraph is older than the letter, a creed-like summary from the earliest years. Naming Cephas, James, and the twelve ties the claim to known leaders a Corinthian could still ask. The argument only works if resurrection means a body, which is why the rest of the chapter fights the idea that the dead simply disappear.",
  },
  {
    id: "php-2",
    book: "php",
    c1: 2, v1: 5, c2: 2, v2: 11,
    scope: "passage",
    title: "The hymn",
    theology:
      "Christ, in the form of God, does not exploit that equality. He empties himself into slave form and death on a cross. Exaltation follows, and the name above every name is given, not seized. The church is told to share that mind.",
    history:
      "The piece is widely thought to be a hymn Paul quotes. Cross was a slave's and a rebel's death, the lowest public shame. 'Every knee' echoes Isaiah's God, and Paul puts it with Jesus. In a Roman colony, the claim that someone other than Caesar has the name above every name is not politically empty.",
    words:
      "Morphe is form, outward and real. Harpagmos is a thing to be grasped or exploited. Ekenosen, he emptied, is the verb behind later debates about kenosis. It is not defined here as losing divinity. It is defined as taking a slave's condition. Doulos is a slave, not a helper.",
  },
  {
    id: "heb-1",
    book: "heb",
    c1: 1, v1: 1, c2: 1, v2: 4,
    scope: "passage",
    title: "The son",
    theology:
      "God spoke in many pieces through the prophets and has now spoken by a son. The son is the radiance of God's glory and the one through whom the world was made. He is seated. The work is done.",
    history:
      "The opening is high Greek rhetoric, periodic and balanced, aimed at hearers who know both scripture and educated speech. Angels are mentioned because some were tempted to rank them as the mediators. The letter will spend chapters saying the son outranks angels, Moses, and the Levitical priest.",
  },
  {
    id: "rev-21",
    book: "rev",
    c1: 21, v1: 1, c2: 21, v2: 5,
    scope: "passage",
    title: "The city",
    theology:
      "A new heaven and earth arrive, and the holy city comes down. The promise is God dwelling with people, tears wiped, death finished. It is a marriage and a city, not a private cloud. The one on the throne says he makes all things new.",
    history:
      "New Jerusalem is the opposite of Babylon the whore, which is Rome the marketplace. A cube-shaped city later in the chapter echoes the holy of holies. The hope is urban and public: gates, nations, and light. For people under empire, the last picture is not Rome improved. It is Rome replaced by a city God lives in.",
  },
];

const COMPARES: Compare[] = [
  {
    book: "gen",
    c: 1,
    v: 1,
    note: "The KJV and the 1917 JPS both open with a complete sentence: in the beginning God created. The Hebrew bereshit bara can also be read as a dependent clause. The 1985 JPS is famous for taking that road, so that creation begins with a 'when,' and the watery deep is already there. The Hebrew word for God is not different. The grammar of the first verb is.",
  },
  {
    book: "gen",
    c: 1,
    v: 2,
    note: "The KJV says the Spirit of God moved on the waters. The 1917 JPS says the spirit of God hovered. Ruach is wind, breath, or spirit. Hovered matches a verb used of a bird over a nest. The 1985 translation is known for preferring an elemental reading, a wind from God, rather than the later doctrine of the Holy Spirit. Both readings are linguistically open.",
  },
  {
    book: "gen",
    c: 2,
    v: 7,
    note: "The KJV says God formed man of the dust of the ground. The pun is the anthropology: adam from adamah, the human from the humus. The 1917 says the Lord God formed man of the dust of the ground and breathed a living soul. Same picture, plainer about the breath.",
  },
  {
    book: "exo",
    c: 3,
    v: 14,
    note: "Both the KJV and the 1917 print 'I AM THAT I AM.' The Hebrew is a form of the verb to be, echoing the name YHWH. It can be heard as presence, 'I will be there,' rather than a definition of a supreme being. The 1985 JPS is known for rendering the name as YHWH and this line as 'I Will Be What I Will Be.'",
  },
  {
    book: "exo",
    c: 20,
    v: 13,
    note: "The KJV isolates 'Thou shalt not kill.' The 1917 JPS gathers murder, adultery, theft, and false witness into this one verse, and it says murder. Hebrew ratsach is illicit killing, not every taking of life. The verse numbers are not the same sentences here. Read the next KJV verses beside the rest of this JPS verse.",
  },
  {
    book: "deu",
    c: 6,
    v: 4,
    note: "The KJV has 'The Lord our God is one Lord.' The 1917 has 'the LORD our God, the LORD is one.' The 1985 JPS is known for hearing exclusive loyalty: the Lord alone. Echad means one, and the line is short enough to carry both a claim about God's uniqueness and a demand that Israel have no other patron.",
  },
  {
    book: "isa",
    c: 7,
    v: 14,
    note: "The KJV says a virgin will conceive. The 1917 JPS says a young woman. The Hebrew is almah. The Greek translation later used parthenos, virgin, and Matthew reads that Greek line as Jesus' birth. In Ahaz's own decade the sign is a child whose early years will outlast two enemy kings.",
  },
  {
    book: "psa",
    c: 23,
    v: 1,
    note: "Both editions agree on the line: the Lord is my shepherd. The 1917 prints LORD in capitals because the name is YHWH. 'I shall not want' is older English for 'I shall lack nothing,' not for a failure of desire.",
  },
];
