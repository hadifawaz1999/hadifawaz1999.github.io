import {renderShell} from './components/shell.js';
import {renderProfile} from './sections/profile.js';
import {renderTalks,renderVisitors,renderReviewing} from './sections/activities.js';
renderShell();
for(const [render,target] of [[renderProfile,'#profile'],[renderTalks,'#activities-invited'],[renderVisitors,'#activities-visitors'],[renderReviewing,'#activities-reviewing']]){
 render().catch(error=>{console.error(error);document.querySelector(target).textContent='Content could not be loaded.';});
}
