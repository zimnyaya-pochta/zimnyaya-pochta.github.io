/* English texts. Same rules as in texts.js: edit only the words inside the quotes.
   Replies come right after the name: "Sasha, " + reply. Never guess the reader's gender. */
window.TEXTS.en = {

  // "This year I…", up to 58 characters
  jokes: [
    "would rather skip this question",
    "sometimes went to bed before midnight",
    "paid the rent and hardly cried",
    "answered messages within the same month",
    "ate vegetables without being asked",
    "was good whenever I got enough sleep",
    "barely argued in the comments",
    "watered my plant, and it is still alive",
    "read the manual at least halfway"
  ],

  // Example letters in the windows. room: number of the room in img/rooms.webp, left to right, from 0.
  letters: [
    { room: 2, who: "Lena, 31", text: "This year I got a cat so that somebody at home would finally rest. Next year I'd like to rest at least as well as the cat." },
    { room: 3, who: "Tom, 27", text: "I bought twelve books and read one foreword. I'd love a week without the internet. Or at least one evening." },
    { room: 8, who: "Vera, 68", text: "I learned to make video calls, and now I mostly see my grandchildren's foreheads. I'd like to see all of them, at my table, on New Year's Day." },
    { room: 9, who: "Masha and Nick", text: "We bought the garland in September, so it wouldn't be like last time. We lost it in October. Please let things turn up right away next year." },
    { room: 11, who: "Tim, 35", text: "For five years I've been meaning to relearn one piece from music school. The neighbors don't mind so far. I want to play it to the end." },
    { room: 6, who: "Olga, 42", text: "I finally learned to cook for two and not for a whole platoon. This time, let the platoon come over." },
    { room: 5, who: "No name", text: "May I keep my wish to myself? Just let it work out." },
    { room: 1, who: "George, 29", text: "I put the tree up on November 23 and regret nothing. I want snow. Knee-deep, and right outside, so I don't have to go anywhere." }
  ],
  // Replies to specific words: word beginnings ("=" means the whole word), then the reply.
  details: {
      dog: ["dog=|dogs=|doggy|puppy|puppies|corgi|labrador|husky|dachshund", "I read the part about the dog twice. In my experience, first a person chooses a dog, and a week later the dog chooses which half of the sofa the person gets. Hang the leash by the door in advance."],
      cat: ["cat=|cats=|kitten|kitty", "I consulted my own cat about this. He looked at your letter, then sat on it, which around here counts as a yes. Don't throw away the gift boxes this year."],
      snow: ["snow=|snowy|snowfall|skiing=|ski=|snowboard|skating|skates=", "snow happens to be my department. I've sent your request upstairs and they promised to check the stock. Keep a shovel handy: everyone asks me for snow, and nobody ever asks to clear it."],
      sea: ["sea=|seaside|ocean|beach", "I understand about the sea. It's blue outside my window too, only solid. The reindeer are trying on sun hats and asking about parking, so keep your suitcase close."],
      hills: ["mountain|hiking|hike=|hikes=|camping|tent=", "mountains get my full approval: it's quiet and nobody calls. Do break in your boots first. I once crossed half the world in new ones and still remember it. Bring the bigger flask."],
      home: ["apartment|flat=|mortgage|housewarming|own\\s+place", "I read about your own place with a tape measure in my hand. The house elf wants to know where the slippers go, and I told him keys come first. A wide windowsill is noted separately."],
      fix: ["renovat|refurb|kitchen", "renovation is the only wish that takes years to come true. One skirting board in my workshop has been loose since last century, and it's holding. May yours end before your patience does."],
      sleep: ["sleep|nap=|naps=", "I asked the bears about sleep, since they're the professors here. They say it isn't about the alarm clock, it's about a good den and being left alone. Consider your blanket tucked in."],
      quiet: ["silence|quiet", "quiet is hard to wrap, the paper keeps rustling. After the first snow we have a whole forest of it, free of charge. Start with ten minutes without your phone and I'll top it up."],
      book: ["book=|books=|reading=|novel", "I understand about books: the pile by my bed is taller than the tree. Mrs. Claus says that buying books and reading them are two separate hobbies. I wish you time for both."],
      phone: ["phone|iphone|smartphone", "I wrote down the phone together with the model, so the elves won't carve a wooden one. They're old school. Drop a hint to someone close as well, a gift like this is easier to pull together."],
      music: ["guitar|piano|music|sing=|singing|violin|drums=", "music has my vote with both mittens. Neighbours get used to it first and then hum along, I've tested this with sleigh bells. Start with one song, but make it yours."],
      coffee: ["coffee|tea=|cocoa", "an excellent choice of drink. I don't harness the sleigh before a large mug either. May you have a morning when nothing gets cold because of someone else's urgent question."],
      boss: ["boss|promotion|colleague|coworker|career", "I studied the work question with my glasses on. The reindeer would like to add that a good boss sometimes pulls the sleigh too. May your work be noticed well before December."],
      chat: ["meeting|deadline|email|inbox|notification|zoom=|slack=", "I read about the meetings with sympathy. My schedule is better: one night a year and nobody asks if I can see their screen. I hereby declare muted notifications a valid excuse."],
      sport: ["gym=|fitness|running=|marathon|yoga|lose\\s+weight|exercise", "let's be honest about sport: I carry a sack all year and still need this size of coat. Start small, even a walk to the tree and back counts. Clementines don't."],
      kids: ["kids=|children|son=|daughter|grandkid|grandchild|toddler", "I smiled at the part about the little ones, we've been pen pals for years. They write briefly and to the point. Your own wish gets a place under the tree right next to theirs."],
      family: ["family|mom=|mum=|dad=|parents|grandma|grandpa|sister|brother", "the way you write about your people made me take my mittens off and read it again. A bigger table and spare chairs are the best holiday equipment. Call them before midnight does."],
      friends: ["friend", "friends are the kind of gift that turns up by itself and eats all the pie. I support this. Write to the group chat today: everyone is waiting for somebody else to do it."],
      car: ["car=|cars=|driving=|driver", "noted, a car. I have eight reindeer and still nowhere to park, so you have my sympathy in advance. May it start on the first try all winter."],
      study: ["study|studying|learn=|learning|exam=|exams=|degree|college|university|language", "I respect studying: I'm still learning postcodes myself. The secret is a little every day and not the whole night before. Lessons learned with a clementine stick better."],
      food: ["cake|chocolate|cookie|pie=|dessert|candy|dinner=", "I studied the menu and got hungry. Mrs. Claus moved your letter to a higher shelf because I went looking for a spoon. Eat the first plate in peace, before anyone asks you to pass the bread."],
      start: ["courage|brave|confidence|start\\s+over|fresh\\s+start|new\\s+life", "this wish needs less magic than a first step, and first steps are usually small and a bit awkward. On my first night I mixed up three chimneys. We sorted it out, and so will you."],
      time: ["more\\s+time|free\\s+time|time\\s+for|time\\s+to", "people ask for time more often than for gifts, and I scratch my beard every year. An extra hour doesn't fit in any box. But cross out one needless errand and the hour turns up by itself."]
  },


  replies: {
    travel: [
      "I've got your letter! I asked an elf to look for tickets. He wants to know if coming back is strictly necessary. Now I'm wondering about that too.",
      "I read it all and started daydreaming. The reindeer say long trips are not their department, yet they're already trying on sun hats. Keep your suitcase handy.",
      "nobody understands you like I do: it's thirty below outside my window all year round. Your wish is on page one, underlined twice, just in case there's room for me."
    ],
    home: [
      "your letter is here. I know all about homes: I've lived in this cabin for centuries and one skirting board is still missing. Your wish sits in plain sight, next to the tape measure.",
      "I'm looking at your letter with a floor plan in hand. Mrs. Claus says to start with a wide windowsill for tea. I think that's where a home begins.",
      "I wrote your wish down in large letters. The elves are already asking where to leave their slippers. I told them not to rush you."
    ],
    rest: [
      "I read your letter in a whisper so as not to wake anyone. Bears rest all winter and nobody asks them for a report. Follow their example, at least on weekends.",
      "here is your official permit to do nothing. Signed by me, sealed with snow. Valid immediately, no explanations required.",
      "Mrs. Claus suggested putting some silence under the tree. We can't wrap it yet because the paper rustles. But we're working on it."
    ],
    work: [
      "your letter is here. It's crunch time in my workshop too, so say no more. The reindeer asked me to pass this on: a good boss pulls the sleigh sometimes.",
      "I put my glasses on to read the part about work. In my experience, my own schedule is the best: one night a year, but what a night. I'll ask if anyone else is hiring like that.",
      "your wish is item one in the plan for next year. I am not scheduling a call about it. Consider that your first gift."
    ],
    money: [
      "your letter is here. My sack holds mostly mandarins, but their exchange rate is festive and very stable. I wrote your wish down and circled the amount, just in case.",
      "message received about the money. Mrs. Claus says to check the pockets of last year's coat. Start there while I look through mine: it's huge, and nobody has counted in ages.",
      "our accounts work like a Christmas tree: everything hangs by a branch and sparkles a little. Still, your wish is the first entry. One chocolate coin in advance."
    ],
    love: [
      "I read your letter and won't show it to anyone, not even Mrs. Claus. She guessed from my face anyway. Wishes like this need warmth and a little courage. The warmth is on me.",
      "in matters of the heart I'm not the boss, just the postman. An experienced one, though. A lot of good things begin with a simple “how are you?”",
      "a wish like this won't fit in a sack, so I'm carrying it separately, in my mitten. As for the midnight mandarin, I suggest sharing it."
    ],
    gifts: [
      "I've got your letter! A specific wish, I respect that. People write “surprise me”, and then they're surprised by mittens. Drop a hint to someone close as well, together we'll be quicker.",
      "written down, underlined and shown to the elves. They're already arguing about the bow. While they're busy, give one of your people a hint. It's safer that way.",
      "we've found a box for your wish. The cat found it first, though. Negotiations are under way."
    ],

    // Unknown topic, or several at once
    any: [
      "I've got your letter! I read it twice, the second time out loud so that Mrs. Claus could enjoy it too. Your wish is in my inside pocket, close to the warmth.",
      "thank you for writing. Grown-ups seem to think they're no longer allowed to. They are. Yours is on top of the pile.",
      "your letter made me smile into my beard. You can make a wish at any age, and I say that as a professional. You bring the mandarins, I'll bring my full attention."
    ],

    // Health, grief, loneliness: no jokes, no promises
    gentle: [
      "thank you for trusting me with this. I read it slowly and carefully. I won't promise miracles, but it matters to me that you said it. I hope there's someone near you to talk to, or just to be quiet with.",
      "I read your letter, and I won't be joking today. It isn't easy to write about this. Take care of yourself and take your time. If it gets heavy, call someone you trust, even late at night.",
      "I hear you. Not everything fits under a tree, and that's the honest truth. I hope these days bring you a little quiet, some hot tea and someone on your side."
    ],

    // Words about not wanting to live: only support and direct advice
    urgent: [
      "thank you for telling me. I'm a storybook Santa, and right now you need a real person beside you. Please don't stay alone with this: call someone you trust. If you are in danger, call your local emergency number now."
    ]
  },

  letter: { dear: ["Dear", "Santa Claus,"], name: "My name is ", year: "This year I ", wish: "For the holidays I'd love…" },
  card: { top: "An errand", from: "from Santa Claus", ask: "Please help me with one holiday mission.", to: "To", author: "Wished by", gift: "Gift", bye: "The mandarins are on me!", sign: "Santa Claus" },

  say: {
    windowOf: "Read the letter from this window: {who}",
    yourWindow: "Your window",
    title: "Winter Post: a letter to Santa for grown-ups",
    count: "{n} of {max}",
    letterAlt: "Letter: {wish}",
    cardAlt: "An errand from Santa Claus. To: {to}. Wished by: {from}. Gift: {gift}.",
    safeAi: "An AI writes the reply. It gets your wish and the “This year I” line, without your name. The site doesn't keep them. Please leave out surnames, addresses and phone numbers.",
    g6Ai: "In a couple of seconds and to the point: an AI writes the reply. It never gets your name, and we don't keep letters.",
    writing: "Santa is finishing the reply",
    noName: "Write a name or a nickname so Santa knows who to answer.",
    noWish: "Write at least one wish. Spaces are not enough.",
    noTo: "Write who the errand is for.",
    noGift: "Write what gift you would like.",
    noFrom: "Sign the card so it's clear whose wish this is.",
    restored: "Your previous letter is back.",
    cardFrom: "Card made here: https://zimnyaya-pochta.github.io/#en", letterFrom: "Letter written here: https://zimnyaya-pochta.github.io/#en",
    shareFailed: "The share menu didn't open. Download the picture and send it yourself.",
    hold: "If the file didn't appear, press and hold the picture and choose “Save”.",
    retry: "The picture couldn't be made. Your text is safe, please try again.",
    doneShare: "Check that everything is right. You choose who to send it to.",
    doneSave: "Check that everything is right. Download the picture and send it in any messenger."
  },

  // The rest of the page. Keys match data-t attributes in index.html
  page: {
    coverAlt: "Santa Claus winks and holds a finger to his lips",
    cover1: "Letter to", cover2: "Santa Claus", sub: "Grown-ups welcome.", start: "Write a letter",
    stamp: "Winter Post", back: "To the story",
    undoText: "This is a new sheet. You can still bring the previous letter back.", undo: "Restore letter",
    dear: "Dear Santa Claus,", why: "Santa will write back, then help you drop a gift hint to someone close.",
    name: "My name is", nameHelp: "A name or a nickname",
    year: "This year I…", yearHelp: "You can skip this", joke: "Another idea",
    wish: "For the holidays I'd love…",
    paper: "Paper", cream: "Cream", snow: "Snow", kraft: "Kraft",
    ink: "Ink", fir: "Pine", cherry: "Cherry", night: "Midnight",
    seal: "Seal the letter", safe: "It's a game: the site picks the reply itself. Your letter isn't sent anywhere, the text stays on your device.",
    kick: "You've got a reply", sign: "Yours, Santa Claus", toHint: "Drop a gift hint",
    thumb: "View my letter", saveLetter: "Download my letter", edit: "Edit", fresh: "New letter", made: "Site by Sasha", tg: "Message on Telegram", waiting: "Lighting the windows", music: "Music", sound: "Music and sounds",
    backReply: "To the reply", hint1: "Drop a hint", hint2: "about a gift",
    hintSafe: "You'll get a card with an errand from Santa. Only these three lines go on it, the letter itself stays with you.",
    to: "Who should get the hint?", toHelp: "For example, Max", gift: "What's the gift?", from: "Whose wish is it?",
    make: "Make the card", done1: "Your card", done2: "is ready",
    share: "Share", saveCard: "Download the card", editCard: "Edit the card",
    cta5: "Light up your window", o1: "Once, in every window", o2: "someone was waiting", o3: "Robin is *7*", o4: "and he wants a dog",
    o5: "This is serious. You can't settle it in the usual way, so it's time to write to Santa.",
    b6: "By morning", b7: "the letter was gone", b8: "Nobody asked for further proof.",
    c0: "Tear off a calendar page", cm: "December", l1: "The letter is on its way. We're waiting.", l5: "Too early for the tree. We checked, three times.", l12: "A hundred snowflakes, done. The carpet looks snowy too.",
    l20: "The mandarins hang in plain sight. Everybody knows how many are left.", l26: "Found the present behind the fur coat. Not telling anyone.", l30: "One day left. It's the longest one.", l31: "Today!",
    st0: "Statistics", st1: "May we count your visit? Yandex Metrica will set cookies but never see your letter.", st2: "Sure", st3: "No, thanks", st4: "Details", st6: "Statistics settings",
    st7: "If you agreed, the site loads Yandex Metrica. It sets cookies and receives the page address, IP address, browser and device details, time on the site and button clicks. This shows how many people write letters and where they get stuck.",
    st8: "Your name, letter, reply and gift are not sent to Metrica. Screen recording is off.", st9: "If you refused, the counter does not load. You can change your mind at the bottom of the page, “Statistics settings”.", st10: "Questions for the author:", st11: "Close",
    q17: "Robin at 17: headphones, backpack, eyes on the phone", q27: "Robin at 27: walking with bags of gifts, checking his watch", q34: "Robin at 34: sitting on a chair, scrolling a phone",
    f0: "Turn on the lamp", w1: "Take a look", w2: "into other windows", w3: "People in this building write to Santa too. Tap a bright window to read the letter.",
    w4: "These are examples.", w5: "We made up the neighbors and their letters. Yours won't appear here, only you can see it.",
    sample: "example", next: "Next window", mineToo: "Write my own", forYou: "For you", nightLine: "By morning the letter was gone",
    cta1: "Write like back then", cta2: "Get a clean sheet", cta3: "Continue my letter", cta4: "I want to write too",

    // The story, scene by scene. "1" is the small top line, "2" is the big one. A word between *asterisks* gets its own look
    a1: "Holidays once", a2: "began with a letter",
    k1: "Dear Santa Claus,", k2: "My name is Robin and I am 7. This year I listened to everybody. Almost always.",
    k3: "Please can I have a dog? If a dog is not possible, then a building set. If a building set is not possible, then a dog.",
    k4: "You already know about the vase. Sorry.", k5: "A child's drawing: a dog with one black ear, a star and a heart",
    b1: "Every family had", b2: "its own post",
    b3: "Ours ran through the freezer. The envelope went between the peas and the dumplings, and the door was closed very quietly.",
    b4: "In the morning the letter was gone. Nobody asked for further proof.",
    b5: "An old fridge. In the freezer, between peas and dumplings, stands an envelope with a red star",
    c1: "All December", c2: "we waited", c3: "The mandarins hung in plain sight. Everybody knew exactly how many were left.",
    c4: "We usually found the present a few days early, behind the fur coat. And honestly knew nothing about it until the big night.",
    c5: "A string bag full of mandarins", c6: "A wardrobe left ajar: a box with a red bow is badly hidden behind a fur coat",
    d1: "The night before", d2: "nobody slept", d3: "We were sent to bed early. We lay there honestly for about five minutes, then went to the window.",
    d4: "We breathed on the glass and rubbed a little circle. What if he was already in the yard, looking for our door?",
    d5: "Rub the glass to see the yard", d6: "A child stands on a stool, palms pressed against a frosted window",
    e1: "And then we", e2: "grew up", e3: "Nobody cancelled the miracle. It just moved a little lower every year.",
    p7: "Robin is 7. December plans", p71: "Wait for a miracle", p72: "Write to Santa", p73: "Cut out 100 snowflakes", p74: "Leave some mandarins",
    p17: "Age 17. Algebra notebook", p171: "Pass the exam", p172: "Hope for a miracle", p173: "Find a party", p174: "Tell Mom I'm at Lena's",
    p27: "Age 27. Daily planner", p271: "Close the year", p272: "Gifts for everyone, urgent", p273: "Miracle, if there's time", p274: "Tree? Can skip",
    p34: "Age 34", p34n: "31 tasks today", p341: "Report before lunch", p342: "Pick up parcel, code 4471", p343: "Who's bringing dessert?",
    p344: "Greet everyone on the list", p345: "Sleep (since November)", p346: "26 more tasks", p347: "Miracle",
    f1: "But the notebook page", f2: "is still there", f3: "At the very bottom of the pile.",
    f4: "Making a wish feels awkward for a grown-up. We're used to planning, approving and buying on sale. A letter is simpler: your name, how the year went and what you'd love.",
    f5: "It takes about five minutes and one mandarin.",
    f6: "A peeled mandarin and a red pencil",
    g1: "The post office", g2: "is open again", g3: "You write a letter", g4: "Pick the paper and the ink, seal the envelope. Wish for anything: the sea, some quiet, a bonus.",
    g5: "Santa writes back", g6: "Right away and with a sense of humor. The site picks the reply itself, your letter isn't sent anywhere.",
    g7: "Someone close gets a hint", g8: "On the card, Santa asks them for help with one holiday mission. All you have to do is look surprised.",
    g9: "A blue mailbox covered in snow with a bullfinch on top", g10: "Santa's hand in a green mitten holds out a sealed envelope",
    g11: "A card with an errand from Santa: give someone two tickets to the seaside",
    h1: "And the dog", h2: "did turn up", h3: "That letter took twenty-seven years. Yours will be faster.", h4: "The same person, now grown up, stands at the window holding a dog with one black ear",

    preview: "Card preview", bigger: "Enlarge the card",
    sealing: "The letter is being sealed", skip: "Skip",
    boxTitle: "Your letter", png: "Download PNG", close: "Close", big: "Card, large view", shut: "Close"
  }
};
