import { splitText, initReveals, initCountUps } from './modules/reveal.js';
import { initMotion } from './modules/motion.js';
import { initContent } from './modules/content.js';
import { initSchedule } from './modules/schedule.js';
import { initCommunity } from './modules/community.js';
import { initForms } from './modules/forms.js';
import { initNavigation } from './modules/navigation.js';

splitText();
initReveals();
initCountUps();
initContent();
initSchedule();
initCommunity();
initForms();
initNavigation();
initMotion();

document.getElementById('year').textContent = String(new Date().getFullYear());
