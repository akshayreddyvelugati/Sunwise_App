// Simple stream mocks for compatibility with React Native
class ReadableStream {
  constructor() {
    this._reader = null;
  }
  
  getReader() {
    this._reader = {
      read: () => Promise.resolve({ done: true, value: undefined }),
      releaseLock: () => {}
    };
    return this._reader;
  }
}

class WritableStream {
  constructor() {
    this._writer = null;
  }
  
  getWriter() {
    this._writer = {
      write: (chunk) => Promise.resolve(),
      close: () => Promise.resolve(),
      releaseLock: () => {}
    };
    return this._writer;
  }
}

class TransformStream {
  constructor() {
    this.readable = new ReadableStream();
    this.writable = new WritableStream();
  }
}

class ByteLengthQueuingStrategy {
  constructor() {}
}

class CountQueuingStrategy {
  constructor() {}
}

export {
  ReadableStream,
  WritableStream,
  TransformStream,
  ByteLengthQueuingStrategy,
  CountQueuingStrategy
};

// Default export to match the original
export default {
  ReadableStream,
  WritableStream,
  TransformStream,
  ByteLengthQueuingStrategy,
  CountQueuingStrategy
}; 