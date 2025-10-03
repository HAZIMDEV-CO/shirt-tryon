/**
 * UI Controls module for AR Shirt Try-On application
 * Handles user interface interactions and control events
 */

class UIControls {
    constructor(cameraManager, shirtOverlay) {
        this.cameraManager = cameraManager;
        this.shirtOverlay = shirtOverlay;
        
        // Control elements
        this.captureBtn = document.getElementById('capture-btn');
        this.flipCameraBtn = document.getElementById('flip-camera');
        this.positionXSlider = document.getElementById('position-x');
        this.positionYSlider = document.getElementById('position-y');
        this.scaleSlider = document.getElementById('shirt-scale');
        this.rotationSlider = document.getElementById('shirt-rotation');
        this.toggleSizeChartBtn = document.getElementById('toggle-size-chart');
        this.sizeChartContent = document.getElementById('size-chart-content');
        this.helpBtn = document.getElementById('helpBtn');
        this.helpModal = document.getElementById('help-modal');
        this.closeHelpBtn = document.getElementById('close-help');
        
        this.setupEventListeners();
    }

    /**
     * Set up event listeners for UI controls
     */
    setupEventListeners() {
        // Camera controls
        this.captureBtn.addEventListener('click', () => this.handleCapture());
        this.flipCameraBtn.addEventListener('click', () => this.handleFlipCamera());
        
        // Shirt position controls
        this.positionXSlider.addEventListener('input', (e) => this.shirtOverlay.setPositionX(e.target.value));
        this.positionYSlider.addEventListener('input', (e) => this.shirtOverlay.setPositionY(e.target.value));
        this.scaleSlider.addEventListener('input', (e) => this.shirtOverlay.setScale(e.target.value));
        this.rotationSlider.addEventListener('input', (e) => this.shirtOverlay.setRotation(e.target.value));
        
        // Size chart toggle
        this.toggleSizeChartBtn.addEventListener('click', () => this.toggleSizeChart());
        
        // Help modal
        this.helpBtn.addEventListener('click', () => this.showHelpModal());
        this.closeHelpBtn.addEventListener('click', () => this.hideHelpModal());
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.helpModal) {
                this.hideHelpModal();
            }
        });
    }

    /**
     * Handle capture button click
     */
    handleCapture() {
        try {
            // Capture screenshot
            const screenshot = this.cameraManager.captureScreenshot();
            
            // Create a link to download the image
            const link = document.createElement('a');
            link.href = screenshot;
            link.download = 'shirt-tryon-' + new Date().getTime() + '.png';
            link.click();
            
            // Show success feedback
            this.showFeedback('Screenshot captured!', 'success');
        } catch (error) {
            console.error('Error capturing screenshot:', error);
            this.showFeedback('Failed to capture screenshot', 'error');
        }
    }

    /**
     * Handle flip camera button click
     */
    async handleFlipCamera() {
        try {
            await this.cameraManager.switchCamera();
        } catch (error) {
            console.error('Error switching camera:', error);
            this.showFeedback('Failed to switch camera', 'error');
        }
    }

    /**
     * Toggle size chart visibility
     */
    toggleSizeChart() {
        const isVisible = !this.sizeChartContent.classList.contains('hidden');
        
        if (isVisible) {
            this.sizeChartContent.classList.add('hidden');
            this.toggleSizeChartBtn.textContent = 'Show Chart';
        } else {
            this.sizeChartContent.classList.remove('hidden');
            this.toggleSizeChartBtn.textContent = 'Hide Chart';
        }
    }

    /**
     * Show help modal
     */
    showHelpModal() {
        this.helpModal.classList.remove('hidden');
    }

    /**
     * Hide help modal
     */
    hideHelpModal() {
        this.helpModal.classList.add('hidden');
    }

    /**
     * Show feedback message
     * @param {String} message - Message to display
     * @param {String} type - Type of feedback (success, error)
     */
    showFeedback(message, type = 'success') {
        // Remove existing feedback
        const existingFeedback = document.querySelector('.feedback-message');
        if (existingFeedback) {
            existingFeedback.remove();
        }
        
        // Create feedback element
        const feedback = document.createElement('div');
        feedback.className = `feedback-message ${type}`;
        feedback.textContent = message;
        document.body.appendChild(feedback);
        
        // Show feedback
        setTimeout(() => {
            feedback.classList.add('show');
        }, 10);
        
        // Hide feedback after delay
        setTimeout(() => {
            feedback.classList.remove('show');
            setTimeout(() => {
                feedback.remove();
            }, 300);
        }, 3000);
    }
}

// Export the UIControls class
window.UIControls = UIControls;