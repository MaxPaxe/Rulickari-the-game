export const LETHAL_WEAPONS = [
  { name:'BERETTA 92F', mag:8, maxRes:64, dmg:28, rate:0.24, spread:0.014, reload:1.35, sfx:'shot', pellets:1, auto:false },
  { name:'M870 BROKOVNICE', mag:5, maxRes:30, dmg:14, rate:0.78, spread:0.075, reload:1.85, sfx:'shotgun', pellets:6, auto:false },
  { name:'ŠKORPION VZ.61', mag:18, maxRes:90, dmg:15, rate:0.095, spread:0.038, reload:1.55, sfx:'skorpion', pellets:1, auto:true }
];

export const NONLETHAL_WEAPONS = [
  { name:'GUMOVÁ PISTOLE', mag:8, maxRes:64, dmg:20, rate:0.26, spread:0.016, reload:1.3, sfx:'rubber', pellets:1, auto:false },
  { name:'BEANBAG BROKOVNICE', mag:5, maxRes:25, dmg:8, rate:0.80, spread:0.07, reload:1.8, sfx:'rubber', pellets:5, auto:false }
];
