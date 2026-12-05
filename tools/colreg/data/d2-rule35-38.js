/* PART D · Rules 35 to 37 · PART E · Rule 38 */
(function () {
  var R = function (rule, o) { o.rule = rule; o.verified = false; o.short = o.short || ("Paragraph " + o.mark); COLREG.push(o); };
  var L35 = "In or near an area of restricted visibility, whether by day or night, the signals prescribed in this Rule shall be used as follows:";
  var S = function (id, mark, text, words, simple, example, app, know, q, rem, media) {
    R(35, { id: id, mark: mark, lead: L35, text: text, words: words, simple: simple, example: [example, "A direct maritime example is used because the provision is a sound signal."], app: app, know: know,
      why: ["In fog, sound is often the only way to know what an unseen vessel is."], how: ["Learn the signal by sound, not only by text. Check the automatic fog-signal timer settings on your ship."],
      test: [q], rem: rem, media: media, kup: ["State the signal.", "Explain what it tells other vessels.", "Sound and recognise it (assessed by sound exercise and bridge simulator)."] }); };

  S("35a", "(a)", "A power-driven vessel making way through the water shall sound at intervals of not more than 2 minutes one prolonged blast.",
    [["Making way through the water", "Moving through the water"], ["At intervals of not more than 2 minutes", "At least every 2 minutes"]],
    ["A power-driven vessel moving through the water in or near restricted visibility sounds one prolonged blast (—) at least every 2 minutes.", "This is the most common fog signal you will hear."],
    "You hear — every 2 minutes in fog: a power-driven vessel making way.",
    ["Fog closes in while your ship proceeds at reduced speed.", "What should the officer observe? Visibility.", "Which rule applies? Rule 35(a).", "What should the officer do? Start the fog signal: one prolonged blast at intervals of not more than 2 minutes.", "Why? Others must know a power-driven vessel is moving nearby."],
    ["Power-driven making way: — every 2 minutes or less."],
    { t: "k", q: "In fog, what does a power-driven vessel making way sound?", o: [["One prolonged blast at intervals of not more than 2 minutes.", "Rule 35(a)."], ["Two prolonged blasts every 2 minutes.", "That is stopped (35(b))."], ["One prolonged and two short.", "That is 35(c)."]] },
    "Power-driven, making way, in fog: one prolonged every 2 minutes.", "Audio with 2-minute timeline.");

  S("35b", "(b)", "A power-driven vessel underway but stopped and making no way through the water shall sound at intervals of not more than 2 minutes two prolonged blasts in succession with an interval of about 2 seconds between them.",
    [["Underway but stopped and making no way", "Not anchored, but not moving through the water"], ["In succession", "One after the other"]],
    ["A power-driven vessel underway but stopped sounds two prolonged blasts (— —), about 2 seconds apart, at least every 2 minutes.", "It means: I am underway, but not moving through the water."],
    "You hear — — in fog: a power-driven vessel stopped, drifting.",
    ["Your ship stops in fog to wait for a pilot.", "What should the officer observe? She is underway but stopped.", "Which rule applies? Rule 35(b).", "What should the officer do? Change the signal to two prolonged blasts every 2 minutes.", "Why? Others need to know you are not moving."],
    ["Power-driven, underway, stopped: — — every 2 minutes or less."],
    { t: "k", q: "What does a power-driven vessel underway but stopped sound in fog?", o: [["Two prolonged blasts, about 2 seconds apart, every 2 minutes or less.", "Rule 35(b)."], ["One prolonged blast.", "That is making way."], ["Bell rung rapidly.", "That is at anchor."]] },
    "Stopped in fog: two prolonged every 2 minutes.", "Audio.");

  S("35c", "(c)", "A vessel not under command, a vessel restricted in her ability to manoeuvre, a vessel constrained by her draught, a sailing vessel, a vessel engaged in fishing and a vessel engaged in towing or pushing another vessel shall, instead of the signals prescribed in paragraphs (a) or (b) of this Rule, sound at intervals of not more than 2 minutes three blasts in succession, namely one prolonged followed by two short blasts.",
    [["Instead of", "In place of"], ["One prolonged followed by two short blasts", "— • •"]],
    ["Six kinds of vessel sound one prolonged and two short blasts (— • •) at least every 2 minutes in fog, whether moving or stopped:", ["Not under command.", "Restricted in her ability to manoeuvre.", "Constrained by her draught.", "Sailing.", "Engaged in fishing.", "Towing or pushing."], "Memory aid: these are the vessels that are harder to manoeuvre or less free to act."],
    "You hear — • • in fog: a vessel that may not be able to keep out of your way, such as a fishing vessel, a sailing vessel or a tug with a tow.",
    ["In fog you hear — • • on your bow.", "What should the officer observe? A vessel of one of the six types.", "Which rule applies? Rule 35(c) and Rule 19(e).", "What should the officer do? Reduce to minimum steerage speed if it is forward of the beam, and navigate with extreme caution.", "Why? She may be towing, fishing or unable to manoeuvre."],
    ["NUC, RAM, CBD, sailing, fishing, towing or pushing: — • • every 2 minutes or less."],
    { t: "k", q: "In fog, what does a sailing vessel sound?", o: [["One prolonged followed by two short blasts.", "Rule 35(c)."], ["One prolonged blast.", "That is a power-driven vessel making way."], ["Four short blasts.", "That is a pilot identity signal."]] },
    "— • •: NUC, RAM, CBD, sail, fishing, towing.", "Audio and list graphic.");

  S("35d", "(d)", "A vessel engaged in fishing, when at anchor, and a vessel restricted in her ability to manoeuvre when carrying out her work at anchor, shall instead of the signals prescribed in paragraph (g) of this Rule sound the signal prescribed in paragraph (c) of this Rule.",
    [["Instead of the signals prescribed in paragraph (g)", "Instead of the anchor bell"]],
    ["A fishing vessel at anchor, and a RAM vessel working at anchor, do not ring the anchor bell. They sound — • • instead."],
    "You hear — • • from a stationary vessel in fog: it may be a fishing vessel or a RAM vessel at anchor.",
    ["In fog, radar shows a stationary target and you hear — • •.", "What should the officer observe? It may be anchored but working.", "Which rule applies? Rule 35(d).", "What should the officer do? Keep well clear.", "Why? Her gear or work may extend around her."],
    ["Fishing at anchor, RAM working at anchor: — • • instead of the bell."],
    { t: "k", q: "What does a RAM vessel working at anchor sound in fog?", o: [["One prolonged followed by two short blasts.", "Rule 35(d)."], ["The anchor bell only.", "Instead of the bell, she sounds — • •."], ["Nothing.", "She must sound a signal."]] },
    "Working at anchor in fog: — • •, not the bell.", "Audio.");

  S("35e", "(e)", "A vessel towed or if more than one vessel is towed the last vessel of the tow, if manned, shall at intervals of not more than 2 minutes sound four blasts in succession, namely one prolonged followed by three short blasts. When practicable, this signal shall be made immediately after the signal made by the towing vessel.",
    [["If manned", "If there are people on board"], ["One prolonged followed by three short blasts", "— • • •"], ["Immediately after the signal made by the towing vessel", "Just after the tug’s signal"]],
    ["A manned vessel being towed (or the last vessel of the tow) sounds — • • • at least every 2 minutes.", "When practicable, just after the tug’s — • •.", "So you hear — • • then — • • •: a tug and her tow."],
    "You hear — • • followed at once by — • • •: a tug and her manned tow.",
    ["In fog you hear — • • and then — • • • from a slightly different direction.", "What should the officer observe? A tug and tow.", "Which rule applies? Rule 35(c) and (e).", "What should the officer do? Keep well clear of both and of the line between them.", "Why? The tow line is invisible."],
    ["Manned towed vessel (or last of tow): — • • • every 2 minutes or less, after the tug if practicable."],
    { t: "k", q: "What does a manned vessel being towed sound in fog?", o: [["One prolonged followed by three short blasts.", "Rule 35(e)."], ["One prolonged followed by two short blasts.", "That is the tug."], ["Two prolonged blasts.", "That is stopped."]] },
    "— • • then — • • •: tug and tow.", "Audio of the pair of signals.");

  S("35f", "(f)", "When a pushing vessel and a vessel being pushed ahead are rigidly connected in a composite unit they shall be regarded as a power-driven vessel and shall give the signals prescribed in paragraphs (a) or (b) of this Rule.",
    [["Rigidly connected in a composite unit", "Locked together to act as one vessel"]],
    ["A rigid composite unit sounds like a power-driven vessel: — when making way, — — when stopped."],
    "A tug-barge composite unit in fog sounds one prolonged blast.",
    ["You hear — from a large target that AIS shows as a tug-barge unit.", "What should the officer observe? She is a composite unit.", "Which rule applies? Rule 35(f).", "What should the officer do? Treat her as a power-driven vessel.", "Why? She is regarded as one."],
    ["Composite unit: signals of 35(a) or (b)."],
    { t: "k", q: "What does a rigid composite unit making way sound in fog?", o: [["One prolonged blast.", "Rule 35(f) with (a)."], ["— • •.", "That is for towing/pushing not as composite."], ["— • • •.", "That is a towed vessel."]] },
    "Composite unit: sounds like a power-driven vessel.", "Audio.");

  S("35g", "(g)", "A vessel at anchor shall at intervals of not more than one minute ring the bell rapidly for about 5 seconds. In a vessel of 100 metres or more in length the bell shall be sounded in the forepart of the vessel and immediately after the ringing of the bell the gong shall be sounded rapidly for about 5 seconds in the after part of the vessel. A vessel at anchor may in addition sound three blasts in succession, namely one short, one prolonged and one short blast, to give warning of her position and of the possibility of collision to an approaching vessel.",
    [["Ring the bell rapidly for about 5 seconds", "Ring fast for 5 seconds"], ["At intervals of not more than one minute", "At least every minute"], ["Gong ... in the after part", "Gong at the back"], ["One short, one prolonged and one short", "• — •"]],
    ["A vessel at anchor in fog rings the bell rapidly for about 5 seconds at least every minute.", "At 100 m or more: bell forward, then gong aft for about 5 seconds.", "She may also sound • — • to warn an approaching vessel.", "Note: every 1 minute, not 2."],
    "You hear a rapid bell, then a gong further away: a large ship at anchor.",
    ["Your 190 m ship is anchored and fog sets in.", "What should the officer observe? Visibility and length.", "Which rule applies? Rule 35(g).", "What should the officer do? Ring the bell forward then the gong aft every minute, and sound • — • if a vessel approaches.", "Why? Others must know you are anchored there."],
    ["At anchor: bell ~5 s every minute; 100 m+: gong aft after bell; may add • — •."],
    { t: "k", q: "How often does a vessel at anchor in fog ring her bell?", o: [["At intervals of not more than one minute.", "Rule 35(g)."], ["Every 2 minutes.", "That is for vessels underway."], ["Every 5 minutes.", "Too long."]] },
    "At anchor in fog: bell every minute (gong aft if 100 m+), and • — • as a warning.", "Audio of bell and gong; anchorage scene.");

  S("35h", "(h)", "A vessel aground shall give the bell signal and if required the gong signal prescribed in paragraph (g) of this Rule and shall, in addition, give three separate and distinct strokes on the bell immediately before and after the rapid ringing of the bell. A vessel aground may in addition sound an appropriate whistle signal.",
    [["Three separate and distinct strokes", "Three clear single strokes"], ["Immediately before and after", "Just before and just after"], ["An appropriate whistle signal", "A suitable whistle signal"]],
    ["A vessel aground gives the anchor bell (and gong if required) plus three separate strokes on the bell before and after the rapid ringing.", "Pattern: ding, ding, ding — rapid ringing — ding, ding, ding.", "She may also sound a suitable whistle signal."],
    "You hear three bell strokes, rapid ringing, three strokes: a vessel aground. Shallow water nearby.",
    ["In fog you hear the aground bell signal.", "What should the officer observe? A vessel aground nearby.", "Which rule applies? Rule 35(h).", "What should the officer do? Check your position and depth at once and keep clear.", "Why? There is shallow water there."],
    ["Aground: three strokes + rapid bell + three strokes (plus gong if required); may add whistle signal."],
    { t: "k", q: "What is added to the anchor bell signal for a vessel aground?", o: [["Three separate and distinct strokes on the bell before and after the rapid ringing.", "Rule 35(h)."], ["Five short blasts.", "Not the aground signal."], ["Nothing.", "Strokes are added."]] },
    "Aground: 3 strokes, rapid ring, 3 strokes.", "Audio.");

  S("35i", "(i)", "A vessel of 12 metres or more but less than 20 metres in length shall not be obliged to give the bell signals prescribed in paragraphs (g) and (h) of this Rule. However, if she does not, she shall make some other efficient sound signal at intervals of not more than 2 minutes.",
    [["Shall not be obliged", "Does not have to"], ["Some other efficient sound signal", "Another good loud sound"]],
    ["A vessel 12 m to under 20 m need not ring the bell at anchor or aground, but if she does not, she must make another efficient sound signal at least every 2 minutes."],
    "A 15 m fishing boat at anchor in fog sounds her horn every 2 minutes instead of a bell.",
    ["You hear an unfamiliar horn from a stationary small target.", "What should the officer observe? It may be a small vessel at anchor.", "Which rule applies? Rule 35(i).", "What should the officer do? Keep clear.", "Why? Small vessels may use other signals."],
    ["12 to under 20 m: bell signals optional; otherwise another efficient sound every 2 minutes."],
    { t: "k", q: "Must a vessel of 15 metres at anchor ring the bell?", o: [["No, but if not she must make another efficient sound signal every 2 minutes or less.", "Rule 35(i)."], ["Yes, always.", "Not obliged."], ["No signal is required.", "Another signal is required."]] },
    "12–20 m at anchor: bell optional, another signal required.", "Audio.");

  S("35j", "(j)", "A vessel of less than 12 metres in length shall not be obliged to give the above-mentioned signals but, if she does not, shall make some other efficient sound signal at intervals of not more than 2 minutes.",
    [["The above-mentioned signals", "All the fog signals in this Rule"]],
    ["A vessel under 12 m need not give any of the Rule 35 signals, but if she does not, she must make some other efficient sound signal at least every 2 minutes."],
    "A small boat in fog sounds a portable horn every 2 minutes.",
    ["You hear a weak horn in fog every 2 minutes.", "What should the officer observe? A small vessel nearby.", "Which rule applies? Rule 35(j).", "What should the officer do? Slow down and navigate with caution.", "Why? Small vessels are poor radar targets."],
    ["Under 12 m: Rule 35 signals optional; otherwise another efficient sound every 2 minutes."],
    { t: "k", q: "What must a vessel under 12 m do in fog if she does not give the Rule 35 signals?", o: [["Make some other efficient sound signal at intervals of not more than 2 minutes.", "Rule 35(j)."], ["Nothing.", "A signal is required."], ["Show a searchlight.", "Not required."]] },
    "Under 12 m: any efficient sound every 2 minutes.", "Audio.");

  S("35k", "(k)", "A pilot vessel when engaged on pilotage duty may in addition to the signals prescribed in paragraphs (a), (b) or (g) of this Rule sound an identity signal consisting of four short blasts.",
    [["Identity signal", "A signal that shows who she is"], ["Four short blasts", "• • • •"]],
    ["A pilot vessel on duty may add four short blasts (• • • •) to her normal fog signal, to show she is the pilot boat."],
    "You hear — then • • • • near the pilot station: the pilot boat making way.",
    ["Approaching the pilot station in fog you hear — followed by • • • •.", "What should the officer observe? The pilot vessel.", "Which rule applies? Rule 35(k).", "What should the officer do? Prepare for boarding and keep her in view on radar.", "Why? It helps identify her."],
    ["Pilot vessel on duty: may add four short blasts."],
    { t: "k", q: "What identity signal may a pilot vessel on duty sound in fog?", o: [["Four short blasts.", "Rule 35(k)."], ["Five short blasts.", "That is the doubt signal."], ["Three short blasts.", "That is astern propulsion."]] },
    "Four short blasts in fog: the pilot boat.", "Audio.");

  R(36, { id: "36", mark: "", short: "The whole Rule",
    text: "If necessary to attract the attention of another vessel any vessel may make light or sound signals that cannot be mistaken for any signal authorized elsewhere in these Rules, or may direct the beam of her searchlight in the direction of the danger, in such a way as not to embarrass any vessel. Any light to attract the attention of another vessel shall be such that it cannot be mistaken for any aid to navigation. For the purpose of this Rule the use of high intensity intermittent or revolving lights, such as strobe lights, shall be avoided.",
    words: [["Attract the attention", "Make someone notice"], ["Cannot be mistaken for any signal authorized elsewhere", "Must not look or sound like another COLREG signal"], ["Direct the beam of her searchlight in the direction of the danger", "Point the searchlight towards the danger"], ["Not to embarrass any vessel", "Not to dazzle or confuse another vessel"], ["Aid to navigation", "Buoys, lighthouses, beacons"], ["Strobe lights", "Very bright flashing lights"]],
    simple: ["Any vessel may use light or sound to get another vessel’s attention, if needed.", "Conditions:", ["The signal must not be mistaken for any other COLREG signal.", "A light must not be mistaken for an aid to navigation.", "A searchlight may be pointed towards the danger, but not so as to dazzle or confuse others.", "Strobe lights and other high intensity flashing or revolving lights must be avoided."], "Example: pointing a searchlight at a fishing net ahead of an approaching ship, not into her bridge windows."],
    analogy: ["A pedestrian waves a torch to warn a driver of an obstacle, without shining it into the driver’s eyes.", "A ship points her searchlight at the danger, not into the other ship’s bridge.", "The comparison is about warning without dazzling."],
    app: ["You see a small vessel heading towards an unlit tow you can see but she may not.", "What should the officer observe? The danger and her course.", "Which rule applies? Rule 36.", "What should the officer do? Call on VHF if possible, and point your searchlight at the tow, not at her bridge.", "Why? It shows the danger without dazzling her."],
    know: ["Any vessel may make signals to attract attention that cannot be mistaken for other COLREG signals or aids to navigation.", "Searchlight towards the danger without embarrassing others.", "Avoid strobe and other high intensity intermittent or revolving lights."],
    why: ["It allows warnings without creating confusion."],
    how: ["Use VHF, searchlight on the danger and, if in sight and in doubt, the Rule 34(d) signal."],
    test: [{ t: "k", q: "Which lights should be avoided when attracting attention under Rule 36?", o: [["High intensity intermittent or revolving lights, such as strobe lights.", "Rule 36."], ["Searchlights pointed at the danger.", "Allowed."], ["All white lights.", "Not all white lights."]] }],
    rem: "Attract attention, but do not confuse or dazzle. No strobes.",
    media: "Night image of a searchlight on an unlit hazard.",
    kup: ["State the conditions.", "Explain the risks of wrong signals.", "Attract attention correctly (assessed by scenario exercise)."] });

  R(37, { id: "37", mark: "", short: "The whole Rule",
    text: "When a vessel is in distress and requires assistance she shall use or exhibit the signals described in Annex IV to these Regulations.",
    words: [["In distress", "In serious and immediate danger"], ["Requires assistance", "Needs help"], ["Annex IV", "The list of distress signals"]],
    simple: ["A vessel in distress that needs help must use the signals in Annex IV.", "Examples: red parachute rockets, red hand flares, orange smoke, MAYDAY by radio, a continuous sounding of a fog signal, SOS, EPIRB alerts.", "Details are in the Annex IV lesson.", "These signals must only be used for real distress."],
    example: ["A vessel firing red parachute rockets is in distress and needs help.", "A direct maritime example is used."],
    app: ["At night you see a red parachute flare on your bow.", "What should the officer observe? A distress signal.", "Which rule applies? Rule 37 and Annex IV.", "What should the officer do? Note the bearing and time, call the master, inform the coast station or RCC, and proceed to assist if able.", "Why? It is a duty to respond to distress at sea."],
    know: ["A vessel in distress requiring assistance shall use or exhibit the signals of Annex IV."],
    why: ["Recognising distress signals saves lives."],
    how: ["Learn all Annex IV signals."],
    test: [{ t: "k", q: "Where are distress signals listed?", o: [["Annex IV.", "Rule 37."], ["Annex II.", "Fishing signals."], ["Rule 36.", "Signals to attract attention."]] }],
    rem: "Distress: Annex IV signals only, and only for real distress.",
    media: "Cross-link to Annex IV; images of flares and smoke.",
    kup: ["State the Rule.", "Explain the importance.", "Recognise and respond to distress (assessed later)."] });

  R(38, { id: "38", mark: "", short: "The whole Rule",
    text: "Any vessel (or class of vessels) provided that she complies with the requirements of the International Regulations for Preventing Collisions at Sea, 1960, the keel of which is laid or which is at a corresponding stage of construction before the entry into force of these Regulations may be exempted from compliance therewith as follows:",
    subs: ["(a) The installation of lights with ranges prescribed in Rule 22, until four years after the date of entry into force of these Regulations.", "(b) The installation of lights with colour specifications as prescribed in Section 7 of Annex I to these Regulations, until four years after the date of entry into force of these Regulations.", "(c) The repositioning of lights as a result of conversion from Imperial to metric units and rounding off measurement figures, permanent exemption.", "(d) (i) The repositioning of masthead lights on vessels of less than 150 metres in length, resulting from the prescriptions of Section 3(a) of Annex I to these Regulations, permanent exemption. (ii) The repositioning of masthead lights on vessels of 150 metres or more in length, resulting from the prescriptions of Section 3(a) of Annex I to these Regulations, until nine years after the date of entry into force of these Regulations.", "(e) The repositioning of masthead lights resulting from the prescriptions of Section 2(b) of Annex I to these Regulations, until nine years after the date of entry into force of these Regulations.", "(f) The repositioning of sidelights resulting from the prescriptions of Sections 2(g) and 3(b) of Annex I to these Regulations, until nine years after the date of entry into force of these Regulations.", "(g) The requirements for sound signal appliances prescribed in Annex III to these Regulations, until nine years after the date of entry into force of these Regulations.", "(h) The repositioning of all-round lights resulting from the prescription of Section 9(b) of Annex I to these Regulations, permanent exemption."],
    words: [["Exempted", "Freed from a requirement"], ["International Regulations for Preventing Collisions at Sea, 1960", "The older collision rules, before the 1972 COLREGs"], ["Keel ... laid", "Building of the ship started"], ["Entry into force of these Regulations", "When the 1972 COLREGs came into force (15 July 1977)"], ["Permanent exemption", "An exemption that never ends"]],
    simple: ["When the 1972 COLREGs came into force in 1977, older ships built to the 1960 rules could not change everything at once.", "Rule 38 gave them time, or permanent exemption, for certain technical items: light ranges, light colours, light positions and sound appliances.", "The time-limited exemptions (four and nine years) have long since expired. The permanent ones (c), (d)(i) and (h) relate to small repositioning differences in light positions.", "In practice, Rule 38 matters today mainly for very old vessels. A modern officer should know it exists and what it covers."],
    example: ["A very old vessel built before 1977 may have her masthead lights in slightly different positions from Annex I, under a permanent exemption.", "A direct maritime example is used because this is an administrative provision."],
    app: ["You see an old vessel whose lights look slightly differently spaced.", "What should the officer observe? The overall pattern still shows her type and aspect.", "Which rule applies? Rule 38 may explain minor differences.", "What should the officer do? Read her lights by their meaning and cross-check by radar.", "Why? Minor position differences do not change the meaning."],
    know: ["Applies to vessels complying with the 1960 Regulations whose keel was laid before the 1972 COLREGs entered into force.", "Time-limited exemptions (4 and 9 years) for light ranges, colours, positions and sound appliances; permanent exemptions for metric conversion repositioning, masthead light repositioning under 150 m (Annex I 3(a)) and all-round light repositioning (Annex I 9(b))."],
    why: ["It explains why some very old vessels differ slightly from Annex I."],
    how: ["Focus on the meaning of the lights, not small differences in position."],
    test: [{ t: "k", q: "Rule 38 gives exemptions to which vessels?", o: [["Vessels complying with the 1960 Regulations whose keel was laid before the 1972 Regulations entered into force.", "Rule 38."], ["All new ships.", "No."], ["Only warships.", "No."]] }],
    rem: "Rule 38: transition exemptions for ships built before 1977. Most have expired.",
    media: "Timeline graphic 1960 Rules → 1972 COLREGs → 1977 entry into force → exemptions.",
    kup: ["State the scope of Rule 38.", "Explain its purpose.", "Recognise that minor differences may be lawful (assessed by short quiz)."] });
})();
