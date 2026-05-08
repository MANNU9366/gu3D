import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import './style.css';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Sky blue

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 10, 20);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('container').appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Ground
const groundGeometry = new THREE.PlaneGeometry(100, 100);
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22, roughness: 0.8, metalness: 0.0 });
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(10, 10, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
scene.add(directionalLight);

// Helper function to create text labels
function createTextLabel(text, position) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 128;

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
    const geometry = new THREE.PlaneGeometry(5, 2.5);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    return mesh;
}

const labelMeshes = [];

// Building helper
const buildingDefinitions = [
    {
        name: 'A',
        position: [-10, 4.25, 8],
        width: 18,
        height: 8,
        depth: 10,
        floors: 4,
        cols: 5,
        info: 'A building: Main academic and administrative hall',
        windowColor: 0x7dbdff
    },
    {
        name: 'B',
        position: [25, 4.25, 8],
        width: 8,
        height: 8,
        depth: 10,
        floors: 4,
        cols: 2,
        info: 'B building: Faculty block with glass corner',
        windowColor: 0x7dc8ff
    },
    {
        name: 'C',
        position: [-12, 3.75, -10],
        width: 8,
        height: 7.5,
        depth: 10,
        floors: 4,
        cols: 2,
        info: 'C building: Classroom wing and labs',
        windowColor: 0x7cc7ff
    },
    {
        name: 'D',
        position: [0, 3, -18],
        width: 10,
        height: 6,
        depth: 8,
        floors: 3,
        cols: 4,
        info: 'D building: Library and study halls',
        windowColor: 0x70b2ff
    },
    {
        name: 'E',
        position: [18, 1.8, -14],
        width: 8,
        height: 3.5,
        depth: 6,
        floors: 2,
        cols: 3,
        info: 'E building: Cafeteria and student lounge',
        windowColor: 0x86d0ff
    }
];

const buildingMeshes = [];

function createBuilding(def) {
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.82, metalness: 0.05 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(def.width, def.height, def.depth), wallMaterial);
    body.position.set(...def.position);
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData = def;
    scene.add(body);
    buildingMeshes.push(body);

    // Add text label above each building
    const textLabel = createTextLabel(def.name, [def.position[0], def.position[1] + def.height / 2 + 1.8, def.position[2]]);
    scene.add(textLabel);
    labelMeshes.push(textLabel);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(def.width + 0.6, 0.32, def.depth + 0.6),
        new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.8, metalness: 0.02 })
    );
    roof.position.set(def.position[0], def.position[1] + def.height / 2 + 0.16, def.position[2]);
    roof.castShadow = true;
    scene.add(roof);

    const glassMaterial = new THREE.MeshStandardMaterial({
        color: def.windowColor,
        roughness: 0.2,
        metalness: 0.3,
        transparent: true,
        opacity: 0.75
    });

    const floorHeight = def.height / def.floors;
    const windowWidth = (def.width - 1) / def.cols - 0.5;
    const windowHeight = floorHeight - 0.75;

    for (let r = 0; r < def.floors; r += 1) {
        for (let c = 0; c < def.cols; c += 1) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(windowWidth, windowHeight, 0.1), glassMaterial);
            const x = def.position[0] - def.width / 2 + 0.9 + c * ((def.width - 1) / def.cols);
            const y = def.position[1] - def.height / 2 + floorHeight / 2 + r * floorHeight;
            const z = def.position[2] - def.depth / 2 - 0.06;
            win.position.set(x, y, z);
            scene.add(win);
        }
    }

    const sideCols = Math.max(def.cols - 1, 2);
    const sideWindowWidth = (def.depth - 1) / sideCols - 0.4;
    for (let r = 0; r < def.floors; r += 1) {
        for (let c = 0; c < sideCols; c += 1) {
            const sideWin = new THREE.Mesh(new THREE.BoxGeometry(sideWindowWidth, windowHeight, 0.1), glassMaterial);
            const x = def.position[0] + def.width / 2 + 0.056;
            const y = def.position[1] - def.height / 2 + floorHeight / 2 + r * floorHeight;
            const z = def.position[2] - def.depth / 2 + 0.9 + c * ((def.depth - 1) / sideCols);
            sideWin.position.set(x, y, z);
            sideWin.rotation.y = Math.PI / 2;
            scene.add(sideWin);
        }
    }

    const entrance = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.7, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x77b2ff, roughness: 0.18, transparent: true, opacity: 0.8 })
    );
    entrance.position.set(def.position[0], def.position[1] - def.height / 2 + 0.9, def.position[2] - def.depth / 2 - 0.07);
    scene.add(entrance);

    if (def.name === 'Block D') {
        const stairTower = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, def.height + 0.5, 3.5),
            new THREE.MeshStandardMaterial({ color: 0xe3e3e3, roughness: 0.84, metalness: 0.04 })
        );
        stairTower.position.set(def.position[0] + def.width / 2 - 1.1, def.position[1], def.position[2] + def.depth / 2 + 1.75);
        stairTower.castShadow = true;
        scene.add(stairTower);

        const towerGlass = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, def.height + 0.2, 0.14),
            glassMaterial
        );
        towerGlass.position.set(def.position[0] + def.width / 2 + 1.15, def.position[1], def.position[2] + def.depth / 2 + 1.75);
        scene.add(towerGlass);
    }
}

buildingDefinitions.forEach(createBuilding);

// Main paved courtyard
const courtyard = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 40),
    new THREE.MeshStandardMaterial({ color: 0xc3c3c3, roughness: 1, metalness: 0 })
);
courtyard.rotation.x = -Math.PI / 2;
courtyard.position.set(0, 0.02, 0);
courtyard.receiveShadow = true;
scene.add(courtyard);

// Entrance gate (moved to front of campus)
const gateFrameMaterial = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.7, metalness: 0.1 });
const leftGate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4, 1), gateFrameMaterial);
leftGate.position.set(-2.5, 2, 25);
leftGate.castShadow = true;
scene.add(leftGate);
const rightGate = leftGate.clone();
rightGate.position.set(2.5, 2, 25);
scene.add(rightGate);
const topGate = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.4, 1), gateFrameMaterial);
topGate.position.set(0, 4.1, 25);
topGate.castShadow = true;
scene.add(topGate);

// Roads and walkways - Main hub and connecting roads
const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x484848, roughness: 0.95, metalness: 0.0 });
const footpathMaterial = new THREE.MeshStandardMaterial({ color: 0xd4af9d, roughness: 0.9, metalness: 0.0 }); // Light tan
const linesMaterial = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.9, metalness: 0 });

const roadSegments = [
    { x: 0, z: 0, width: 6, length: 40 }, // Main central road (front to back)
    { x: 0, z: 8, width: 50, length: 4 }, // Horizontal road connecting left/right
    { x: -25, z: 8, width: 3, length: 8 }, // Road to Block C
    { x: 25, z: 8, width: 3, length: 8 }, // Road to Block E
    { x: 0, z: 16, width: 4, length: 6 }, // Road to Cafeteria
    { x: 0, z: -18, width: 4, length: 6 } // Road to Library
];

roadSegments.forEach(segment => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(segment.width, segment.length), roadMaterial);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(segment.x, 0.03, segment.z);
    mesh.receiveShadow = true;
    scene.add(mesh);
});

// Footpaths (sidewalks) around buildings
const footpathSegments = [
    { x: 0, z: 8, width: 1.5, length: 5 }, // Around A BLOCK center
    { x: -25, z: 8, width: 1.5, length: 14 }, // Around C BLOCK
    { x: 25, z: 8, width: 1.5, length: 14 }, // Around B BLOCK
    { x: 0, z: -18, width: 1.5, length: 12 }, // Around Library
    { x: 0, z: 16, width: 1.5, length: 8 }, // Around Cafeteria
    { x: -10, z: 8, width: 1.2, length: 16 }, // Diagonal footpath left
    { x: 10, z: 8, width: 1.2, length: 16 }, // Diagonal footpath right
];

footpathSegments.forEach(segment => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(segment.width, segment.length), footpathMaterial);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(segment.x, 0.035, segment.z);
    mesh.receiveShadow = true;
    scene.add(mesh);
});

// Road markings (white lines)
const line1 = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 40), linesMaterial);
line1.rotation.x = -Math.PI / 2;
line1.position.set(0, 0.04, 0);
scene.add(line1);

const line2 = new THREE.Mesh(new THREE.PlaneGeometry(50, 0.2), linesMaterial);
line2.rotation.x = -Math.PI / 2;
line2.position.set(0, 0.04, 8);
scene.add(line2);

const line3 = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 12), linesMaterial);
line3.rotation.x = -Math.PI / 2;
line3.position.set(-12.5, 0.04, 4);
scene.add(line3);

const line4 = line3.clone();
line4.position.set(12.5, 0.04, 4);
scene.add(line4);

// Add campus perimeter borders
const borderMaterial = new THREE.MeshStandardMaterial({ color: 0xededed, roughness: 0.9, metalness: 0.0 });
const borderLeft = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 50), borderMaterial);
borderLeft.rotation.x = -Math.PI / 2;
borderLeft.position.set(-32, 0.01, 0);
scene.add(borderLeft);
const borderRight = borderLeft.clone();
borderRight.position.set(32, 0.01, 0);
scene.add(borderRight);
const borderFront = new THREE.Mesh(new THREE.PlaneGeometry(64, 2.5), borderMaterial);
borderFront.rotation.x = -Math.PI / 2;
borderFront.position.set(0, 0.01, 25);
scene.add(borderFront);
const borderBack = borderFront.clone();
borderBack.position.set(0, 0.01, -25);
scene.add(borderBack);

// Raycaster for clicking
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let selectedBuilding = null;
let routeLine = null;

function onMouseClick(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(buildingMeshes);

    if (intersects.length > 0) {
        const building = intersects[0].object.userData;
        document.getElementById('building-name').textContent = building.name;
        document.getElementById('building-info').textContent = building.info;
        document.getElementById('info-panel').style.display = 'block';

        if (!selectedBuilding) {
            selectedBuilding = building;
            // Highlight
            intersects[0].object.material.emissive.setHex(0x444444);
        } else if (selectedBuilding !== building) {
            // Draw route
            if (routeLine) scene.remove(routeLine);
            const points = [];
            points.push(new THREE.Vector3(...selectedBuilding.position));
            points.push(new THREE.Vector3(...building.position));
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({ color: 0xff0000 });
            routeLine = new THREE.Line(geometry, material);
            scene.add(routeLine);

            // Reset highlight
            buildingMeshes.forEach(mesh => mesh.material.emissive.setHex(0x000000));
            selectedBuilding = null;
        }
    } else {
        document.getElementById('info-panel').style.display = 'none';
        // Reset
        buildingMeshes.forEach(mesh => mesh.material.emissive.setHex(0x000000));
        selectedBuilding = null;
        if (routeLine) scene.remove(routeLine);
    }
}

window.addEventListener('click', onMouseClick);

// Search functionality
document.getElementById('search-btn').addEventListener('click', () => {
    const query = document.getElementById('search').value.toLowerCase();
    const building = buildingDefinitions.find(b => b.name.toLowerCase().includes(query));
    if (building) {
        camera.position.set(building.position[0], building.position[1] + 10, building.position[2] + 10);
        controls.target.set(...building.position);
        controls.update();
    }
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    labelMeshes.forEach(label => label.lookAt(camera.position));
    renderer.render(scene, camera);
}

animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});