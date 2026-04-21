// Mock implementation of Node.js streams
class Stream {
  constructor() {
    this.readable = false;
    this.writable = false;
  }
  
  pipe() {
    return this;
  }
  
  on() {
    return this;
  }
  
  once() {
    return this;
  }
  
  emit() {
    return true;
  }
  
  end() {
    return this;
  }
  
  destroy() {
    return this;
  }
}

class Readable extends Stream {
  constructor() {
    super();
    this.readable = true;
  }
}

class Writable extends Stream {
  constructor() {
    super();
    this.writable = true;
  }
}

class Duplex extends Stream {
  constructor() {
    super();
    this.readable = true;
    this.writable = true;
  }
}

export { Stream, Readable, Writable, Duplex }; 