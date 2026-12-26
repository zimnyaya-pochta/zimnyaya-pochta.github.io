/* Topics for English wishes. Same idea as in reply.js: word beginnings, "=" means the whole word. */
window.REPLY_EN = {
  themes: {
    travel: "sea=|seas=|seaside|ocean|beach|travel|trip=|trips=|journey|vacation|abroad|flight|airplane|plane=|ticket|suitcase|resort|cruise|island|mountain|hiking|hike=|camping|tent=|roadtrip|japan|italy|georgia|iceland|paris|bali|thailand|vietnam|greece|spain",
    home: "home=|house|flat=|apartment|mortgage|renovat|refurb|kitchen|sofa|couch|balcony|cottage|housewarming|garden|move-in|roommate",
    rest: "rest=|resting|relax|sleep|nap=|naps=|silence|quiet|peace=|weekend|unwind|day-off|days-off|break=|laze|lazy|nothing=|slow=",
    work: "work=|works=|working|job|jobs=|office|boss|promotion|career|colleague|coworker|project|deadline|client|meeting|business|remote=|employer|freelanc|startup",
    money: "money|cash=|salary|bonus|million|billion|rich=|debt|loan|credit|wealth|raise=|income|dollars|euros|lottery",
    love: "romance|romantic|boyfriend|girlfriend|husband|wife=|wedding|marry|married|date=|dates=|dating|relationship|kiss|hug=|hugs=|soulmate|crush=",
    gifts: "gift|present=|presents=|phone|iphone|laptop|headphone|perfume|ring=|earring|necklace|book=|books=|console|playstation|bike=|bicycle|boots|dress=|watch=|sweater|pajamas|pyjamas|jewel|camera|blanket|scooter|toy=|toys=|lego|puppy|kitten|voucher|espresso"
  },
  gentle: "health|ill=|illness|sick=|sickness|disease|cancer|tumor|tumour|diagnos|surgery|disabled|remission|depress|anxiety|anxious|panic|burnout|died=|dead=|death|dying=|funeral|grief|grieving|mourn|lonely|loneliness|divorce|breakup|cheated|war=|wars=|abuse|abusive|infertil|miscarriage|pregnant|addiction|alcoholi|sober|recover|crying=|hospital|heartbroken|pain=",
  gentlePhrase: [
    /\b(i am|i feel|feeling|it is|been)\s+(so\s+|very\s+|really\s+)?(scared|sad|broken|hopeless|lost|alone|awful|hurting|empty)\b/,
    /\b(lost|losing|miss)\s+(my\s+)(late\s+)?(mom|mum|mother|dad|father|son|daughter|husband|wife|brother|sister|friend|grandma|grandmother|grandpa|grandfather|partner|baby|child)/,
    /\b(spend|spending|be|being|celebrat\w*|live|living|left)\s+(\w+\s+){0,3}(all\s+)?alone\b/,
    /\bno\s?(one|body)\s+(to\s+(talk|celebrate|spend|be)|left|around)\b|\blost\s+my\s+(job|home|house|dog|cat|pet)\b/,
    /\b(nobody|no one)\s+(needs|loves|likes|remembers|cares|wants)\b|\bbroke(n)?\s+up\b|\bget\s+(better|well)\b/
  ],
  urgent: [
    /\bnot\s+(want|wish)\s+to\s+(live|be\s+alive|exist|wake\s+up)(?!\s+(with|in\s+(?!this\s+world)|here|there|near|at|on|by|early|to|before|for|alone|like|so|without))/,
    /\bno\s+(reason|point|strength)\s+(to|in)\s+liv(e|ing)\b|\b(kill|hurt|harm|cut|cutting|hurting|killing)\s+myself\b|\bsuicid|\bself[- ]harm|\bend\s+(my\s+life|it\s+all)\b|\btake\s+my\s+(own\s+)?life\b/,
    /\b(want|wish|like|love)\s+to\s+(die|be\s+dead)\b(?!\s+(for|laughing|of))|\bwish\s+i\s+(was|were)\s+(dead|never\s+born)\b|\bnever\s+wake\s+up\b|\bcannot\s+go\s+on\b|\btired\s+of\s+(living|life)\b(?!\s+(with|in|here|at))/,
    /\b(want|wish|like|love)\s+to\s+disappear\b(?!\s+(to|into|for|in|from|on|with|somewhere)\b)/
  ],
  // Fixed expressions that would point to the wrong topic
  phrases: [
    [/\b(the )?rest of\b|\bstar wars\b|\bwork(ing)? out\b|\bworkout\w*|\bhome alone\b|\b(leave|left) (me )?alone\b|\balone time\b|\bsome time alone\b|\b(sick|tired) of\b/g, m => /sick|tired/.test(m) ? " no " : " "],
    [/\bdead(-| )?(tired|line|lines)\b/g, m => /line/.test(m) ? "deadline" : " "], [/\bdying (to|for)\b/g, " "], [/\bbook (a|an|the|my|our)\b/g, " "],
    [/\bwatch (a|the|tv|some|movies|more|my|our|all)\b/g, " "], [/\b(closer|close|next|near) to home\b|\b(work\w*|\w+ing) less\b/g, " "], [/\bdays? off\b|\btime off\b/g, " rest "], [/\bwork from home\b/g, " work "],
    [/\b(to|find|meet|fall in|in|true|real|my|some|new|a) love\b(?! to)|\blove of my life\b|\bfall in love\b/g, " romance "], [/\bnew year\b|\bat the moment\b|\bpresent moment\b/g, " "],
    [/\btickets? (to|for) (\w+ )?(\w+ )?(concert|theat\w+|ballet|opera|cinema|movies?|match|game|show|musical|festival)\b/g, " gift "],
    [/\bcannot wait\b|\bnot mind\b|\b(cannot|not) live without\b|\bnot (get |have |had )*enough\b|\bnever (been|had|seen|tried|owned)\b|\bnot (been|had|only|just)\b|\bcannot do without\b/g, " "]
  ],
  split: /[.,;:!?()]+|\s(?:but|and more|rather|instead i|want|would love|would like|need|wish for)\s/,
  no4: /^(no|not|never|cannot|stop|enough|less|fewer|except|nobody)$/, no2: /^(without|instead|nor)$/, skip: /^(and|or|the|a|an|to|of|any|more|my|some)$/,
  together: [["rest", "travel", "travel"], ["money", "work", "money"], ["love", "travel", "travel"], ["home", "gifts", "home"]]
};
