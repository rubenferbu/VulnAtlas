import { listen } from './serve.mjs';
listen().once('listening', () => console.log('http://127.0.0.1:4173/'));
