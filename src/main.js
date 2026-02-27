/**
 * GB THERMAL PID - PHYSICS & LOGIC
 */

class PIDController {
    constructor(cfg) {
        this.gain = cfg.kp;
        this.ti = cfg.ti;
        this.td = cfg.td;
        this.n = cfg.alpha;
        this.b = cfg.b;
        this.c = cfg.c;

        this.integral = 0;
        this.prevProcessVar = 0;
        this.prevFilteredDerivative = 0;
        this.prevSetpoint = 0;
        this.lastTime = Date.now();
        this.mode = 'AUTO';
        this.manualOutput = 0;

        this.outMin = cfg.min;
        this.outMax = cfg.max;
        this.prevOutput = 0;
    }

    update(setpoint, processVar) {
        if (this.mode === 'MANUAL') return this.manualOutput;

        const now = Date.now();
        const dt = Math.min((now - this.lastTime) / 1000, 0.5); // Cap dt to avoid large jumps
        if (dt <= 0) return this.prevOutput;
        this.lastTime = now;

        // P-term with setpoint weighting b
        const pTerm = this.gain * (this.b * setpoint - processVar);

        // I-term (standard error)
        const error = setpoint - processVar;
        this.integral += (this.gain / (this.ti + 0.001)) * error * dt;

        // D-term with setpoint weighting c and filter alpha (N)
        // D(s) = (Kp * Td * s * (c*SP - PV)) / (1 + (Td/N)*s)
        const tf = this.td / (this.n + 0.001);
        const ad = tf / (tf + dt + 0.001);
        const bd = (this.gain * this.td) / (tf + dt + 0.001);

        const dInput = this.c * setpoint - processVar;
        const prevDInput = this.c * this.prevSetpoint - this.prevProcessVar;

        const dTerm = ad * this.prevFilteredDerivative + bd * (dInput - prevDInput);

        this.prevSetpoint = setpoint;
        this.prevProcessVar = processVar;
        this.prevFilteredDerivative = dTerm;

        let output = pTerm + this.integral + dTerm;

        // Anti-Windup (Back-calculation)
        if (output > this.outMax) {
            this.integral -= (output - this.outMax);
            output = this.outMax;
        } else if (output < this.outMin) {
            this.integral -= (output - this.outMin);
            output = this.outMin;
        }

        this.prevOutput = output;
        return output;
    }

    setMode(newMode) {
        if (newMode === 'AUTO' && this.mode === 'MANUAL') {
            const pTerm = this.gain * (this.b * window.appState.setpoint - window.appState.processVar);
            this.integral = this.manualOutput - pTerm - this.prevFilteredDerivative;
        }
        this.mode = newMode;
    }
}

const state = {
    setpoint: 50,
    processVar: 20,
    ambientTemp: 20,
    history: [],
    maxHistory: 200,
    isRunning: true,
    isMenuOpen: false,
    config: {
        kp: 200, ti: 10, td: 50, alpha: 10,
        b: 1.0, c: 0.0,
        max: 100, min: 0,
        pgain: 5.8, ptau: 5.0
    }
};

const pid = new PIDController(state.config);

document.addEventListener('DOMContentLoaded', () => {
    const statusMode = document.getElementById('status-mode');
    const statusRun = document.getElementById('status-run');
    const powerDot = document.querySelector('.power-dot');
    const configMenu = document.getElementById('config-menu');
    const spVal = document.getElementById('sp-val');
    const pvVal = document.getElementById('pv-val');
    const explanationText = document.getElementById('explanation-text');

    const updateSetpoint = (val) => {
        state.setpoint = Math.max(0, Math.min(1000, parseInt(val) || 0));
        spVal.innerText = state.setpoint;
        explanationText.innerText = `SETPOINT: ${state.setpoint}°C`;
    };

    // D-PAD
    document.getElementById('dpad-up').onclick = () => updateSetpoint(state.setpoint + 5);
    document.getElementById('dpad-down').onclick = () => updateSetpoint(state.setpoint - 5);
    document.getElementById('dpad-right').onclick = () => updateSetpoint(state.setpoint + 1);
    document.getElementById('dpad-left').onclick = () => updateSetpoint(state.setpoint - 1);

    // A Button: Run/Stop
    document.getElementById('btn-a').onclick = () => {
        state.isRunning = !state.isRunning;
        statusRun.innerText = state.isRunning ? "RUNNING" : "STOPPED";
        powerDot.classList.toggle('on', state.isRunning);
        explanationText.innerText = state.isRunning ? "SIMULATION RESUMED" : "SIMULATION PAUSED";
    };

    // B Button: Mode
    document.getElementById('btn-b').onclick = () => {
        const newMode = pid.mode === 'AUTO' ? 'MANUAL' : 'AUTO';
        pid.setMode(newMode);
        statusMode.innerText = newMode;
        explanationText.innerText = `MODE: ${newMode}`;
        if (newMode === 'MANUAL') pid.manualOutput = pid.prevOutput;
    };

    // START Button: Menu Toggle
    document.getElementById('btn-start').onclick = () => {
        state.isMenuOpen = !state.isMenuOpen;
        configMenu.classList.toggle('hidden', !state.isMenuOpen);

        if (state.isMenuOpen) {
            // Fill inputs with CURRENT state
            document.getElementById('cfg-kp').value = state.config.kp;
            document.getElementById('cfg-ti').value = state.config.ti;
            document.getElementById('cfg-td').value = state.config.td;
            document.getElementById('cfg-alpha').value = state.config.alpha;
            document.getElementById('cfg-b').value = state.config.b;
            document.getElementById('cfg-c').value = state.config.c;
            document.getElementById('cfg-max').value = state.config.max;
            document.getElementById('cfg-min').value = state.config.min;
            document.getElementById('cfg-pgain').value = state.config.pgain;
            document.getElementById('cfg-ptau').value = state.config.ptau;
            explanationText.innerText = "MENU OPEN";
        }
    };

    // Menu: SAVE & EXIT
    document.getElementById('menu-save').onclick = () => {
        // Read values
        state.config.kp = parseFloat(document.getElementById('cfg-kp').value);
        state.config.ti = parseFloat(document.getElementById('cfg-ti').value);
        state.config.td = parseFloat(document.getElementById('cfg-td').value);
        state.config.alpha = parseFloat(document.getElementById('cfg-alpha').value);
        state.config.b = parseFloat(document.getElementById('cfg-b').value);
        state.config.c = parseFloat(document.getElementById('cfg-c').value);
        state.config.max = parseFloat(document.getElementById('cfg-max').value);
        state.config.min = parseFloat(document.getElementById('cfg-min').value);
        state.config.pgain = parseFloat(document.getElementById('cfg-pgain').value);
        state.config.ptau = parseFloat(document.getElementById('cfg-ptau').value);

        // Sync PID
        pid.gain = state.config.kp;
        pid.ti = state.config.ti;
        pid.td = state.config.td;
        pid.n = state.config.alpha;
        pid.b = state.config.b;
        pid.c = state.config.c;
        pid.outMax = state.config.max;
        pid.outMin = state.config.min;

        state.isMenuOpen = false;
        configMenu.classList.add('hidden');
        explanationText.innerText = "CONFIG APPLIED";
    };

    // Menu: CANCEL / BACK (No change)
    document.getElementById('menu-cancel').onclick = () => {
        state.isMenuOpen = false;
        configMenu.classList.add('hidden');
        explanationText.innerText = "CHANGES DISCARDED";
    };

    // SELECT Button: RESET (MRES)
    document.getElementById('btn-select').onclick = () => {
        state.processVar = state.ambientTemp;
        pid.integral = 0;
        pid.prevFilteredDerivative = 0;
        pid.prevSetpoint = state.setpoint;
        pid.prevProcessVar = state.processVar;
        state.history = [];
        explanationText.innerText = "SYSTEM RESET (MRES)";
    };

    let lastLoopTime = Date.now();
    function thermalLoop() {
        const now = Date.now();
        const dt = Math.min((now - lastLoopTime) / 1000, 0.1);
        lastLoopTime = now;

        if (dt > 0 && state.isRunning) {
            const powerOutput = pid.update(state.setpoint, state.processVar);

            // Industrial Process Model: dT/dt = (K*Output - (T - Tambient)) / Tau
            const heatEffect = (state.config.pgain * powerOutput) - (state.processVar - state.ambientTemp);
            const deltaVar = (heatEffect / state.config.ptau) * dt;

            state.processVar += deltaVar;
            pvVal.innerText = state.processVar.toFixed(1);

            state.history.push({
                time: now,
                setpoint: state.setpoint,
                pv: state.processVar
            });

            if (state.history.length > state.maxHistory) state.history.shift();
        }

        requestAnimationFrame(thermalLoop);
    }
    thermalLoop();
});

window.appState = state;
window.pid = pid;
