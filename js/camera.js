/**
 * Camera handling module for AR Shirt Try-On application
 * Manages camera initialization, access, and stream handling
 */

class CameraManager {
    constructor() {
        this.videoElement = null;
        this.stream = null;
        this.facingMode = 'user'; // Start with front camera
        this.constraints = {
            audio: false,
            video: {
                facingMode: this.facingMode,
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        };
    }

    /**
     * Initialize the camera
     * @param {HTMLVideoElement} videoElement - Video element to display camera feed
     * @returns {Promise} - Resolves when camera is initialized
     */
    async initialize(videoElement) {
        try {
            // Store video element
            this.videoElement = videoElement;
            
            // Show loading indicator if available
            const loadingIndicator = document.getElementById('loading-indicator');
            if (loadingIndicator) {
                loadingIndicator.classList.remove('hidden');
            }
            
            // Stop existing stream if any
            if (this.stream) {
                this.stopCamera();
            }
            
            // Check if camera access is supported
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera access is not supported by this browser');
            }
            
            // Request camera access
            this.stream = await navigator.mediaDevices.getUserMedia(this.constraints);
            this.videoElement.srcObject = this.stream;
            
            return new Promise((resolve) => {
                this.videoElement.onloadedmetadata = () => {
                    // Hide loading indicator if available
                    if (loadingIndicator) {
                        loadingIndicator.classList.add('hidden');
                    }
                    this.videoElement.play();
                    resolve();
                };
            });
        } catch (error) {
            // Hide loading indicator if available
            const loadingIndicator = document.getElementById('loading-indicator');
            if (loadingIndicator) {
                loadingIndicator.classList.add('hidden');
            }
            this.handleError(error);
            throw error;
        }
    }

    /**
     * Switch between front and back cameras
     */
    async switchCamera() {
        if (this.stream) {
            // Stop all tracks
            this.stream.getTracks().forEach(track => track.stop());
        }

        // Toggle facing mode
        this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
        
        // Update constraints
        this.constraints.video.facingMode = this.facingMode;
        
        // Reinitialize camera with new constraints
        await this.initialize(this.videoElement);
    }

    /**
     * Capture a screenshot from the camera feed
     * @returns {String} - Data URL of the captured image
     */
    captureScreenshot() {
        if (!this.videoElement) {
            throw new Error('Camera not initialized');
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = this.videoElement.videoWidth;
        canvas.height = this.videoElement.videoHeight;
        
        const context = canvas.getContext('2d');
        context.drawImage(this.videoElement, 0, 0, canvas.width, canvas.height);
        
        return canvas.toDataURL('image/png');
    }

    /**
     * Stop the camera stream
     */
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.videoElement) {
            this.videoElement.pause();
            this.videoElement.srcObject = null;
            this.videoElement.src = '';
            this.videoElement.load();
        }
    }

    /**
     * Handle camera errors
     * @param {Error} error - The error object
     */
    handleError(error) {
        console.error('Camera error:', error);
        
        // Find the container for the current video element
        let container = null;
        if (this.videoElement) {
            container = this.videoElement.closest('[id$="-camera-container"]');
        }
        
        if (!container) {
            console.error('Could not find camera container');
            return;
        }
        
        // Show user-friendly error message
        const errorMessage = document.createElement('div');
        errorMessage.className = 'absolute inset-0 flex items-center justify-center bg-red-500 bg-opacity-75 text-white p-4 text-center';
        errorMessage.innerHTML = `
            <div>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p class="text-lg font-bold">Camera Access Error</p>
                <p>${error.message || 'Could not access camera. Please check permissions.'}</p>
            </div>
        `;
        
        container.appendChild(errorMessage);
    }
}

// Export the CameraManager class
window.CameraManager = CameraManager;