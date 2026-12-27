import {mpPlugin} from './tools/mp.mjs';import {binaPlugin} from './tools/binalar.mjs';import {hataPlugin} from './tools/hatalar.mjs';
export default {base:'./',plugins:[mpPlugin(),binaPlugin(),hataPlugin()],build:{target:'esnext',chunkSizeWarningLimit:2000}};
