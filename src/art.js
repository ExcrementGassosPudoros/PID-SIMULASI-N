/**
 * p5.js GB Mandala - Thermal Core
 */

function setup() {
    const container = document.getElementById('p5-canvas-container');
    const rect = container.getBoundingClientRect();
    const canvas = createCanvas(rect.width, rect.height);
    canvas.parent('p5-canvas-container');
    angleMode(DEGREES);
}

function draw() {
    clear();
    translate(width / 2, height / 2);

    const state = window.appState;
    if (!state) return;

    const diff = state.processVar - state.setpoint;
    const error = Math.abs(diff);

    // Aesthetic: 4 colors only
    const colors = ["#8ba10f", "#8bac0f", "#306230", "#0f380f"];

    noFill();
    stroke(colors[3]);
    strokeWeight(2);

    // Mandala grows with Heat
    // Mandala grows with Heat - scaled by setpoint for dynamic range
    const size = map(state.processVar, 0, Math.max(state.setpoint * 2, 100), 50, 200);
    const segments = 8;

    for (let i = 0; i < segments; i++) {
        push();
        rotate(i * (360 / segments) + frameCount);

        if (error > 10) {
            // Unstable: Jagged spikes
            stroke(colors[2]);
            beginShape();
            for (let j = 0; j < 5; j++) {
                vertex(size / 2 + random(error), j * 10);
            }
            endShape();
        } else {
            // Stable: Harmonic blocks
            stroke(colors[3]);
            rect(size / 2, -10, 20, 20);
            line(0, 0, size / 2, 0);
        }
        pop();
    }

    // Core indicator
    fill(error > 10 ? colors[2] : colors[3]);
    rect(-10, -10, 20, 20);
}

function windowResized() {
    const container = document.getElementById('p5-canvas-container');
    const rect = container.getBoundingClientRect();
    resizeCanvas(rect.width, rect.height);
}
