import { createApp } from 'vue'
import App from './App.vue'
import Pixel from './Pixel.vue'
import '@fontsource/press-start-2p/latin-400.css'
import './style.css'
createApp(App).component('Pixel', Pixel).mount('#app')
