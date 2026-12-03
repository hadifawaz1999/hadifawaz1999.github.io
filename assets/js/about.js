import {renderShell} from './components/shell.js';
import {renderProfile} from './sections/profile.js';
import {renderAbout} from './sections/about.js';
renderShell();
renderProfile().catch(console.error);
renderAbout().catch(error=>{console.error(error);document.querySelector('#about-bio').append('Some content could not be loaded.');});
