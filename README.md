# 🔬 Signal Lab — Interactive Signal Processing & Visualization Tool

A full-stack web application for **real-time signal generation**, **FFT-based frequency analysis**, and **interactive visualization**. Built with **React + Vite** on the frontend and **FastAPI + Python** on the backend.

![Tech Stack](https://img.shields.io/badge/React-19-blue?logo=react)
![Tech Stack](https://img.shields.io/badge/FastAPI-Python-green?logo=fastapi)
![Tech Stack](https://img.shields.io/badge/Plotly.js-Visualization-red?logo=plotly)
![Tech Stack](https://img.shields.io/badge/NumPy-FFT-orange?logo=numpy)

---

## ✨ Features

- **6 Waveform Types** — Sine, Cosine, Square, Triangle, Pulse, and Custom Equation
- **Custom Equation Support** — Write your own signal equations using NumPy syntax (e.g., `np.sin(2*np.pi*t) + 0.5*np.sin(10*np.pi*t)`)
- **FFT Analysis** — Real-time Fast Fourier Transform computation with magnitude and phase spectra
- **Dual Normalization Modes** — Fourier Series (periodic signals) vs. Fourier Transform (energy signals)
- **One-Sided & Two-Sided Spectrum Views** — Toggle between full and positive-frequency-only views
- **Interactive Controls** — Sliders for frequency, amplitude, and duration with real-time updates
- **Dark / Light Theme** — Toggle between dark and light mode for comfortable viewing
- **Responsive Layout** — Time-domain plot on top, magnitude and phase plots side-by-side below

---

## 🏗️ Project Structure

```
signal_simulation/
├── core_folder/                 # Backend (FastAPI + Python)
│   ├── main.py                  # FastAPI server & API endpoints
│   └── signal_core.py           # Signal processing logic (NumPy/SciPy)
│
├── signal-frontend/             # Frontend (React + Vite)
│   ├── src/
│   │   ├── App.jsx              # Main application component
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+** — [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** — [Download Node.js](https://nodejs.org/)

### 1. Clone the Repository

```bash
git clone https://github.com/Remonsaha-lab/signal_sim.git
cd signal_sim
```

### 2. Install Backend Dependencies

```bash
pip install fastapi uvicorn numpy scipy
```

### 3. Install Frontend Dependencies

```bash
cd signal-frontend
npm install
```

---

## ▶️ Running the Application

You need **two terminals** running simultaneously:

### Terminal 1 — Start the Backend (FastAPI)

```bash
cd core_folder
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

✅ Backend will be running at: **http://127.0.0.1:8000**

### Terminal 2 — Start the Frontend (React)

```bash
cd signal-frontend
npm run dev
```

✅ Frontend will be running at: **http://localhost:5173**

### 4. Open the App

Open your browser and go to → **http://localhost:5173**

---

## 🔧 How It Works

### Signal Generation (`signal_core.py`)

The `signalProcessor` class handles all signal processing:

1. **Time-Domain Generation** — Creates time-domain signals based on the selected waveform type using NumPy and SciPy
2. **FFT Computation** — Performs Fast Fourier Transform using `np.fft.fft()` with proper normalization
3. **Spectrum Output** — Returns magnitude and phase spectra for visualization

### Normalization Modes

| Mode | Formula | Use Case |
|------|---------|----------|
| **Series** (Fourier Series) | `|FFT| / N` | Periodic signals (sine, square, etc.) |
| **Transform** (Fourier Transform) | `|FFT| × dt` | Energy/aperiodic signals (pulse) |

### API Endpoints (`main.py`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/process_signal` | Health check — confirms API is running |
| `POST` | `/calculate_signal` | Accepts signal parameters, returns time & frequency domain data |

#### Example Request Body (`POST /calculate_signal`):

```json
{
  "type": "sine",
  "freq": 5.0,
  "amp": 1.0,
  "duration": 1.0,
  "mode": "series",
  "view": "two_sided",
  "custom_equation": ""
}
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Vite | UI framework & build tool |
| **Styling** | Tailwind CSS | Responsive design & dark mode |
| **Visualization** | Plotly.js | Interactive charts (time, magnitude, phase) |
| **HTTP Client** | Axios | Frontend ↔ Backend communication |
| **Backend** | FastAPI | RESTful API server |
| **Signal Processing** | NumPy, SciPy | FFT, waveform generation |
| **Validation** | Pydantic | Request data validation |

---

## 📸 Screenshots

> *Run the app and explore the interactive signal visualizations!*

**Dark Mode Interface:**
- Left panel: Signal controls (waveform type, frequency, amplitude, duration)
- Top right: Time-domain signal plot
- Bottom right: Magnitude spectrum & Phase spectrum

---

## 📝 Custom Equation Examples

Use the "Custom Equation" waveform type to define your own signals:

| Equation | Description |
|----------|-------------|
| `np.sin(2*np.pi*5*t)` | Simple 5 Hz sine wave |
| `np.sin(2*np.pi*t) + 0.5*np.sin(10*np.pi*t)` | Sum of two sine waves |
| `np.exp(-t) * np.sin(2*np.pi*5*t)` | Exponentially decaying sine |
| `np.where(t < 0.5, 1, 0)` | Step function |

> Variables available: `t` (time array), `np` (NumPy), `sin`, `cos`, `pi`, `exp`, `abs`, `sqrt`

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Remon Saha** — [GitHub](https://github.com/Remonsaha-lab)
