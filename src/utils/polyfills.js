// React Native polyfills
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

// Ensure global.crypto exists for Supabase auth
if (typeof global.crypto !== 'object') {
  global.crypto = {};
}

if (typeof global.crypto.getRandomValues !== 'function') {
  global.crypto.getRandomValues = () => {
    const array = new Uint8Array(16);
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return array;
  };
}

// Fix any missing global objects
global.process = global.process || {};
global.process.env = global.process.env || {};

// Prevent warning about checking for 'window'
if (typeof global.window === 'undefined') {
  global.window = global;
}

// Simple stream mock for Node.js compatibility
class Stream {
  constructor() {
    this._events = {};
  }
  
  pipe() { return this; }
  on(event, listener) { 
    this._events[event] = this._events[event] || [];
    this._events[event].push(listener);
    return this; 
  }
  once() { return this; }
  emit() { return true; }
  end() { return this; }
  destroy() { return this; }
}

class Readable extends Stream {
  constructor() { super(); }
  read() { return null; }
  push() { return true; }
}

class Writable extends Stream {
  constructor() { super(); }
  write() { return true; }
}

class Duplex extends Stream {
  constructor() { super(); }
  read() { return null; }
  write() { return true; }
}

// Events module polyfill
class EventEmitter {
  constructor() {
    this._events = {};
  }
  
  on(event, listener) {
    this._events[event] = this._events[event] || [];
    this._events[event].push(listener);
    return this;
  }
  
  once(event, listener) {
    const fn = (...args) => {
      this.removeListener(event, fn);
      listener(...args);
    };
    this.on(event, fn);
    return this;
  }
  
  removeListener(event, listener) {
    if (!this._events[event]) return this;
    this._events[event] = this._events[event].filter(l => l !== listener);
    return this;
  }
  
  emit(event, ...args) {
    if (!this._events[event]) return false;
    this._events[event].forEach(listener => listener(...args));
    return true;
  }
}

const events = {
  EventEmitter
};

// Set up global polyfills
if (typeof global !== 'undefined') {
  // Add stream polyfills
  global.Stream = Stream;
  global.stream = { Stream, Readable, Writable, Duplex };
  
  // Add events polyfill
  global.events = events;
  global.EventEmitter = EventEmitter;
  
  // Add other Node.js built-ins
  global.process = global.process || {};
  global.process.env = global.process.env || {};
  global.process.nextTick = function(callback) { setTimeout(callback, 0); };
  global.setImmediate = function(callback) { setTimeout(callback, 0); };
  
  // Mock require for common Node.js modules
  const originalRequire = global.require || (() => {});
  global.require = (name) => {
    if (name === 'stream') return global.stream;
    if (name === 'events') return global.events;
    return originalRequire(name);
  };
}

export { 
  Stream, 
  Readable, 
  Writable, 
  Duplex, 
  events,
  EventEmitter
}; 