/* data-billofrights.js — Texas Peace Officer Field Guide
   THE BILL OF RIGHTS — first ten amendments to the U.S. Constitution.

   text:     VERBATIM. Transcribed from the National Archives' enrolled-original
             transcription (archives.gov/founding-docs/bill-of-rights-transcript),
             retrieved 2026-08-28, and checked character for character against
             that source.

             The capitalisation and spelling are the 1789 original's. "Arms",
             "Oath", "offence", "defence" and "In Suits" are correct as written
             and must NOT be modernised — lint.js fails the build if they are.

   summary / street:  NOT verbatim. Editorial, written for this guide, and
             carrying the same standing as any other street tip here.

   anchor:   OPTIONAL. The Third, Seventh, Ninth and Tenth Amendments have no
             anchor case worth naming in a field guide; those entries carry a
             single honest note that they have no field application rather than
             inventing tips to fill a template.

   The Fourteenth Amendment is deliberately NOT here. This tab is the Bill of
   Rights — the first ten — and nothing else. */
const BILL_OF_RIGHTS = [
  { n:1,
    sec:"U.S. Const. amend. I",
    name:"First Amendment — Speech, Press, Assembly, Religion",
    anchor:{name:"Nieves v. Bartlett", cite:"587 U.S. 391 (2019)", court:"scotus"},
    also:"City of Houston v. Hill, 482 U.S. 451 (1987); Turner v. Lieutenant Driver, 848 F.3d 678 (5th Cir. 2017)",
    kw:"first amendment 1st speech press assembly religion protest auditor recording filming police camera free exercise petition retaliation retaliatory arrest counter-protest",
    summary:"Protects speech, press, peaceable assembly, petition, and the free exercise of religion. Applied to state and local officers through the Fourteenth Amendment. The provisions an officer meets most often are speech and press — recording police in public — and assembly at protests and demonstrations.",
    text:"Congress shall make no law respecting an establishment of religion, or prohibiting the free exercise thereof; or abridging the freedom of speech, or of the press; or the right of the people peaceably to assemble, and to petition the Government for a redress of grievances.",
    street:["Recording you in public is protected activity in every circuit that has decided it. You may enforce a genuine, articulable interference with your duties; you may not order a recording stopped because you dislike being filmed.", "Speech that merely insults or criticises you is protected. The line is a true threat, fighting words, or conduct that independently violates a statute — arrest on the conduct, and articulate it without reference to the content of what was said.", "Retaliatory arrest is a live civil exposure: if probable cause exists your arrest generally stands, but building the case after the speech invites a Nieves claim. Document the probable cause as it arose."] },
  { n:2,
    sec:"U.S. Const. amend. II",
    name:"Second Amendment — Keep and Bear Arms",
    anchor:{name:"District of Columbia v. Heller", cite:"554 U.S. 570 (2008)", court:"scotus"},
    also:"McDonald v. City of Chicago, 561 U.S. 742 (2010); N.Y. State Rifle & Pistol Ass'n v. Bruen, 597 U.S. 1 (2022)",
    kw:"second amendment 2nd firearm gun keep bear arms carry handgun militia lawful carrier disarm during stop",
    summary:"Protects an individual right to keep and bear arms, applied to the states through the Fourteenth Amendment. It does not by itself bar the lawful regulation of carry, nor does it prevent an officer from securing a weapon during a lawful stop where officer-safety grounds exist.",
    text:"A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed.",
    street:["Lawful possession of a firearm is not, on its own, reasonable suspicion of a crime. Articulate something beyond the presence of the weapon.", "Securing a weapon for the duration of a lawful stop is a safety measure, not a seizure of the firearm — document the safety basis and return it when the encounter ends unless a lawful ground to retain it exists.", "Texas is a permitless-carry state for most adults over 21; know the statutory carve-outs in Penal Code § 46.03 rather than assuming carry itself is an offense."] },
  { n:3,
    sec:"U.S. Const. amend. III",
    name:"Third Amendment — Quartering of Soldiers",
    kw:"third amendment 3rd quartering soldiers troops housing",
    summary:"Bars the peacetime quartering of soldiers in a private home without the owner's consent. Included for completeness — it has essentially no application to routine law enforcement and has almost never been litigated.",
    text:"No Soldier shall, in time of peace be quartered in any house, without the consent of the Owner, nor in time of war, but in a manner to be prescribed by law.",
    street:["No field application. Carried here so the Bill of Rights is complete rather than selectively quoted."] },
  { n:4,
    sec:"U.S. Const. amend. IV",
    name:"Fourth Amendment — Searches and Seizures",
    anchor:{name:"Terry v. Ohio", cite:"392 U.S. 1 (1968)", court:"scotus"},
    also:"Mapp v. Ohio, 367 U.S. 643 (1961); Katz v. United States, 389 U.S. 347 (1967)",
    kw:"fourth amendment 4th search seizure warrant probable cause unreasonable particularity oath affirmation stop frisk arrest curtilage",
    summary:"The source of nearly every doctrine in this tab. Two clauses: searches and seizures must be reasonable, and warrants require probable cause, an oath or affirmation, and particular description of the place and the persons or things involved. Applied to state and local officers through the Fourteenth Amendment.",
    text:"The right of the people to be secure in their persons, houses, papers, and effects, against unreasonable searches and seizures, shall not be violated, and no Warrants shall issue, but upon probable cause, supported by Oath or affirmation, and particularly describing the place to be searched, and the persons or things to be seized.",
    street:["Every warrant exception in this tab is an exception to THIS text. When you cannot name the exception you are relying on, you are relying on none.", "\"Persons, houses, papers, and effects\" is the reach of the protection — it is why curtilage is inside it and open fields are not.", "Particularity is a warrant requirement, not a formality: a warrant that does not describe the place or the things with particularity is defective on the face of the amendment."] },
  { n:5,
    sec:"U.S. Const. amend. V",
    name:"Fifth Amendment — Self-Incrimination, Double Jeopardy, Due Process",
    anchor:{name:"Miranda v. Arizona", cite:"384 U.S. 436 (1966)", court:"scotus"},
    also:"Berghuis v. Thompkins, 560 U.S. 370 (2010); Vega v. Tekoh, 597 U.S. 134 (2022)",
    kw:"fifth amendment 5th self incrimination miranda silent double jeopardy due process grand jury takings custodial interrogation invoke right to remain silent",
    summary:"The self-incrimination clause is the constitutional basis for Miranda. Also carries double jeopardy, grand jury presentment, due process, and the takings clause.",
    text:"No person shall be held to answer for a capital, or otherwise infamous crime, unless on a presentment or indictment of a Grand Jury, except in cases arising in the land or naval forces, or in the Militia, when in actual service in time of War or public danger; nor shall any person be subject for the same offence to be twice put in jeopardy of life or limb; nor shall be compelled in any criminal case to be a witness against himself, nor be deprived of life, liberty, or property, without due process of law; nor shall private property be taken for public use, without just compensation.",
    street:["Miranda is triggered by custody PLUS interrogation. Neither alone requires the warning; both together do.", "An invocation must be honored, and it must be unambiguous to require you to stop. Document the words used, not your interpretation of them.", "Volunteered statements are not the product of interrogation. Record that a statement was spontaneous when it was — that distinction is what preserves it."] },
  { n:6,
    sec:"U.S. Const. amend. VI",
    name:"Sixth Amendment — Counsel, Confrontation, Speedy Trial",
    anchor:{name:"Gideon v. Wainwright", cite:"372 U.S. 335 (1963)", court:"scotus"},
    also:"Massiah v. United States, 377 U.S. 201 (1964); Crawford v. Washington, 541 U.S. 36 (2004)",
    kw:"sixth amendment 6th counsel attorney lawyer confrontation speedy public trial jury impartial compulsory process lineup identification massiah",
    summary:"Guarantees counsel, confrontation, a speedy and public trial, an impartial jury, notice of the accusation, and compulsory process. The right to counsel attaches once adversarial proceedings begin — which is a different trigger from the Fifth Amendment right that Miranda protects.",
    text:"In all criminal prosecutions, the accused shall enjoy the right to a speedy and public trial, by an impartial jury of the State and district wherein the crime shall have been committed, which district shall have been previously ascertained by law, and to be informed of the nature and cause of the accusation; to be confronted with the witnesses against him; to have compulsory process for obtaining witnesses in his favor, and to have the Assistance of Counsel for his defence.",
    street:["The Sixth Amendment right to counsel attaches at the initiation of adversarial proceedings, not at arrest. Before that point the Miranda right is the one in play.", "Once it has attached and counsel is retained or appointed, deliberately eliciting statements about THAT charge without counsel is a Massiah problem, even where Miranda was given.", "Your report is confrontation evidence. Write it so it can be defended by the officer who wrote it, months later, under cross-examination."] },
  { n:7,
    sec:"U.S. Const. amend. VII",
    name:"Seventh Amendment — Civil Jury Trial",
    kw:"seventh amendment 7th civil jury trial common law twenty dollars",
    summary:"Preserves the right to a jury in federal civil suits at common law. Included for completeness — it governs civil procedure, not criminal enforcement.",
    text:"In Suits at common law, where the value in controversy shall exceed twenty dollars, the right of trial by jury shall be preserved, and no fact tried by a jury, shall be otherwise re-examined in any Court of the United States, than according to the rules of the common law.",
    street:["No direct field application. It does bear indirectly on you as a defendant in a § 1983 civil suit, where the jury right applies."] },
  { n:8,
    sec:"U.S. Const. amend. VIII",
    name:"Eighth Amendment — Bail, Fines, Cruel and Unusual Punishment",
    anchor:{name:"Timbs v. Indiana", cite:"586 U.S. 146 (2019)", court:"scotus"},
    also:"Estelle v. Gamble, 429 U.S. 97 (1976); Kingsley v. Hendrickson, 576 U.S. 389 (2015)",
    kw:"eighth amendment 8th excessive bail fines cruel unusual punishment jail detainee medical care conditions of confinement force on prisoner",
    summary:"Bars excessive bail and fines and cruel and unusual punishment. It governs the treatment of CONVICTED prisoners; for a pretrial detainee or an arrestee the claim runs under the Fourteenth Amendment's due process clause, and for force during a seizure it runs under the Fourth.",
    text:"Excessive bail shall not be required, nor excessive fines imposed, nor cruel and unusual punishments inflicted.",
    street:["Which amendment governs a force claim depends on the person's status: Fourth Amendment during a seizure, Fourteenth for a pretrial detainee, Eighth after conviction.", "Deliberate indifference to a serious medical need in custody is the recurring exposure. If someone in your custody says they cannot breathe or needs medication, document what you did about it.", "Excessive fines has teeth after Timbs — asset forfeiture is now subject to a proportionality challenge in state cases."] },
  { n:9,
    sec:"U.S. Const. amend. IX",
    name:"Ninth Amendment — Unenumerated Rights",
    kw:"ninth amendment 9th unenumerated rights retained by the people construction disparage",
    summary:"A rule of construction: listing some rights does not mean others do not exist. Rarely the basis for a claim on its own and almost never dispositive in a law enforcement case.",
    text:"The enumeration in the Constitution, of certain rights, shall not be construed to deny or disparage others retained by the people.",
    street:["No direct field application. It is a canon of interpretation, not a source of an enforceable rule you will apply on a call."] },
  { n:10,
    sec:"U.S. Const. amend. X",
    name:"Tenth Amendment — Reserved Powers",
    kw:"tenth amendment 10th reserved powers states police power federalism commandeering",
    summary:"Reserves to the states powers not delegated to the federal government. It is the constitutional footing for the state police power — the authority under which the Texas Penal Code and your own commission exist.",
    text:"The powers not delegated to the United States by the Constitution, nor prohibited by it to the States, are reserved to the States respectively, or to the people.",
    street:["No direct field application, but it is the answer to why a state officer enforces a state penal code at all: the police power is reserved, not federally granted."] },
];
