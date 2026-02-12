import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PlotlyComponent from 'react-plotly.js';
const Plot = PlotlyComponent.default || PlotlyComponent;

// Icons
const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);
const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

function App() {
  const [params, setParams] = useState({
    type: 'sine',
    freq: 2,
    amp: 1,
    duration: 1.0,
    mode: 'series',
    view: 'two_sided',
    custom_equation: 'np.sin(2*np.pi*t) + 0.5*np.sin(10*np.pi*t)'
  });

  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true); // Default to dark mode for scientific look

  // Manual fetch function
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:8000/calculate_signal', params);
      setGraphData(response.data);
    } catch (error) {
      console.error("Error fetching signal data:", error);
    }
    setLoading(false);
  };

  // Initial load only
  useEffect(() => {
    fetchData();
  }, []); // Only run once on mount

  // ... (previous code) ...


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'mode') {
      setParams(prev => ({ ...prev, mode: checked ? 'transform' : 'series' }));
    } else {
      setParams(prev => ({
        ...prev,
        [name]: type === 'range' ? parseFloat(value) : value
      }));
    }
  };

  const theme = darkMode
    ? { bg: 'bg-zinc-900', panel: 'bg-zinc-800', border: 'border-zinc-700', text: 'text-zinc-200', textMuted: 'text-zinc-400', accent: 'text-blue-400', input: 'bg-zinc-900 border-zinc-700' }
    : { bg: 'bg-gray-100', panel: 'bg-white', border: 'border-gray-300', text: 'text-gray-800', textMuted: 'text-gray-500', accent: 'text-blue-600', input: 'bg-white border-gray-300' };

  const plotTheme = darkMode
    ? { paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', font: { color: '#e4e4e7' } } // zinc-200
    : { paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', font: { color: '#374151' } }; // gray-700

  return (
    <div className={`flex h-screen ${theme.bg} ${theme.text} overflow-hidden font-sans text-sm`}>

      {/* LEFT PANEL - CONTROLS */}
      <aside className={`w-64 flex flex-col border-r ${theme.border} ${theme.panel}`}>
        {/* Header */}
        <div className={`p-3 border-b ${theme.border} flex justify-between items-center bg-opacity-50`}>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="font-bold tracking-wide uppercase text-xs">Signal Lab</span>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-1 rounded hover:bg-opacity-10 hover:bg-gray-500 transition`}
          >
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">

          {/* Section: Source */}
          <div className="space-y-3">
            <div className={`uppercase text-[10px] font-bold ${theme.textMuted} tracking-wider`}>Source</div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Waveform</label>
              <select
                name="type"
                value={params.type}
                onChange={handleChange}
                className={`w-full p-1.5 text-xs border rounded outline-none focus:ring-1 focus:ring-blue-500 ${theme.input} ${theme.border}`}
              >
                <option value="sine">Sine</option>
                <option value="cosine">Cosine</option>
                <option value="square">Square</option>
                <option value="triangle">Triangle</option>
                <option value="pulse">Pulse</option>
                <option value="custom">Custom Equation</option>
              </select>
            </div>

            {params.type === 'custom' && (
              <div className="space-y-1">
                <label className="text-xs font-medium">Equation (t, np)</label>
                <textarea
                  name="custom_equation"
                  value={params.custom_equation}
                  onChange={handleChange}
                  rows={3}
                  className={`w-full p-1.5 text-xs border rounded outline-none focus:ring-1 focus:ring-blue-500 font-mono ${theme.input} ${theme.border}`}
                  placeholder="e.g. np.sin(2*np.pi*t)"
                />
                <p className="text-[10px] text-gray-400">Use 't' for time, 'np' for numpy.</p>
              </div>
            )}

            <SliderInput label="Frequency" name="freq" value={params.freq} min={0.5} max={20} step={0.5} unit="Hz" onChange={handleChange} theme={theme} />
            <SliderInput label="Amplitude" name="amp" value={params.amp} min={0.1} max={5} step={0.1} unit="V" onChange={handleChange} theme={theme} />

            <button
              onClick={fetchData}
              disabled={loading}
              className={`w-full py-2 px-4 rounded font-bold text-xs tracking-wide uppercase transition shadow-sm ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'} ${darkMode ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
            >
              {loading ? 'Generating...' : 'Generate Signal'}
            </button>
          </div>

          <div className={`h-px ${theme.border} w-full`} />

          {/* Section: Sampling */}
          <div className="space-y-3">
            <div className={`uppercase text-[10px] font-bold ${theme.textMuted} tracking-wider`}>Sampling</div>

            <SliderInput label="Duration" name="duration" value={params.duration} min={0.5} max={5} step={0.5} unit="s" onChange={handleChange} theme={theme} />
          </div>

          <div className={`h-px ${theme.border} w-full`} />

          {/* Section: Analysis */}
          <div className="space-y-3">
            <div className={`uppercase text-[10px] font-bold ${theme.textMuted} tracking-wider`}>Analysis</div>

            <div className="flex items-center justify-between">
              <span className="text-xs">Transform Mode</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" name="mode" checked={params.mode === 'transform'} onChange={handleChange} className="sr-only peer" />
                <div className="w-8 h-4 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex rounded border overflow-hidden ${theme.border}">
              <button
                onClick={() => setParams(prev => ({ ...prev, view: 'two_sided' }))}
                className={`flex-1 py-1 text-[10px] items-center justify-center flex transition ${params.view === 'two_sided' ? 'bg-blue-600 text-white' : theme.panel}`}
              >
                Two-Sided
              </button>
              <div className={`w-px ${theme.border}`}></div>
              <button
                onClick={() => setParams(prev => ({ ...prev, view: 'one_sided' }))}
                className={`flex-1 py-1 text-[10px] items-center justify-center flex transition ${params.view === 'one_sided' ? 'bg-blue-600 text-white' : theme.panel}`}
              >
                One-Sided
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className={`p-2 text-[10px] text-center ${theme.textMuted} border-t ${theme.border}`}>
          v1.0.0 • React • FastAPI
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0 bg-opacity-50">

        {/* Top: Time Domain */}
        <div className="flex-1 p-2 min-h-0 relative">
          <div className={`absolute inset-2 ${theme.panel} border ${theme.border} rounded shadow-sm flex flex-col`}>
            <div className={`px-3 py-1 border-b ${theme.border} text-xs font-semibold uppercase tracking-wider ${theme.textMuted}`}>Time Domain</div>
            <div className="flex-1 relative">
              {graphData && (
                <Plot
                  data={[{
                    x: graphData.time_domain.time,
                    y: graphData.time_domain.amplitude,
                    type: 'scatter',
                    mode: 'lines',
                    line: { width: 2, color: '#3b82f6' }, // blue-500
                  }]}
                  layout={{
                    ...plotTheme,
                    autosize: true,
                    margin: { l: 40, r: 20, t: 20, b: 30 },
                    xaxis: { gridcolor: darkMode ? '#3f3f46' : '#e5e7eb', zerolinecolor: darkMode ? '#71717a' : '#9ca3af' },
                    yaxis: { gridcolor: darkMode ? '#3f3f46' : '#e5e7eb', zerolinecolor: darkMode ? '#71717a' : '#9ca3af' }
                  }}
                  useResizeHandler
                  style={{ width: '100%', height: '100%' }}
                  config={{ displayModeBar: false }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Bottom: Frequency Domain */}
        <div className="flex-1 p-2 min-h-0 flex gap-2 pt-0">

          {/* Magnitude */}
          <div className={`flex-1 ${theme.panel} border ${theme.border} rounded shadow-sm flex flex-col relative`}>
            <div className={`px-3 py-1 border-b ${theme.border} text-xs font-semibold uppercase tracking-wider ${theme.textMuted}`}>Magnitude</div>
            <div className="flex-1 relative">
              {graphData && (
                <Plot
                  data={[{
                    x: graphData.frequency_domain.frequency,
                    y: graphData.frequency_domain.magnitude,
                    type: 'bar',
                    marker: { color: '#ef4444' }, // red-500
                  }]}
                  layout={{
                    ...plotTheme,
                    autosize: true,
                    margin: { l: 40, r: 20, t: 20, b: 30 },
                    xaxis: { gridcolor: darkMode ? '#3f3f46' : '#e5e7eb' },
                    yaxis: { gridcolor: darkMode ? '#3f3f46' : '#e5e7eb' }
                  }}
                  useResizeHandler
                  style={{ width: '100%', height: '100%' }}
                  config={{ displayModeBar: false }}
                />
              )}
            </div>
          </div>

          {/* Phase */}
          <div className={`flex-1 ${theme.panel} border ${theme.border} rounded shadow-sm flex flex-col relative`}>
            <div className={`px-3 py-1 border-b ${theme.border} text-xs font-semibold uppercase tracking-wider ${theme.textMuted}`}>Phase</div>
            <div className="flex-1 relative">
              {graphData && (
                <Plot
                  data={[{
                    x: graphData.frequency_domain.frequency,
                    y: graphData.frequency_domain.phase,
                    type: 'scatter',
                    mode: 'markers',
                    marker: { color: '#10b981', size: 4 }, // emerald-500
                  }]}
                  layout={{
                    ...plotTheme,
                    autosize: true,
                    margin: { l: 40, r: 20, t: 20, b: 30 },
                    xaxis: { gridcolor: darkMode ? '#3f3f46' : '#e5e7eb' },
                    yaxis: { gridcolor: darkMode ? '#3f3f46' : '#e5e7eb' }
                  }}
                  useResizeHandler
                  style={{ width: '100%', height: '100%' }}
                  config={{ displayModeBar: false }}
                />
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

const SliderInput = ({ label, name, value, min, max, step, unit, onChange, theme }) => (
  <div className="space-y-1">
    <div className="flex justify-between items-center">
      <span className="text-xs font-medium">{label}</span>
      <span className={`text-[10px] font-mono ${theme.accent}`}>{value.toFixed(1)} {unit}</span>
    </div>
    <input
      type="range"
      name={name}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      className={`w-full h-1.5 appearance-none rounded-lg cursor-pointer ${theme.border} bg-gray-600 accent-blue-500`}
    />
  </div>
);

export default App;
