/**
 * Hero photos of the Germany job listings: the two pictures (A and B) of the matching recruiting
 * ad (`~/Desktop/Campaigns/New data/Samples_Nikola/masters/`, ad code in the comment), without
 * the ad's text and logo. Specialties without an ad have their own pictures, made in Gemini in the
 * same style on 2026-12-04 (originals in Claude files → sbp-website → job-hero-images). They are AI-generated, so the hero shows the "KI-generiertes
 * Symbolbild" label (campaign rule). Every photo has the people on the right and calm dark space
 * on the left, where the hero text sits.
 * A listing left out of JOB_PHOTOS keeps the plain hero.
 */

const set = (name: string, count = 2) =>
  Array.from({ length: count }, (_, i) => `/images/jobs/${name}-${i + 1}.jpg`);

const PHOTOS = {
  emergency: set("notaufnahme"), // S01
  geriatricNursing: set("altersmedizin-pflege"), // S02
  pulmonologyNursing: set("pneumologie-pflege"), // S03
  pediatricNursing: set("paediatrie-pflege"), // S04
  intensive: set("intensiv"), // S06
  childrensNursing: set("kinderkrankenpflege"), // S07
  midwifery: set("geburtshilfe"), // S08
  pulmonology: set("pneumologie-arzt"), // S09
  pediatricEmergency: set("kindernotaufnahme"), // S10
  pediatricGastro: set("kinder-gastroenterologie"), // S11
  pediatrics: set("kinder-jugendmedizin"), // S12
  stroke: set("schlaganfall"), // S13
  internalGeriatrics: set("innere-geriatrie"), // S14
  geriatrics: set("geriatrie-facharzt"), // S15
  gastroenterology: set("gastroenterologie"), // S16 Gastroenterologie
  diabetology: set("diabetologie"), // S16 Diabetologie
  warehouseWandlitz: set("lager-wandlitz"), // L35 Lager Wandlitz
  // Website only (no ad):
  radiology: set("radiologie"),
  traumaSurgery: set("unfallchirurgie"),
  gynecology: set("gynaekologie"),
  generalMedicine: set("allgemeinmedizin"),
} as const;

/** Listing slug → its hero photos. */
export const JOB_PHOTOS: Record<string, readonly string[]> = {
  // Nursing and midwifery: each has its own ad.
  "pflegefachkraft-m-w-d-zentrale-notaufnahme-in-balingen": PHOTOS.emergency,
  "pflegefachkraft-m-w-d-altersmedizin-geriatrie-in-albstadt": PHOTOS.geriatricNursing,
  "pflegefachkraft-m-w-d-pneumologie-in-albstadt": PHOTOS.pulmonologyNursing,
  "pflegefachkraft-m-w-d-paediatrie-in-balingen": PHOTOS.pediatricNursing,
  "fachpflegekraft-m-w-d-intensivpflege-in-frankfurt-am-main": PHOTOS.intensive,
  "kinderkrankenpfleger-m-w-d-in-frankfurt-am-main": PHOTOS.childrensNursing,
  "hebamme-m-w-d-geburtshilfe-kreisssaal-in-korbach": PHOTOS.midwifery,

  // Doctors with their own ad.
  "oberarzt-m-w-d-pneumologie-in-albstadt": PHOTOS.pulmonology,
  "oberarzt-m-w-d-kindernotaufnahme-in-balingen": PHOTOS.pediatricEmergency,
  "oberarzt-m-w-d-paediatrische-gastroenterologie-in-balingen": PHOTOS.pediatricGastro,
  "facharzt-m-w-d-fuer-kinder-und-jugendmedizin-in-balingen": PHOTOS.pediatrics,
  "oberarzt-m-w-d-geriatrie-schlaganfallversorgung-in-albstadt": PHOTOS.stroke,
  "oberarzt-m-w-d-fuer-innere-medizin-und-geriatrie-in-heppenheim": PHOTOS.internalGeriatrics,
  "facharzt-m-w-d-fuer-innere-medizin-mit-geriatrie-in-heppenheim": PHOTOS.geriatrics,
  "facharzt-m-w-d-fuer-gastroenterologie-in-berlin": PHOTOS.gastroenterology,
  "facharzt-m-w-d-fuer-diabetologie-in-berlin": PHOTOS.diabetology,

  // Doctors without their own ad: the pictures of the same department or setting.
  "facharzt-m-w-d-fuer-pneumologie-in-albstadt": PHOTOS.pulmonology,
  "facharzt-m-w-d-fuer-innere-medizin-mit-weiterbildung-pneumologie-in-albstadt": PHOTOS.pulmonology,
  "assistenzarzt-m-w-d-paediatrie-in-balingen": PHOTOS.pediatrics,
  "oberarzt-m-w-d-zentrale-notaufnahme-in-balingen": PHOTOS.emergency,
  "oberarzt-m-w-d-innere-medizin-zentrale-notaufnahme-in-albstadt": PHOTOS.emergency,
  "oberarzt-m-w-d-intensivmedizin-in-albstadt": PHOTOS.intensive,
  "facharzt-m-w-d-fuer-anaesthesiologie-und-intensivmedizin-in-balingen": PHOTOS.intensive,
  "assistenzarzt-m-w-d-anaesthesiologie-und-intensivmedizin-in-balingen": PHOTOS.intensive,
  "leitender-oberarzt-m-w-d-allgemeine-innere-medizin-in-albstadt": PHOTOS.internalGeriatrics,
  "assistenzarzt-m-w-d-fuer-die-zusatzweiterbildung-palliativmedizin-in-albstadt": PHOTOS.internalGeriatrics,

  // Their own pictures (website only).
  "leitender-oberarzt-m-w-d-radiologie-in-albstadt": PHOTOS.radiology,
  "facharzt-m-w-d-fuer-radiologie-in-albstadt": PHOTOS.radiology,
  "assistenzarzt-m-w-d-unfallchirurgie-und-orthopaedie-in-balingen": PHOTOS.traumaSurgery,
  "facharzt-m-w-d-fuer-unfallchirurgie-und-orthopaedie-in-balingen": PHOTOS.traumaSurgery,
  "assistenzarzt-m-w-d-gynaekologie-und-geburtshilfe-in-balingen": PHOTOS.gynecology,
  "assistenzarzt-m-w-d-in-weiterbildung-allgemeinmedizin-in-balingen": PHOTOS.generalMedicine,
  // Same pictures as its Meta ad L35.
  "lagermitarbeiter-m-w-d-inventur-und-bestandsaufnahme-in-wandlitz": PHOTOS.warehouseWandlitz,
};
