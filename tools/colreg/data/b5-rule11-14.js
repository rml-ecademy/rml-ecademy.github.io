/* PART B · Section II · Conduct of vessels in sight of one another · Rules 11 to 14 */
(function () {
  var R = function (rule, o) { o.rule = rule; o.verified = false; o.short = o.short || ("Paragraph " + o.mark); COLREG.push(o); };

  R(11, { id: "11", mark: "", short: "The whole Rule",
    text: "Rules in this Section apply to vessels in sight of one another.",
    words: [["Rules in this Section", "Rules 11 to 18, Section II of Part B"], ["Vessels in sight of one another", "Vessels where one can be seen by eye from the other (Rule 3(k))"]],
    simple: ["Rules 11 to 18 are the rules most people think of first: sailing vessels, overtaking, head-on, crossing, give-way and stand-on, and the responsibilities between different types of vessel.", "They apply only when the vessels are in sight of one another, which means one can be seen by eye from the other.", "If the vessels cannot see each other because of restricted visibility, these rules do not apply between them. Rule 19 applies instead.", "In clear weather, two vessels that are both visible are in sight of one another even if one has not noticed the other."],
    analogy: ["Hand signals between drivers only work when the drivers can see each other.", "The give-way and stand-on rules depend on each vessel seeing the other’s aspect and movement, so they apply only when the vessels are in sight.", "The comparison is about rules that need sight to work."],
    app: ["In fog you detect a vessel by radar at 4 miles on your port bow. Later, at 0.8 mile, she comes into view.", "What should the officer observe? The moment she becomes visible.", "Which rule applies? Before she is seen: Rule 19. Once she is in sight: Rules 11 to 18 apply.", "What should the officer do? Re-assess the situation as soon as she is in sight and apply the correct rule of Section II.", "Why? The duties change when visual contact is made. At close range there is very little time, so the look-out must be sharp."],
    know: ["Rules 11 to 18 apply to vessels in sight of one another.", "“In sight” is defined in Rule 3(k).", "Section I rules continue to apply at the same time."],
    why: ["Applying the crossing or overtaking rule to a vessel seen only on radar is a classic and dangerous error.", "This Rule is the switch between Section II and Section III."],
    how: ["For each vessel, ask: can I see her by eye? If yes, Section II applies.", "In patchy visibility, a vessel may come in and out of sight. Re-assess each time."],
    test: [{ t: "k", q: "To which vessels do Rules 11 to 18 apply?", o: [
        ["Vessels in sight of one another.", "This is Rule 11."],
        ["Vessels detected by radar.", "Radar detection alone does not put vessels in sight."],
        ["All vessels in any visibility.", "That is Section I (Rule 4)."]] }],
    rem: "Rules 11 to 18 need eyes. If you cannot see her, they do not apply.",
    media: "Bridge view sequence: target on radar in fog, then visually sighted; caption showing which section applies.",
    kup: ["State when Section II applies.", "Explain the link with Rule 3(k) and Rule 19.", "Switch correctly between Section II and Section III (assessed in the bridge simulator)."] });

  R(12, { id: "12a", mark: "(a)",
    text: "When two sailing vessels are approaching one another, so as to involve risk of collision, one of them shall keep out of the way of the other as follows:",
    subs: ["(i) when each has the wind on a different side, the vessel which has the wind on the port side shall keep out of the way of the other;", "(ii) when both have the wind on the same side, the vessel which is to windward shall keep out of the way of the vessel which is to leeward;", "(iii) if a vessel with the wind on the port side sees a vessel to windward and cannot determine with certainty whether the other vessel has the wind on the port or on the starboard side, she shall keep out of the way of the other."],
    words: [["Two sailing vessels", "Two vessels under sail, with engines not in use"], ["Has the wind on the port side", "The wind blows onto her left side"], ["To windward", "On the side the wind is coming from (upwind)"], ["To leeward", "On the side the wind is blowing towards (downwind)"], ["Cannot determine with certainty", "Cannot be sure"]],
    simple: ["This Rule is only for two sailing vessels meeting each other with risk of collision. It tells which one keeps out of the way.", ["(i) If the wind is on different sides of the two vessels: the one with the wind on her port side keeps out of the way.", "(ii) If the wind is on the same side of both: the one that is upwind (to windward) keeps out of the way of the one downwind (to leeward).", "(iii) If a vessel with the wind on her port side sees another vessel upwind and cannot be sure which side the wind is on for that vessel: she keeps out of the way."], "It applies only between two sailing vessels. Between a sailing vessel and a power-driven vessel, other rules apply (Rules 9, 10, 13 and 18).", "An overtaking sailing vessel keeps out of the way under Rule 13, whatever the wind."],
    example: ["Two yachts meet. Yacht A has the wind coming over her port side. Yacht B has the wind on her starboard side. Under (i), Yacht A keeps out of the way.", "Two yachts both have the wind on their starboard side. Yacht C is upwind of Yacht D. Under (ii), Yacht C, to windward, keeps out of the way.", "A direct maritime example is used, because the wind and sail relationship has no close everyday equivalent."],
    app: ["You are the watch officer on a sail training ship under sail, engine stopped. A yacht under sail approaches on a steady bearing. Your ship has the wind on the port side. The yacht is to windward and you cannot see her mainsail clearly.", "What should the officer observe? Which side the wind is on for each vessel, and which one is to windward.", "Which rule applies? Rule 12(a)(iii): you have the wind on the port side, she is to windward and you cannot be sure of her wind side.", "What should the officer do? Keep out of her way, acting early and clearly.", "Why? The Rule removes the doubt by placing the duty on you."],
    know: ["Wind on different sides: the vessel with the wind on the port side keeps out of the way.", "Wind on the same side: the windward vessel keeps out of the way of the leeward vessel.", "Port-wind vessel in doubt about a windward vessel’s wind side: she keeps out of the way.", "Applies only between two sailing vessels with risk of collision."],
    why: ["Ships’ officers may serve on sail training ships, and must recognise when two sailing vessels are interacting.", "It also explains why sailing vessels near you may suddenly alter course to keep clear of each other."],
    how: ["Determine each vessel’s wind side using paragraph (b): the side opposite to the mainsail.", "Use the order (i), (ii), (iii) to decide.", "If you are a power-driven vessel watching two yachts meet, expect one of them to manoeuvre."],
    test: [{ t: "k", q: "Two sailing vessels have the wind on different sides. Which one keeps out of the way?", o: [
        ["The one with the wind on the port side.", "Rule 12(a)(i)."],
        ["The one with the wind on the starboard side.", "The starboard-wind vessel is the one kept clear of."],
        ["The larger one.", "Size is not a factor in Rule 12."]] },
      { t: "k", q: "Two sailing vessels both have the wind on the same side. Which one keeps out of the way?", o: [
        ["The vessel to windward.", "Rule 12(a)(ii): the windward vessel keeps out of the way of the leeward vessel."],
        ["The vessel to leeward.", "The leeward vessel is the one kept clear of."],
        ["The faster one.", "Speed is not a factor in Rule 12."]] }],
    rem: "Between two sailing vessels: port tack gives way to starboard tack; windward gives way to leeward; and if unsure, the port-tack vessel gives way.",
    media: "Top-view animated diagrams of the three cases with wind arrows and sail positions. Identification exercise: which yacht gives way?",
    kup: ["State the three cases in Rule 12(a).", "Explain why the Rule applies only between two sailing vessels.", "Determine the give-way sailing vessel in a given situation (assessed by diagram exercise)."] });

  R(12, { id: "12b", mark: "(b)",
    text: "For the purposes of this Rule the windward side shall be deemed to be the side opposite to that on which the mainsail is carried or, in the case of a square-rigged vessel, the side opposite to that on which the largest fore-and-aft sail is carried.",
    words: [["Windward side", "The side the wind is treated as coming from"], ["Shall be deemed to be", "Is treated as"], ["The side opposite to that on which the mainsail is carried", "The other side from where the mainsail is"], ["Square-rigged vessel", "A sailing vessel with square sails across her masts"], ["Largest fore-and-aft sail", "The biggest sail set along the length of the ship"]],
    simple: ["To use Rule 12(a) you must know which side the wind is on. This paragraph gives a simple way to decide.", "Look at the mainsail. The windward side is the side opposite to the mainsail.", "If the mainsail is on the port side, the windward side is starboard, so she has the wind on the starboard side.", "For a square-rigged vessel, use the largest fore-and-aft sail instead of the mainsail.", "This test works even when the wind is from astern and it is hard to say where it is really coming from."],
    example: ["A yacht running before the wind has her mainsail out on the starboard side. By this paragraph, her windward side is port. She has the wind on the port side for the purpose of Rule 12.", "A direct maritime example is used because this is a technical definition."],
    app: ["From your bridge you see a yacht ahead with her mainsail out to her port side.", "What should the officer observe? The side on which the mainsail is carried.", "Which rule applies? Rule 12(b): her windward side is starboard, the side opposite to the mainsail.", "What should the officer do? Use this to predict how she and other sailing vessels will act under Rule 12.", "Why? It lets you read a sailing vessel’s situation from what you can see."],
    know: ["The windward side is deemed to be the side opposite to the mainsail.", "For a square-rigged vessel, the side opposite to the largest fore-and-aft sail."],
    why: ["Without this rule, two sailors could disagree about which side the wind is on, especially with the wind astern."],
    how: ["Look at the mainsail, then take the opposite side as windward.", "For square riggers, find the largest fore-and-aft sail."],
    test: [{ t: "k", q: "A yacht carries her mainsail on her port side. Under Rule 12(b), which is her windward side?", o: [
        ["Starboard.", "The windward side is the side opposite to that on which the mainsail is carried."],
        ["Port.", "Port is the side where the mainsail is carried, so it is the leeward side."],
        ["It cannot be decided without a wind instrument.", "Rule 12(b) decides it from the mainsail."]] }],
    rem: "Windward is the side opposite the mainsail.",
    media: "Realistic images of yachts with mainsail to port and to starboard; quiz: which side is windward?",
    kup: ["State how the windward side is determined.", "Explain why a fixed test is needed.", "Identify the windward side of sailing vessels from their sails (assessed by image exercise)."] });

  R(13, { id: "13a", mark: "(a)",
    text: "Notwithstanding anything contained in the Rules of Part B, Sections I and II, any vessel overtaking any other shall keep out of the way of the vessel being overtaken.",
    words: [["Notwithstanding anything contained in", "Whatever is said in"], ["Part B, Sections I and II", "Rules 4 to 18"], ["Any vessel overtaking any other", "Every vessel that is overtaking, of any type, whatever the type of the vessel overtaken"], ["Shall keep out of the way of the vessel being overtaken", "Must keep clear of the vessel ahead"]],
    simple: ["The overtaking vessel always keeps out of the way of the vessel she is overtaking.", "“Any vessel” means any type: a sailing vessel overtaking a power-driven vessel, a fishing vessel overtaking a sailing vessel, a large ship overtaking a small boat. In every case the overtaking vessel keeps clear.", "The words “notwithstanding anything contained in ... Sections I and II” make this Rule stronger than the other rules in those sections, including Rule 18.", "So a sailing vessel overtaking a power-driven vessel must keep out of the way, even though Rule 18 normally asks power to keep clear of sail."],
    analogy: ["On a road, the car behind that wants to pass is responsible for passing safely. The car in front does not have to move.", "At sea, the vessel coming up from behind keeps out of the way of the vessel ahead.", "On the road the car ahead may help by keeping left or right. At sea the overtaken vessel keeps her course and speed (Rule 17)."],
    app: ["Your power-driven ship at 14 knots is coming up from astern on a sailing yacht doing 6 knots, on the same course, close ahead.", "What should the officer observe? You see only her sternlight at night, or her stern by day. She is being overtaken.", "Which rule applies? Rule 13(a). Notwithstanding Rule 18, you are the overtaking vessel and must keep out of her way.", "What should the officer do? Alter course early to pass at a safe distance, and keep clear until finally past and clear (Rule 13(d)).", "Second case: a fast sailing yacht overtakes your slow power-driven vessel. She must keep out of your way."],
    know: ["Any vessel overtaking any other shall keep out of the way of the vessel being overtaken.", "This applies notwithstanding anything in Part B, Sections I and II."],
    why: ["The overtaking vessel is the one with the clear view and the choice. The vessel ahead may not even know she is being overtaken.", "It overrides Rule 18, so the type of vessel does not matter."],
    how: ["When you are coming up on a vessel from astern, assume you must keep clear.", "Pass at a safe distance, allowing for her possible course changes and for interaction.", "Keep clear until you are finally past and clear."],
    test: [{ t: "k", q: "Under Rule 13(a), who keeps out of the way when one vessel overtakes another?", o: [
        ["The overtaking vessel.", "Rule 13(a)."],
        ["The vessel being overtaken.", "The vessel being overtaken is the one kept clear of."],
        ["The power-driven vessel, whichever one it is.", "Rule 13 applies notwithstanding Rule 18. The type of vessel does not matter."]] },
      { t: "u", q: "A sailing yacht is overtaking a slow power-driven vessel. Who keeps out of the way?", o: [
        ["The sailing yacht, because she is the overtaking vessel.", "Rule 13 applies notwithstanding Rule 18, so the overtaking yacht keeps clear."],
        ["The power-driven vessel, because power gives way to sail.", "Rule 18 applies except where Rule 13 otherwise requires."],
        ["Neither, because they are different types.", "Rule 13 applies to any vessel overtaking any other."]] }],
    rem: "The overtaking vessel keeps clear. Always. Whatever type of vessel she is.",
    media: "Top-view animation of overtaking with the 22.5° abaft-the-beam sector; example of a yacht overtaking a slow ship.",
    kup: ["State the duty of the overtaking vessel.", "Explain why Rule 13 overrides Rule 18.", "Overtake safely and keep clear (assessed in the bridge simulator)."] });

  R(13, { id: "13b", mark: "(b)",
    text: "A vessel shall be deemed to be overtaking when coming up with another vessel from a direction more than 22.5 degrees abaft her beam, that is, in such a position with reference to the vessel she is overtaking, that at night she would be able to see only the sternlight of that vessel but neither of her sidelights.",
    words: [["Shall be deemed to be overtaking", "Is treated as the overtaking vessel"], ["Coming up with another vessel", "Getting closer to another vessel from behind"], ["More than 22.5 degrees abaft her beam", "From further back than 22.5° behind the other vessel’s beam"], ["Beam", "The line at right angles to the ship’s fore-and-aft line, straight out from her side"], ["Sternlight", "The white light at the stern, showing over 135° astern"], ["Sidelights", "The green light on the starboard side and the red light on the port side"]],
    simple: ["This paragraph tells you exactly when a vessel is overtaking.", "Look from the vessel ahead. Draw a line straight out from her side: that is her beam. Then go 22.5° further back. Any vessel approaching from behind that line is overtaking.", "This sector is the same as the arc of the sternlight. The sternlight shows over 135° astern: 67.5° on each side of right astern. That leaves 22.5° behind each beam.", "So at night the rule is easy: if you can see only her white sternlight and neither of her sidelights, you are overtaking her.", "By day you judge the same position from her aspect: you are looking at her stern, from more than 22.5° abaft her beam."],
    analogy: ["If you can see only the rear lights of the car in front, you are behind it.", "If you can see only the sternlight of the vessel ahead, and neither sidelight, you are overtaking her.", "At sea the angle is exactly defined, 22.5° abaft the beam."],
    app: ["At night you see a vessel ahead showing a single white light, low down. As you close in, you see no red or green light.", "What should the officer observe? Whether the white light is a sternlight (you see no masthead lights or sidelights) and whether you are closing on her.", "Which rule applies? Rule 13(b): you can see only her sternlight, so you are overtaking her.", "What should the officer do? Keep out of her way under Rule 13(a), and pass at a safe distance.", "Why? She may not be aware of you, and she keeps her course and speed under Rule 17."],
    know: ["Overtaking: coming up from a direction more than 22.5° abaft the other vessel’s beam.", "At night: you would see only her sternlight and neither of her sidelights."],
    why: ["Clear geometry avoids arguments about whether a situation is overtaking or crossing.", "It is linked directly to the arcs of the lights in Rule 21."],
    how: ["At night, check which lights of the other vessel you can see.", "By day, judge her aspect: are you looking at her stern, from abaft 22.5° behind her beam?", "Use ARPA or bearings: if your relative position is in her sternlight sector and you are closing, you are overtaking."],
    test: [{ t: "k", q: "At night, how do you know you are overtaking another vessel?", o: [
        ["You can see only her sternlight and neither of her sidelights.", "Rule 13(b)."],
        ["You can see both of her sidelights.", "Seeing both sidelights means you are ahead of her, as in a head-on situation."],
        ["You can see her masthead light only.", "This does not define overtaking."]] },
      { t: "k", q: "From what direction must a vessel come up to be overtaking?", o: [
        ["More than 22.5 degrees abaft the other vessel’s beam.", "Rule 13(b)."],
        ["More than 45 degrees abaft the beam.", "The figure in the Rule is 22.5°."],
        ["From anywhere astern of the beam.", "The Rule requires more than 22.5° abaft the beam."]] }],
    rem: "If you see only her sternlight, you are overtaking her: more than 22.5° abaft her beam.",
    media: "Top-view diagram of light arcs: sidelights to 22.5° abaft the beam, sternlight over 135° astern. Night views from inside and outside the overtaking sector.",
    kup: ["State the definition of overtaking.", "Explain its link with the sternlight arc.", "Determine whether a situation is overtaking from lights or aspect (assessed in the lights simulator)."] });

  R(13, { id: "13c", mark: "(c)",
    text: "When a vessel is in any doubt as to whether she is overtaking another, she shall assume that this is the case and act accordingly.",
    words: [["In any doubt", "Not sure at all"], ["Shall assume that this is the case", "Must treat herself as overtaking"], ["Act accordingly", "Do what an overtaking vessel must do: keep out of the way"]],
    simple: ["Sometimes you are near the edge of the overtaking sector, about 22.5° abaft the other vessel’s beam. You may see her sternlight, then her sidelight, then her sternlight again as she yaws.", "If you are not sure whether you are overtaking or crossing, you must assume that you are overtaking.", "Then you act as the overtaking vessel: you keep out of the way."],
    analogy: ["If you are not sure whether the car beside you is ahead or behind, assume you are the one behind and let it go first.", "If you are not sure whether you are overtaking or crossing, assume you are overtaking and keep clear.", "The comparison is about resolving doubt on the safe side."],
    app: ["At night you approach a vessel on your port bow. Sometimes you see her sternlight, sometimes her red sidelight, as she yaws in a swell.", "What should the officer observe? That you are close to the edge of her sternlight arc.", "Which rule applies? Rule 13(c): if in doubt, assume you are overtaking.", "What should the officer do? Keep out of her way as the overtaking vessel.", "Why? If you treated it as a crossing with her on your port side, you would expect her to give way, and she would expect you to. Rule 13(c) removes that conflict."],
    know: ["When in any doubt whether she is overtaking, a vessel shall assume that she is and act accordingly."],
    why: ["It prevents a dangerous situation where each vessel thinks the other must give way."],
    how: ["Near the 22.5° boundary, do not argue about which rule applies. Keep clear."],
    test: [{ t: "k", q: "A vessel is in doubt whether she is overtaking or crossing. What does Rule 13(c) require?", o: [
        ["She shall assume she is overtaking and act accordingly.", "Rule 13(c)."],
        ["She shall assume she is crossing and stand on.", "That is the opposite of the Rule."],
        ["She shall call the other vessel and agree which rule applies.", "The Rule resolves the doubt directly."]] }],
    rem: "In doubt whether you are overtaking? You are. Keep clear.",
    media: "Night view of a vessel yawing at the edge of her sternlight arc: sternlight, then red sidelight. Decision exercise.",
    kup: ["State the doubt rule for overtaking.", "Explain the conflict it prevents.", "Apply the doubt rule at the boundary of the sternlight arc (assessed in the lights simulator)."] });

  R(13, { id: "13d", mark: "(d)",
    text: "Any subsequent alteration of the bearing between the two vessels shall not make the overtaking vessel a crossing vessel within the meaning of these Rules or relieve her of the duty of keeping clear of the overtaken vessel until she is finally past and clear.",
    words: [["Any subsequent alteration of the bearing", "Any later change in the direction from one vessel to the other"], ["Shall not make the overtaking vessel a crossing vessel", "Does not turn the overtaking situation into a crossing situation"], ["Relieve her of the duty", "Free her from the duty"], ["Finally past and clear", "Completely past, and well clear"]],
    simple: ["Once you start overtaking, you stay the overtaking vessel until you are finally past and clear.", "As you pass, the bearing changes. You may end up forward of the other vessel’s beam, where it would look like a crossing situation. This does not change your duty.", "You must keep clear of her until you are completely past and clear."],
    analogy: ["When you overtake a car on the road, you are responsible for passing until you are well ahead. You cannot cut in front of it once you are alongside.", "When you overtake a ship, you remain responsible until you are well ahead and clear. You cannot claim to be a stand-on crossing vessel once you are abeam.", "The comparison is about the duty lasting until the manoeuvre is finished."],
    app: ["Your vessel is overtaking another on her starboard side. You are now abeam of her and want to cross ahead of her towards your next waypoint, which is to port.", "What should the officer observe? That she would now see your sidelight, as in a crossing situation, with you on her starboard side.", "Which rule applies? Rule 13(d): the overtaking situation continues. You must keep clear until finally past and clear.", "What should the officer do? Continue until well ahead and clear, then alter course to port with ample distance.", "Why? If you cut across her bow, she has the right to expect you to keep clear."],
    know: ["A later change of bearing does not make the overtaking vessel a crossing vessel.", "It does not relieve her of the duty to keep clear until finally past and clear."],
    why: ["Without this paragraph, an overtaking vessel could claim stand-on rights once she draws ahead of the other’s beam."],
    how: ["Keep clear throughout the overtaking manoeuvre.", "Do not cross ahead of the overtaken vessel until you are well clear."],
    test: [{ t: "k", q: "An overtaking vessel draws forward of the other vessel’s beam. Does she become a crossing vessel?", o: [
        ["No. She remains the overtaking vessel and must keep clear until finally past and clear.", "Rule 13(d)."],
        ["Yes. She now has the other on her port side, so the other must give way.", "Rule 13(d) prevents this."],
        ["Yes, but only at night.", "The Rule makes no distinction between day and night."]] }],
    rem: "Once overtaking, always overtaking, until you are finally past and clear.",
    media: "Top-view animation of an overtaking vessel cutting across the bow too early (wrong) vs. passing well clear first (right).",
    kup: ["State the effect of a later bearing change.", "Explain why the overtaking duty continues.", "Complete an overtaking manoeuvre safely (assessed in the bridge simulator)."] });

  R(14, { id: "14a", mark: "(a)",
    text: "When two power-driven vessels are meeting on reciprocal or nearly reciprocal courses so as to involve risk of collision each shall alter her course to starboard so that each shall pass on the port side of the other.",
    words: [["Two power-driven vessels", "Two vessels driven by engines"], ["Meeting on reciprocal or nearly reciprocal courses", "Coming towards each other on opposite or nearly opposite courses"], ["So as to involve risk of collision", "In a way that may lead to collision"], ["Each shall alter her course to starboard", "Both must turn to the right"], ["Pass on the port side of the other", "Pass left side to left side"]],
    simple: ["This is the head-on situation. Two power-driven vessels are coming straight at each other, or nearly, with risk of collision.", "Both vessels must alter course to starboard, so that they pass port side to port side.", "Neither vessel is the stand-on vessel. Both must act.", "The Rule applies only between two power-driven vessels. It does not apply between a power-driven vessel and a sailing vessel, for example."],
    analogy: ["Two people walking towards each other in a corridor both step to their right and pass.", "Two ships meeting head-on both turn to starboard and pass port to port.", "People in corridors do not always follow this. At sea it is a rule, and both vessels must act."],
    app: ["At night, a vessel is right ahead at 8 miles. You see her two masthead lights in line, and both her red and green sidelights. The bearing is steady.", "What should the officer observe? Masthead lights in line and both sidelights: she is heading straight at you.", "Which rule applies? Rule 14(a).", "What should the officer do? Alter course to starboard early and substantially, sound one short blast (Rule 34(a)), and pass port to port at a safe distance.", "Why? Both vessels are expected to turn to starboard. A turn to port by either one could lead straight into the other."],
    know: ["Applies to two power-driven vessels meeting on reciprocal or nearly reciprocal courses with risk of collision.", "Each shall alter course to starboard to pass port to port.", "There is no stand-on vessel in a head-on situation."],
    why: ["Head-on situations have a high closing speed. Clear rules leave no time to negotiate.", "A turn to port by one vessel while the other turns to starboard is a classic cause of collisions."],
    how: ["Identify a head-on situation early from lights, aspect and radar.", "Alter course to starboard early and boldly, so that the alteration is apparent.", "Sound one short blast when altering, as the vessels are in sight.", "Never alter to port in a head-on situation."],
    test: [{ t: "k", q: "In a head-on situation between two power-driven vessels, what must each vessel do?", o: [
        ["Alter her course to starboard so that each passes on the port side of the other.", "Rule 14(a)."],
        ["The smaller vessel alters to port and the larger keeps her course.", "Both vessels must alter to starboard. There is no stand-on vessel."],
        ["Each stops her engines and waits.", "The Rule requires each to alter course to starboard."]] },
      { t: "u", q: "Does Rule 14 apply between a power-driven vessel and a sailing vessel meeting head-on?", o: [
        ["No. Rule 14 applies only between two power-driven vessels. Rule 18 applies between them.", "Rule 14 begins “When two power-driven vessels are meeting”."],
        ["Yes. Rule 14 applies to every head-on meeting.", "The Rule is limited to two power-driven vessels."],
        ["Yes, but only at night.", "Day or night makes no difference."]] }],
    rem: "Head-on: both turn to starboard and pass port to port.",
    media: "Night view of masthead lights in line with both sidelights; day view of the bow-on aspect. Top-view animation of both vessels altering to starboard. Sound of one short blast.",
    kup: ["State the head-on rule.", "Explain why both vessels must act.", "Recognise a head-on situation and take the correct action (assessed in the bridge simulator)."] });

  R(14, { id: "14b", mark: "(b)",
    text: "Such a situation shall be deemed to exist when a vessel sees the other ahead or nearly ahead and by night she could see the masthead lights of the other in a line or nearly in a line and/or both sidelights and by day she observes the corresponding aspect of the other vessel.",
    words: [["Shall be deemed to exist", "Is treated as existing"], ["Ahead or nearly ahead", "In front, or almost in front"], ["Masthead lights", "White lights on the masts, showing forward"], ["In a line or nearly in a line", "One above the other, or almost"], ["And/or both sidelights", "And, or, both the red and the green lights"], ["The corresponding aspect", "The same view of her by day: bow-on"]],
    simple: ["This paragraph tells you how to recognise a head-on situation.", "The other vessel is ahead or nearly ahead.", "At night, you can see her masthead lights in a line or nearly in a line, and/or both her sidelights, red and green.", "By day, you see her from the same angle: her bow pointing at you.", "If you can see both her sidelights, she is pointing almost exactly at you, because each sidelight shows only a little across the bow."],
    analogy: ["When a car is coming straight at you on a dark road, you see both its headlights side by side.", "When a ship is coming straight at you at night, you see her masthead lights one above the other and both sidelights.", "The comparison is about recognising an end-on approach from lights."],
    app: ["At night a vessel is fine on your starboard bow. You see her two masthead lights almost in a line, and her red sidelight only.", "What should the officer observe? The masthead lights nearly in line, and her red sidelight: she is nearly end-on, slightly to starboard of your heading.", "Which rule applies? Rule 14(b) may make this a head-on situation if the courses are nearly reciprocal. If in doubt, Rule 14(c) applies.", "What should the officer do? Treat it as head-on and alter course to starboard early.", "Why? A slight error in judging the courses must not lead you to turn to port."],
    know: ["A head-on situation exists when the other vessel is ahead or nearly ahead and, at night, her masthead lights are in or nearly in a line and/or both sidelights are seen; by day, the corresponding aspect is seen."],
    why: ["It gives an objective test for a head-on situation, based on what you can see."],
    how: ["At night, look for masthead lights in line and both sidelights.", "By day, look for the bow-on aspect.", "Confirm with radar: a target ahead on a reciprocal or nearly reciprocal course."],
    test: [{ t: "k", q: "At night, which of these shows a head-on situation with a power-driven vessel ahead?", o: [
        ["Her masthead lights in a line and both sidelights visible.", "Rule 14(b)."],
        ["Only her sternlight visible.", "That shows you are overtaking her."],
        ["Only her green sidelight with masthead lights well apart.", "That shows a crossing aspect, not head-on."]] }],
    rem: "Masthead lights in line and both sidelights ahead: head-on.",
    media: "Night views: masthead lights in line with both sidelights; nearly in line with one sidelight. Binocular zoom.",
    kup: ["State how a head-on situation is recognised.", "Explain why both sidelights mean bow-on.", "Identify a head-on situation from lights (assessed in the lights simulator)."] });

  R(14, { id: "14c", mark: "(c)",
    text: "When a vessel is in any doubt as to whether such a situation exists she shall assume that it does exist and act accordingly.",
    words: [["In any doubt", "Not sure"], ["Such a situation", "A head-on situation"], ["Shall assume that it does exist", "Must treat it as head-on"], ["Act accordingly", "Alter course to starboard"]],
    simple: ["If you are not sure whether a situation is head-on, treat it as head-on.", "That means altering course to starboard.", "This is the safe choice. If it was in fact a crossing situation with the other vessel slightly to starboard, a turn to starboard is still the correct give-way action."],
    analogy: ["If you are not sure whether an oncoming cyclist will pass on your left or right, keep to your own side and leave room.", "If you are not sure whether a ship ahead is head-on, turn to starboard.", "The comparison is about choosing the predictable, safe action."],
    app: ["A vessel is fine on your starboard bow at 7 miles. Her courses are close to reciprocal, but you are not sure whether she will pass port to port or cross.", "What should the officer observe? Her lights, the radar plot and the bearing trend.", "Which rule applies? Rule 14(c): if in doubt, assume a head-on situation.", "What should the officer do? Alter course to starboard boldly and early.", "Why? A turn to port could bring you across her bow if she turns to starboard as the Rules require of her."],
    know: ["When in any doubt whether a head-on situation exists, a vessel shall assume that it does and act accordingly."],
    why: ["Collisions often follow from one vessel judging “she will pass starboard to starboard” and turning to port."],
    how: ["In doubt about head-on, turn to starboard."],
    test: [{ t: "k", q: "You are in doubt whether a meeting is head-on. Under Rule 14(c) you should:", o: [
        ["Assume that it is head-on and alter course to starboard.", "Rule 14(c)."],
        ["Alter course to port to open the distance.", "A turn to port is the action the Rules warn against."],
        ["Maintain course and speed until the doubt is resolved.", "The Rule requires you to assume head-on and act."]] }],
    rem: "In doubt about head-on? Assume it is, and turn to starboard.",
    media: "Top-view animation: a fine-on-the-bow meeting where one vessel turns to port (collision) and where both turn to starboard (clear).",
    kup: ["State the doubt rule for head-on situations.", "Explain the danger of a turn to port.", "Apply the doubt rule in a fine meeting situation (assessed in the bridge simulator)."] });
})();
