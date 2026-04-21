// Simple EventEmitter implementation for Node.js 'events' module

class EventEmitter {
  constructor() {
    this._events = {};
    this._eventsCount = 0;
    this._maxListeners = undefined;
  }

  addListener(type, listener) {
    return this.on(type, listener);
  }

  on(type, listener) {
    if (this._events[type]) {
      this._events[type].push(listener);
    } else {
      this._events[type] = [listener];
      this._eventsCount++;
    }
    return this;
  }

  once(type, listener) {
    const onceWrapper = (...args) => {
      this.removeListener(type, onceWrapper);
      listener.apply(this, args);
    };
    this.on(type, onceWrapper);
    return this;
  }

  removeListener(type, listener) {
    if (this._events[type]) {
      const idx = this._events[type].indexOf(listener);
      if (idx !== -1) {
        this._events[type].splice(idx, 1);
        if (this._events[type].length === 0) {
          delete this._events[type];
          this._eventsCount--;
        }
      }
    }
    return this;
  }

  off(type, listener) {
    return this.removeListener(type, listener);
  }

  removeAllListeners(type) {
    if (type) {
      if (this._events[type]) {
        delete this._events[type];
        this._eventsCount--;
      }
    } else {
      this._events = {};
      this._eventsCount = 0;
    }
    return this;
  }

  listeners(type) {
    return this._events[type] ? [...this._events[type]] : [];
  }

  emit(type, ...args) {
    if (!this._events[type]) return false;
    
    const listeners = this._events[type];
    for (let i = 0; i < listeners.length; i++) {
      listeners[i].apply(this, args);
    }
    return true;
  }

  listenerCount(type) {
    return this._events[type] ? this._events[type].length : 0;
  }

  setMaxListeners(n) {
    this._maxListeners = n;
    return this;
  }

  getMaxListeners() {
    return this._maxListeners === undefined ? 10 : this._maxListeners;
  }
}

// Export the EventEmitter class and a prebuilt instance
const events = {
  EventEmitter,
  defaultMaxListeners: 10,
};

export default events; 