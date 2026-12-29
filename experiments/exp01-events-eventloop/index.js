const EventEmitter = require('events');

// ─────────────────────────────────────────────
//  1. Custom EventEmitter ("greet" & "exit")
// ─────────────────────────────────────────────
class AppEmitter extends EventEmitter {}
const appEmitter = new AppEmitter();

appEmitter.on('greet', (name) => {
  console.log(`[CustomEvent] Hello, ${name}! Welcome to Node.js Events.`);
});

appEmitter.once('exit', (code) => {
  console.log(`[CustomEvent] Exiting gracefully with status code: ${code}`);
});

console.log('=== Part 1: Custom EventEmitter ===');
appEmitter.emit('greet', 'Gorakh');
appEmitter.emit('greet', 'Student');
appEmitter.emit('exit', 0);
appEmitter.emit('exit', 1); // Ignored because registered with .once()

// ─────────────────────────────────────────────
//  2. Simulate DOM-like Event Handling
// ─────────────────────────────────────────────
class MiniElement extends EventEmitter {
  constructor(id) {
    super();
    this.id = id;
  }

  addEventListener(eventName, listener) {
    this.on(eventName, listener);
  }

  dispatchEvent(eventName, detail = {}) {
    this.emit(eventName, { target: this.id, type: eventName, detail });
  }
}

console.log('\n=== Part 2: DOM-like Event Simulation ===');
const submitButton = new MiniElement('submitBtn');
const nameInput = new MiniElement('nameInput');

nameInput.addEventListener('change', (e) => {
  console.log(`[DOM] ${e.target} -> ${e.type}:`, e.detail.value);
});

submitButton.addEventListener('click', (e) => {
  console.log(`[DOM] ${e.target} -> ${e.type}: Form submitted!`);
});

nameInput.dispatchEvent('change', { value: 'Gorakh Sharma' });
submitButton.dispatchEvent('click');

// ─────────────────────────────────────────────
//  3. Visualize the Node.js Event Loop
// ─────────────────────────────────────────────
console.log('\n=== Part 3: Event Loop Visualization ===');
console.log('1. Synchronous start');

setTimeout(() => {
  console.log('5. setTimeout (0ms) - Timers phase');
}, 0);

setImmediate(() => {
  console.log('6. setImmediate - Check phase');
});

process.nextTick(() => {
  console.log('3. process.nextTick - NextTick microtask queue');
});

Promise.resolve().then(() => {
  console.log('4. Promise.then - Promise microtask queue');
});

console.log('2. Synchronous end');
