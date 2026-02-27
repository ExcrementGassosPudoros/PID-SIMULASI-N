# Retro PID Simulator (GB DMG-01 Edition)

Professional industrial PIDT1 simulator with Gameboy DMG-01 aesthetics. This tool allows for real-time simulation of thermal processes using an advanced PID controller with Anti-Windup and setpoint weighting.

## 🧠 Control Engineering Analysis

The simulator implements a **PIDT1** algorithm, which is the industry standard for derivative actions to avoid amplification of high-frequency noise.

### Control Loop Diagram
```mermaid
graph LR
    SP[Setpoint] --> Sum((+))
    Sum --> PID[PIDT1 Controller]
    PID --> Out[Output 0-100%]
    Out --> Process[Thermal Process]
    Process --> PV[Process Variable]
    PV --> Sum
    
    subgraph Controller Logic
    PID -- Anti-Windup --> Integral
    PID -- Weighting --> P-Term
    PID -- Filter T1 --> D-Term
    end
```

### Key Technical Features
- **PIDT1 Math**: $U(s) = K_p (b \cdot SP - PV) + \frac{K_p}{T_i s} (SP - PV) + \frac{K_p T_d s}{1 + \frac{T_d}{N} s} (c \cdot SP - PV)$
- **Anti-Windup**: Back-calculation method to prevent integral saturation when the output reaches its limits.
- **Setpoint Weighting**: Adjustable parameters $b$ and $c$ to reduce overshoot during reference changes.
- **Process Model**: A First-Order Plus Dead Time (FOPDT) style lag model: $T \frac{dPV}{dt} + PV = K \cdot Out + PV_{ambient}$.

## 🕹️ User Manual (Gameboy Controls)

| Button | Function | Description |
| :--- | :--- | :--- |
| **A** | **RUN/STOP** | Resumes or pauses the real-time simulation. |
| **B** | **AUTO/MAN** | Toggles between Automatic and Manual control modes. |
| **D-Pad Up/Down** | **Adjust SP** | Increases/Decreases the Setpoint by ±5°C. |
| **D-Pad L/R** | **Fine Tuning** | Increases/Decreases the Setpoint by ±1°C. |
| **START** | **PROPERTIES** | Opens the pixel-art configuration menu. |
| **SELECT** | **MRES (Reset)** | Global system reset (Master Reset). |

## 🎓 Learning PID (Education Guide)

### For Automation Students:
1. **Gain ($K_p$):** Increase to make the system react faster. Be careful: too much gain causes oscillation.
2. **Integral ($T_i$):** Essential to eliminate state error ($SP - PV = 0$). Lower $T_i$ means stronger integral action.
3. **Derivative ($T_d$):** Provides "anticipation". Higher $T_d$ dampens the response but can be sensitive to noise (controlled here by $N$).
4. **Tuning Challenge:** Try to achieve a stable 80°C from 20°C ambient with zero overshoot using the Properties menu!

## 🛠️ Installation & Setup

1. Clone the repository or download the source code.
2. Ensure you have an internet connection (loads D3.js and p5.js via CDN).
3. Open `index.html` in any modern web browser.

### Project Structure
- `/src`: Core logic (`main.js`, `viz.js`, `art.js`).
- `/assets`: Visual styling and CSS.
- `/docs`: Educational resources and additional documentation.

---
**Repository**: [github.com/ExcrementGassosPudoros](https://github.com/ExcrementGassosPudoros)
