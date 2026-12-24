import {mpPlugin} from './tools/mp.mjs';
export default {base:'./',plugins:[mpPlugin()],build:{target:'esnext',chunkSizeWarningLimit:2000}};
