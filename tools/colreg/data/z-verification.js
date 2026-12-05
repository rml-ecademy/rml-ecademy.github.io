/* Verification record for the Original Text of each provision (owner-only display).
   Source: USCG Navigation Rules and Regulations Handbook, corrected 8 August 2024 (owner's PDF, received 5 Dec 2026), International Rules and Annexes.
   The handbook prints the International text in US spelling (maneuver, draft, meters, sea room, signaling, colored, nondisplacement, °);
   the lessons keep IMO spelling. A provision is marked verified when its wording is identical apart from spelling, hyphenation, capitalisation
   and punctuation (checked word for word by script). Part F (Rules 39 to 41) is not printed in the handbook. */
(function () {
  var SRC = "USCG Navigation Rules Handbook (corrected 08-08-2024), International – identical wording (IMO spelling kept)";
  var NOTE = {
    "4": ["IMO COLREG 2026 edition (Rule 4)", "The USCG handbook prints “apply to any condition of visibility”; the IMO edition reads “apply in any condition of visibility”. IMO wording kept."],
    "19e": [false, "One-word difference: the USCG handbook reads “can be kept on course”; the lesson reads “can be kept on her course” (IMO wording as recalled). Confirm against the IMO edition."],
    "1e": [false, "One-word difference: the USCG handbook ends “closest possible compliance with these Rules in respect to that vessel”; the lesson reads “in respect of that vessel” (IMO wording as recalled). Confirm against the IMO edition."],
    "26d": [false, "One-word difference: the USCG handbook reads “Annex II to these Rules”; the lesson reads “Annex II to these Regulations” (IMO wording as recalled). Confirm against the IMO edition."],
    "34b": [false, "One-word difference: the USCG handbook reads “while the manoeuvre is being carried out”; the lesson reads “whilst” (IMO wording as recalled). Confirm against the IMO edition."],
    "II1": [false, "One-word difference: the USCG handbook reads “visible all around the horizon”; the lesson reads “visible all round the horizon” (IMO wording as recalled). Confirm against the IMO edition."],
    "IV1": [SRC, "Corrected 5 Dec 2026 to the handbook wording: (d) “a signal made by any signalling method …” and (o) “radiocommunication systems”."],
    "39": [false, "Part F is not printed in the USCG handbook. Verify against the IMO consolidated edition."],
    "40": [false, "Part F is not printed in the USCG handbook. Verify against the IMO consolidated edition."],
    "41": [false, "Part F is not printed in the USCG handbook. Verify against the IMO consolidated edition."]
  };
  COLREG.forEach(function (v) { if (NOTE[v.id]) { v.verified = NOTE[v.id][0]; v.vnote = NOTE[v.id][1]; } else v.verified = SRC; });
})();
