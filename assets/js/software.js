import {renderShell} from './components/shell.js';
import {renderProfile} from './sections/profile.js';
import {renderOpenSource,renderPortfolio,renderApps} from './sections/software.js';
renderShell();
for(const [render,target] of [[renderProfile,'#profile'],[renderOpenSource,'#software-open-source'],[renderPortfolio,'#software-projects'],[renderApps,'#software-apps']])render().catch(error=>{console.error(error);document.querySelector(target).textContent='Content could not be loaded.';});
