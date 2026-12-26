import * as THREE from 'https://esm.sh/three@0.154.0';
import { OrbitControls } from 'https://esm.sh/three@0.154.0/examples/jsm/controls/OrbitControls.js';

import CameraManager from './cameraManager.js';

export default class ViewBase {
    constructor(canvas) {
        this.canvas = canvas;
        this.clock = new THREE.Clock();
        
        this.setRenderer();
        this.setScene();
        this.setLight();
        this.setCamera();
        // this.setControls();
        this.addListeners();
    }

    // Setup Methods

    setRenderer() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            canvas: this.canvas,
            alpha: true
        });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(width, height);
        this.renderer.setClearColor(0xffffff, 0);
    }

    checkIsLight() {
        const bg = getComputedStyle(document.documentElement)
            .getPropertyValue('--bg-color')
            .trim();
        return bg === '#ffffff' || bg === 'rgb(255, 255, 255)';
    }

    setScene() {
        this.scene = new THREE.Scene();
        const bgColor = this.checkIsLight() ? 0xffffff : 0x080808;
        this.scene.background = new THREE.Color(bgColor);
    }

    refreshTheme() {
        if (!this.scene) return;

        const bgColor = this.checkIsLight() ? 0xffffff : 0x080808;
        this.scene.background = new THREE.Color(bgColor);
    }

    setLight() {
        const directional = new THREE.DirectionalLight(0xffffff, 1);
        directional.position.set(50, 50, 50);
        this.scene.add(directional);

        const ambient = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambient);
    }

    setCamera() {
        this.camera = CameraManager.getCamera();
    }

    setControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableZoom = true;
        this.controls.enabled = false;
    }

    addListeners() {
        window.addEventListener('resize', this.handleResize.bind(this));
    }

    handleResize() {
        if (!this.renderer || !this.camera || !this.camera.isPerspectiveCamera) return;

        const width = window.innerWidth;
        const height = window.innerHeight;

        this.renderer.setSize(width, height);
        CameraManager.resize(width, height);
    }

    // Animation
    animate() {
        if (this.scene && this.camera && this.renderer) {
            requestAnimationFrame(() => this.animate());

            // if (document.getElementById('pageContent').style.display == 'none') {
            //     this.controls.enabled = true;
            // } else {
            //     this.controls.enabled = false;
            // }

            // if (this.controls.enabled) {
            //     this.controls.update();
            // }

            this.renderer.render(this.scene, this.camera);
        }
    }

    async cleanup() {
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.domElement = null;
            this.renderer = null;
        }
        
        this.scene = null;

        window.removeEventListener('resize', this.handleResize.bind(this));
    }
}