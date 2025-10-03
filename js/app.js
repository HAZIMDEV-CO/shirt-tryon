/**
 * Main application file for AR Shirt Try-On
 * Initializes and coordinates all components
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Application state
    const appState = {
        currentStep: 'capture',
        capturedShirtImage: null,
        selectedSampleShirt: null,
        isCaptureCameraOn: false,
        isTryOnCameraOn: false
    };
    
    // DOM Elements
    const elements = {
        // Step indicators
        stepItems: document.querySelectorAll('.step-item'),
        // Sections
        captureSection: document.getElementById('capture-section'),
        confirmSection: document.getElementById('confirm-section'),
        tryOnSection: document.getElementById('try-on-section'),
        // Capture step
        captureCameraFeed: document.getElementById('capture-camera-feed'),
        captureShirtBtn: document.getElementById('capture-shirt-btn'),
        sampleShirtItems: document.querySelectorAll('.sample-shirt-item'),
        captureCameraToggleBtn: document.getElementById('capture-camera-toggle'),
        // Confirm step
        capturedShirtPreview: document.getElementById('captured-shirt-preview'),
        shirtNameInput: document.getElementById('shirt-name'),
        backToCaptureBtn: document.getElementById('back-to-capture'),
        confirmShirtBtn: document.getElementById('confirm-shirt'),
        // Try-on step
        tryOnCameraFeed: document.getElementById('try-on-camera-feed'),
        poseCanvas: document.getElementById('pose-canvas'),
        takeScreenshotBtn: document.getElementById('take-screenshot-btn'),
        flipCameraBtn: document.getElementById('flip-camera'),
        chooseDifferentShirtBtn: document.getElementById('choose-different-shirt'),
        tryOnLoading: document.getElementById('try-on-loading'),
        tryOnCameraToggleBtn: document.getElementById('toggle-tryon-camera'),
        // Size chart
        toggleSizeChartBtn: document.getElementById('toggle-size-chart'),
        sizeChartContent: document.getElementById('size-chart-content'),
        // Help modal
        helpBtn: document.getElementById('helpBtn'),
        helpModal: document.getElementById('help-modal'),
        closeHelpBtn: document.getElementById('close-help')
    };
    
    // Create instances of main components
    const cameraManager = new CameraManager();
    const shirtOverlay = new ShirtOverlay();
    
    // Initialize capture camera
    try {
        await cameraManager.initialize(elements.captureCameraFeed);
        appState.isCaptureCameraOn = true;
        if (elements.captureCameraToggleBtn) {
            elements.captureCameraToggleBtn.textContent = 'Turn Off Camera';
        }
        console.log('Capture camera initialized successfully');
    } catch (error) {
        console.error('Failed to initialize capture camera:', error);
        showFeedback('Camera access is required for this application', 'error');
    }
    
    // Capture camera toggle
    if (elements.captureCameraToggleBtn) {
        elements.captureCameraToggleBtn.addEventListener('click', async () => {
            try {
                if (appState.isCaptureCameraOn) {
                    cameraManager.stopCamera();
                    appState.isCaptureCameraOn = false;
                    elements.captureCameraToggleBtn.textContent = 'Turn On Camera';
                    showFeedback('Capture camera turned off', 'success');
                } else {
                    await cameraManager.initialize(elements.captureCameraFeed);
                    appState.isCaptureCameraOn = true;
                    elements.captureCameraToggleBtn.textContent = 'Turn Off Camera';
                    showFeedback('Capture camera turned on', 'success');
                }
            } catch (err) {
                console.error('Toggle capture camera error:', err);
                showFeedback('Failed to toggle camera', 'error');
            }
        });
    }
    
    // Event Listeners
    
    // Capture step
    elements.captureShirtBtn.addEventListener('click', () => {
        captureShirt();
    });
    
    // Sample shirt selection
    elements.sampleShirtItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove selection from all items
            elements.sampleShirtItems.forEach(i => i.classList.remove('selected'));
            
            // Add selection to clicked item
            item.classList.add('selected');
            
            // Store selected shirt
            appState.selectedSampleShirt = item.dataset.shirt;
            
            // Go to confirm step with sample shirt
            goToConfirmStep(appState.selectedSampleShirt);
        });
    });
    
    // Confirm step
    elements.backToCaptureBtn.addEventListener('click', () => {
        goToStep('capture');
    });
    
    elements.confirmShirtBtn.addEventListener('click', () => {
        goToTryOnStep();
    });
    
    // Try-on step
    elements.takeScreenshotBtn.addEventListener('click', () => {
        takeScreenshot();
    });
    
    elements.flipCameraBtn.addEventListener('click', async () => {
        try {
            await cameraManager.switchCamera();
        } catch (error) {
            console.error('Error switching camera:', error);
            showFeedback('Failed to switch camera', 'error');
        }
    });
    
    elements.chooseDifferentShirtBtn.addEventListener('click', () => {
        goToStep('capture');
    });
    
    // Size chart toggle
    elements.toggleSizeChartBtn.addEventListener('click', () => {
        toggleSizeChart();
    });
    
    // Help modal
    elements.helpBtn.addEventListener('click', () => {
        elements.helpModal.classList.remove('hidden');
    });
    
    elements.closeHelpBtn.addEventListener('click', () => {
        elements.helpModal.classList.add('hidden');
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === elements.helpModal) {
            elements.helpModal.classList.add('hidden');
        }
    });
    
    // Functions
    
    /**
     * Navigate to a specific step
     * @param {String} step - Step name ('capture', 'confirm', 'try-on')
     */
    function goToStep(step) {
        // Update current step
        appState.currentStep = step;
        
        // Hide all sections
        elements.captureSection.classList.add('hidden');
        elements.confirmSection.classList.add('hidden');
        elements.tryOnSection.classList.add('hidden');
        
        // Show selected section
        switch (step) {
            case 'capture':
                elements.captureSection.classList.remove('hidden');
                break;
            case 'confirm':
                elements.confirmSection.classList.remove('hidden');
                break;
            case 'try-on':
                elements.tryOnSection.classList.remove('hidden');
                break;
        }
        
        // Update step indicators
        updateStepIndicators(step);
    }
    
    /**
     * Update step indicators based on current step
     * @param {String} currentStep - Current step name
     */
    function updateStepIndicators(currentStep) {
        const steps = ['capture', 'confirm', 'try-on'];
        const currentIndex = steps.indexOf(currentStep);
        
        elements.stepItems.forEach((item, index) => {
            // Remove all classes first
            item.classList.remove('active', 'completed');
            
            if (index === currentIndex) {
                // Current step
                item.classList.add('active');
            } else if (index < currentIndex) {
                // Completed steps
                item.classList.add('completed');
            }
        });
    }
    
    /**
     * Capture shirt from camera
     */
    function captureShirt() {
        try {
            // Capture screenshot
            appState.capturedShirtImage = cameraManager.captureScreenshot();
            
            // Go to confirm step
            goToConfirmStep(appState.capturedShirtImage);
            
            // Show success feedback
            showFeedback('Shirt captured successfully!', 'success');
        } catch (error) {
            console.error('Error capturing shirt:', error);
            showFeedback('Failed to capture shirt', 'error');
        }
    }
    
    /**
     * Go to confirm step with captured/selected shirt
     * @param {String} imageUrl - URL of the shirt image
     */
    function goToConfirmStep(imageUrl) {
        // Set preview image
        elements.capturedShirtPreview.src = imageUrl;
        
        // Go to confirm step
        goToStep('confirm');
    }
    
    /**
     * Go to try-on step
     */
    async function goToTryOnStep() {
        // Go to try-on step
        goToStep('try-on');
        
        // Show loading indicator
        elements.tryOnLoading.classList.remove('hidden');
        
        try {
            // Initialize try-on camera
            await cameraManager.initialize(elements.tryOnCameraFeed);
            appState.isTryOnCameraOn = true;
            if (elements.tryOnCameraToggleBtn) {
                elements.tryOnCameraToggleBtn.textContent = 'Turn Off Camera';
            }
            
            // Initialize shirt overlay
            shirtOverlay.initialize();
            
            // Load the selected/captured shirt
            const shirtImage = appState.capturedShirtImage || appState.selectedSampleShirt;
            shirtOverlay.loadShirt(shirtImage);
            
            // Enable body tracking
            shirtOverlay.enableBodyTracking();
            
            // Initialize body tracking
            await initializeBodyTracking();
            
            // Hide loading indicator
            elements.tryOnLoading.classList.add('hidden');
        } catch (error) {
            console.error('Failed to initialize try-on:', error);
            elements.tryOnLoading.classList.add('hidden');
            showFeedback('Failed to initialize try-on mode', 'error');
        }
    }
    
    /**
     * Initialize body tracking with PoseNet
     */
    async function initializeBodyTracking() {
        try {
            // Load PoseNet model
            const net = await posenet.load({
                architecture: 'MobileNetV1',
                outputStride: 16,
                inputResolution: { width: 640, height: 480 },
                multiplier: 0.75
            });
            
            console.log('PoseNet model loaded');
            
            // Start pose detection
            detectPose(net);
        } catch (error) {
            console.error('Error loading PoseNet:', error);
            throw new Error('Failed to load body tracking');
        }
    }
    
    /**
     * Continuously detect pose
     * @param {Object} net - PoseNet model
     */
    async function detectPose(net) {
        const videoElement = elements.tryOnCameraFeed;
        const canvas = elements.poseCanvas;
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to match video
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        
        async function poseDetectionFrame() {
            if (appState.currentStep !== 'try-on' || !appState.isTryOnCameraOn) return;
            
            // Detect poses
            const pose = await net.estimateSinglePose(videoElement, {
                flipHorizontal: false
            });
            
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Update shirt position based on pose
            if (pose.score > 0.2) {
                shirtOverlay.updateBodyTrackingPoints(pose.keypoints);
            }
            
            // Request next frame
            requestAnimationFrame(poseDetectionFrame);
        }
        
        // Start detection loop
        poseDetectionFrame();
    }
    
    /**
     * Take screenshot of try-on view
     */
    function takeScreenshot() {
        try {
            // Create canvas for screenshot
            const canvas = document.createElement('canvas');
            const video = elements.tryOnCameraFeed;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            // Draw video frame
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Draw shirt overlay
            if (shirtOverlay.shirtElement) {
                // Get shirt position and dimensions
                const shirtRect = shirtOverlay.shirtElement.getBoundingClientRect();
                const videoRect = video.getBoundingClientRect();
                
                // Calculate position relative to video
                const x = (shirtRect.left - videoRect.left) * (canvas.width / videoRect.width);
                const y = (shirtRect.top - videoRect.top) * (canvas.height / videoRect.height);
                const width = shirtRect.width * (canvas.width / videoRect.width);
                const height = shirtRect.height * (canvas.height / videoRect.height);
                
                // Draw shirt on canvas
                ctx.drawImage(shirtOverlay.shirtElement, x, y, width, height);
            }
            
            // Create download link
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = 'shirt-tryon-' + new Date().getTime() + '.png';
            link.click();
            
            // Show success feedback
            showFeedback('Screenshot saved!', 'success');
        } catch (error) {
            console.error('Error taking screenshot:', error);
            showFeedback('Failed to take screenshot', 'error');
        }
    }
    
    /**
     * Toggle size chart visibility
     */
    function toggleSizeChart() {
        const isVisible = !elements.sizeChartContent.classList.contains('hidden');
        
        if (isVisible) {
            elements.sizeChartContent.classList.add('hidden');
            elements.toggleSizeChartBtn.textContent = 'Show Chart';
        } else {
            elements.sizeChartContent.classList.remove('hidden');
            elements.toggleSizeChartBtn.textContent = 'Hide Chart';
        }
    }
    
    /**
     * Show feedback message
     * @param {String} message - Message to display
     * @param {String} type - Type of feedback (success, error)
     */
    function showFeedback(message, type = 'success') {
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
    
    // Handle page unload
    window.addEventListener('beforeunload', () => {
        cameraManager.stopCamera();
    });
});