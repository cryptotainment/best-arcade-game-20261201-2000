// Keyboard and mouse state, translated into canvas coordinates. The world reads this
// object once per step; nothing here knows the game's rules.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = canvas.width / 2;
    this.mouseY = 0;
    this.mouseDown = false;
    this.mouseSeen = false;
    this.keys = new Set();
    this.pressed = new Set();
    this.aimAngle = -Math.PI / 2;
    this.bind();
  }

  bind() {
    const toCanvas = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * this.canvas.width;
      const y = ((event.clientY - rect.top) / rect.height) * this.canvas.height;
      return { x, y };
    };
    this.canvas.addEventListener('mousemove', (event) => {
      const point = toCanvas(event);
      this.mouseX = point.x;
      this.mouseY = point.y;
      this.mouseSeen = true;
    });
    this.canvas.addEventListener('mousedown', (event) => {
      const point = toCanvas(event);
      this.mouseX = point.x;
      this.mouseY = point.y;
      this.mouseSeen = true;
      this.mouseDown = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.key.toLowerCase());
      this.keys.add(event.key.toLowerCase());
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDown = false;
    });
  }

  // Keys pressed since the last step, then forgotten: single actions, not holds.
  takePressed() {
    const pressed = this.pressed;
    this.pressed = new Set();
    return pressed;
  }

  get firing() {
    return this.mouseDown || this.keys.has(' ');
  }

  get orbitDirection() {
    let direction = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) direction -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) direction += 1;
    return direction;
  }
}
