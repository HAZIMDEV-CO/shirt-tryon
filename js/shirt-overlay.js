/**
 * Shirt Overlay module for AR Shirt Try-On application
 * Handles shirt visualization and positioning on the camera feed
 */

class ShirtOverlay {
    constructor() {
        this.overlayContainer = document.getElementById('shirt-overlay');
        this.shirtElement = null;
        this.currentShirt = null;
        this.positionX = 0;
        this.positionY = 0;
        this.scale = 100;
        this.rotation = 0;
        this.bodyTracking = false;
        
        // Sample shirt images (in a real app, these would be loaded dynamically)
        this.availableShirts = [
            'assets/images/shirt-white.png',
            'assets/images/shirt-blue.png',
            'assets/images/shirt-black.png'
        ];
        
        // Body tracking points
        this.shoulderLeft = null;
        this.shoulderRight = null;
        this.hipLeft = null;
        this.hipRight = null;
    }

    /**
     * Initialize the shirt overlay with default shirt
     */
    initialize() {
        // Create a default shirt if none exists
        if (!this.currentShirt) {
            this.loadShirt(this.availableShirts[0]);
        }
    }

    /**
     * Load a shirt image and display it
     * @param {String} shirtUrl - URL of the shirt image
     */
    loadShirt(shirtUrl) {
        // Remove existing shirt if any
        if (this.shirtElement) {
            this.overlayContainer.removeChild(this.shirtElement);
        }

        // Create new shirt element
        this.shirtElement = document.createElement('img');
        this.shirtElement.src = shirtUrl;
        this.shirtElement.className = 'absolute';
        this.shirtElement.style.opacity = '0.9'; // Slightly transparent for better blending
        this.currentShirt = shirtUrl;
        
        // Apply current position and scale
        this.updateShirtPosition();
        
        // Add to overlay container
        this.overlayContainer.appendChild(this.shirtElement);
    }

    /**
     * Update shirt position based on body tracking or manual controls
     */
    updateShirtPosition() {
        if (!this.shirtElement) return;
        
        if (this.bodyTracking && this.shoulderLeft && this.shoulderRight) {
            // Use body tracking points to position the shirt
            this.updateShirtWithBodyTracking();
        } else {
            // Use manual position controls
            const left = 50 + this.positionX;
            const top = 50 + this.positionY;
            
            // Apply transformations
            this.shirtElement.style.left = `${left}%`;
            this.shirtElement.style.top = `${top}%`;
            this.shirtElement.style.transform = `translate(-50%, -50%) scale(${this.scale / 100}) rotate(${this.rotation}deg)`;
        }
    }
    
    /**
     * Update shirt position based on body tracking points
     */
    updateShirtWithBodyTracking() {
        if (!this.shoulderLeft || !this.shoulderRight) return;
        
        // Calculate center point between shoulders
        const centerX = (this.shoulderLeft.x + this.shoulderRight.x) / 2;
        const centerY = (this.shoulderLeft.y + this.shoulderRight.y) / 2;
        
        // Calculate shirt width based on shoulder distance
        const shoulderDistance = Math.sqrt(
            Math.pow(this.shoulderRight.x - this.shoulderLeft.x, 2) + 
            Math.pow(this.shoulderRight.y - this.shoulderLeft.y, 2)
        );
        
        // Calculate shirt height if we have hip points
        let shirtHeight = shoulderDistance * 1.5; // Default height ratio
        if (this.hipLeft && this.hipRight) {
            const hipCenterY = (this.hipLeft.y + this.hipRight.y) / 2;
            shirtHeight = hipCenterY - centerY;
        }
        
        // Calculate rotation based on shoulder angle
        const angle = Math.atan2(
            this.shoulderRight.y - this.shoulderLeft.y,
            this.shoulderRight.x - this.shoulderLeft.x
        ) * (180 / Math.PI);
        
        // Apply position and scale
        this.shirtElement.style.left = `${centerX}px`;
        this.shirtElement.style.top = `${centerY}px`;
        
        // Calculate scale based on shoulder width
        const containerWidth = this.overlayContainer.offsetWidth;
        const scaleRatio = (shoulderDistance * 2.2) / containerWidth * 100;
        
        // Apply transformations
        this.shirtElement.style.transform = `
            translate(-50%, -50%) 
            scale(${scaleRatio / 100}) 
            rotate(${angle}deg)
        `;
    }

    /**
     * Enable body tracking mode
     */
    enableBodyTracking() {
        this.bodyTracking = true;
    }
    
    /**
     * Disable body tracking mode
     */
    disableBodyTracking() {
        this.bodyTracking = false;
        this.updateShirtPosition(); // Revert to manual positioning
    }
    
    /**
     * Update body tracking points
     * @param {Object} keypoints - Body keypoints from PoseNet
     */
    updateBodyTrackingPoints(keypoints) {
        // Extract relevant keypoints
        keypoints.forEach(point => {
            if (point.score > 0.5) { // Only use high confidence points
                switch (point.part) {
                    case 'leftShoulder':
                        this.shoulderLeft = point.position;
                        break;
                    case 'rightShoulder':
                        this.shoulderRight = point.position;
                        break;
                    case 'leftHip':
                        this.hipLeft = point.position;
                        break;
                    case 'rightHip':
                        this.hipRight = point.position;
                        break;
                }
            }
        });
        
        // Update shirt position based on new body points
        if (this.bodyTracking) {
            this.updateShirtPosition();
        }
    }

    /**
     * Set horizontal position (for manual mode)
     * @param {Number} value - Position value (-50 to 50)
     */
    setPositionX(value) {
        this.positionX = Number(value);
        if (!this.bodyTracking) {
            this.updateShirtPosition();
        }
    }

    /**
     * Set vertical position (for manual mode)
     * @param {Number} value - Position value (-50 to 50)
     */
    setPositionY(value) {
        this.positionY = Number(value);
        if (!this.bodyTracking) {
            this.updateShirtPosition();
        }
    }

    /**
     * Set scale (for manual mode)
     * @param {Number} value - Scale percentage (50 to 150)
     */
    setScale(value) {
        this.scale = Number(value);
        if (!this.bodyTracking) {
            this.updateShirtPosition();
        }
    }

    /**
     * Set rotation (for manual mode)
     * @param {Number} value - Rotation in degrees (-180 to 180)
     */
    setRotation(value) {
        this.rotation = Number(value);
        if (!this.bodyTracking) {
            this.updateShirtPosition();
        }
    }

    /**
     * Get current shirt configuration
     * @returns {Object} - Current shirt configuration
     */
    getCurrentConfig() {
        return {
            shirt: this.currentShirt,
            positionX: this.positionX,
            positionY: this.positionY,
            scale: this.scale,
            rotation: this.rotation,
            bodyTracking: this.bodyTracking
        };
    }
}

// Export the ShirtOverlay class
window.ShirtOverlay = ShirtOverlay;