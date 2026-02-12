import numpy as np 
from scipy import signal
import matplotlib.pyplot as plt
class signalProcessor:
    def __init__(self , sampling_rate =1000):
        """
        initializes the processor.
        sampling_rate (Fs): How many data points per second. 
        Higher = smoother graphs but more computation.
        """
        self.Fs = sampling_rate # sample frequency
        self.dt = 1.0 / sampling_rate # sample time interval
    # Generate time domain signal array
    def generate_time_domain(self , signal_type , amp , freq , duration , pulse_width_ratio = 0.5, **kwargs):
        """
       Generate time_domain signal array
        """
        # Create time vector
        N = int(self.Fs * duration) # Number of sample points
        t = np.linspace(0, duration , N, endpoint = False)  # Endpoint = false because if True first and last ponts are identical , casue jumps , and make error in FFT

         # signal initialization
        y = np.zeros(N)
        if signal_type == "sine":
             y = amp *np.sin(2 * np.pi * freq * t)
        elif signal_type == "cosine":
            y = amp* np.cos(2 * np.pi * freq * t)
        elif signal_type == "square":
             y = amp * signal.square(2 * np.pi * freq * t )
        elif signal_type == "triangle":
             y = amp *   signal.sawtooth(2 * np.pi * freq * t , width = 0.5)
        elif signal_type == "pulse":
             # Create a signal pulse centre in the time window
             # Logic : 1 if within pulse width else 0
             center_t = duration / 2
             pulse_width = duration * pulse_width_ratio
             y = np.where(np.abs(t - center_t) < pulse_width / 2, amp, 0) #np.where use vectorized operations for efficiency
        elif signal_type == "custom":
             # Custom equation handling
             # Using a restricted environment for safety
             equation = kwargs.get('custom_equation', '0')
             allowed_names = {"np": np, "t": t, "sin": np.sin, "cos": np.cos, "pi": np.pi, "exp": np.exp, "abs": np.abs, "sqrt": np.sqrt}
             try:
                 y = eval(equation, {"__builtins__": {}}, allowed_names)
                 y = y * amp # Apply global amplitude scaler if desired, or let user handle it
             except Exception as e:
                 print(f"Error evaluating equation: {e}")
                 y = np.zeros(N)
        
        return t , y
    
    def compute_sprectrum(self , t ,y,mode , view):
        """
        Performs FFT and normalizes based on mode (Series vs Transform)
        and view (One-sided vs Two-sided).
        
        mode: 'series' (Periodic) or 'transform' (Energy)
        view: 'two_sided' or 'one_sided'
        """
        N = len(y)
        
        # 1. Perform raw FFt
        Y = np.fft.fft(y)

        # 2. get the frequncy axis (Unsorted : 0 -> pos -> neg) 
        freq_raw = np.fft.fftfreq(N , d= self.dt)

        # 3. shift to center (neg -> o -> pos)
        fft_shifted = np.fft.fftshift(Y)
        freq_shifted = np.fft.fftshift(freq_raw)

        # 4. Nomralize the FFT 
        mag_fft = np.abs(fft_shifted)  

        if mode == "series":
            mag_fft = mag_fft / N  # Normalize for periodic signals
        elif mode == "transform":
            mag_fft = mag_fft * self.dt  # Normalize for energy signals
        

        #5. Phase claculation and thresold cleanup
        phase_fft = np.angle(fft_shifted)
        phase_fft_deg = phase_fft * (180.0 / np.pi)  # Convert to degrees

        # If the magnitude is zero then the phase set to be Zero 
        mag_threshold = 1e-10
        phase_fft[mag_threshold > mag_fft] = 0

        # 6. One-sided or Two-sided spectrum view
        if view == "two_sided":
            return freq_shifted , mag_fft , phase_fft
        elif view == "one_sided":
            mid_pt = N // 2 # Slice : Keep only center position (0Hz) to positive freq end
            freqs_one = freq_shifted[mid_pt:]
            mag_one = mag_fft[mid_pt:]
            phase_one = phase_fft[mid_pt:]

            # Conservation of Energy for One-Sided:
            # Multiply positive frequencies by 2, keep DC (index 0) same.
            # Copy to avoid modifying original array if needed
            mag_one_scaled = np.copy(mag_one)
            
            # If N is even, mid_point is DC. If odd, logic shifts slightly.
            # Assuming N is even (standard for FFT):
            mag_one_scaled[1:] = mag_one_scaled[1:] * 2
            
            return freqs_one, mag_one_scaled, phase_one
            
    def process_signal(self , params):
        """
        Main function to process the signal based on provided parameters.
        
        params: Dictionary containing signal parameters:
            - signal_type: 'sine', 'cosine', 'square', 'triangle', 'pulse'
            - amp: Amplitude of the signal
            - freq: Frequency of the signal (Hz)
            - duration: Duration of the signal (seconds)
            - pulse_width_ratio: Width ratio for pulse signals (0 < ratio <= 1)
            - mode: 'series' or 'transform'
            - view: 'two_sided' or 'one_sided'
        """
        sig_type = params.get('type' , 'sine')
        freq = float(params.get('freq' , 1))
        amp = float(params.get('amp' , 1))
        duration = float(params.get('duration' , 1))    
        mode = params.get('mode' , 'series')
        view = params.get('view' , 'two_sided')

        custom_equation = params.get('custom_equation', '')

        # 1. Generate time-domain signal
        t , y = self.generate_time_domain(sig_type , amp , freq , duration, custom_equation=custom_equation)
        # 2. generate frequency domain
        freq_axis , mag_fft , phase_fft = self.compute_sprectrum(t , y , mode , view)

        # 3. Pack the datat for JSON

        return {
            "time_domain": {
                "time": t.tolist(),
                "amplitude": y.tolist()
            },
            "frequency_domain": {
                "frequency": freq_axis.tolist(),
                "magnitude": mag_fft.tolist(),
                "phase": phase_fft.tolist()
            },
            "meta_data": {
                "mode": mode,
                "view": view,
            }
        }
    

# Testing code for verify Logics

if __name__ == "__main__":
    processor = signalProcessor(sampling_rate=1000)
    test_params = {
        'type': 'sine',
        'amp': 1,
        'freq': 5,
        'duration': 2,
        'mode': 'series',
        'view': 'one_sided'
    }
    result = processor.process_signal(test_params)
    print(result)
    print(f"--- Processing {test_params['type']} signal ---")
    print(f"Mode: {test_params['mode']}, View: {test_params['view']}")

    # Plotting for visual verification\
    t = result["time_domain"]["time"]
    y = result["time_domain"]["amplitude"]
    
    plt.figure(figsize=(12, 8))
    # Time-domain plot
    # plt.figure(figsize=(10, 4))
    plt.subplot(3,1,1)
    plt.plot(t,y, label ="Time-domain signal")
    plt.xlabel("time(s)")
    plt.ylabel("Amplitude")
    plt.title("Time-Domain Signal Verification")
    plt.grid(True)
    # plt.legend()
    # plt.show()
    # frequency-domain plot
    freqs = result['frequency_domain']['frequency']
    amps = result['frequency_domain']['magnitude']

    # plt.figure(figsize=(10, 4))
    plt.subplot(3,1,2)
    plt.stem(freqs, amps)
    plt.xlabel("Frequency (Hz)")
    plt.ylabel("Magnitude")
    plt.title("Frequency-Domain Spectrum Verification")
    plt.grid(True)
    # plt.show()

    phase = result['frequency_domain']['phase']
    # plt.figure(figsize=(10, 4))
    plt.subplot(3,1,3)
    plt.stem(freqs, phase)
    plt.xlabel("Frequency (Hz)")
    plt.ylabel("Phase (radians)")
    plt.title("Frequency-Domain Phase Spectrum Verification")
    plt.grid(True)
    # plt.show()

    plt.tight_layout()
    plt.show()