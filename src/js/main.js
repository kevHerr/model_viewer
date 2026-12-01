import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from 'three-mesh-bvh';

const viewport = document.querySelector('#viewer');
const fileInput = document.querySelector('#model-file');
const referenceImageInput = document.querySelector('#reference-image-input');
const referenceImageButton = document.querySelector('#reference-image-button');
const clearReferenceImageButton = document.querySelector('#clear-reference-image-button');
const referenceImagePreview = document.querySelector('#reference-image-preview');
const referenceImageCanvas = document.querySelector('#reference-image-canvas');
const referenceImageOpenButton = document.querySelector('#reference-image-open-button');
const referenceImageDialog = document.querySelector('#reference-image-dialog');
const referenceImageDialogCloseButton = document.querySelector('#reference-image-dialog-close');
const referenceImageLargeCanvas = document.querySelector('#reference-image-large-canvas');
const referenceImageLargeContext = referenceImageLargeCanvas.getContext('2d', { willReadFrequently: true });
const referenceImageStatus = document.querySelector('#reference-image-status');
const referenceImageContext = referenceImageCanvas.getContext('2d', { willReadFrequently: true });
const dropZone = document.querySelector('#drop-zone');
const statusMessage = document.querySelector('#status-message');
const fileNameLabel = document.querySelector('#file-name');
const modelInfo = document.querySelector('#model-info');
const loadButton = document.querySelector('#load-button');
const resetButton = document.querySelector('#reset-button');
const defaultLightingButton = document.querySelector('#default-lighting-button');
const moveButton = document.querySelector('#move-button');
const rotateButton = document.querySelector('#rotate-button');
const resetModelButton = document.querySelector('#reset-model-button');
const modelTargetButton = document.querySelector('#model-target-button');
const addLightButton = document.querySelector('#add-light-button');
const paintModeButton = document.querySelector('#paint-mode-button');
const performanceMonitorButton = document.querySelector('#performance-monitor-button');
const performancePanel = document.querySelector('#performance-panel');
const performanceMetrics = {
    fps: document.querySelector('#performance-fps'),
    frame: document.querySelector('#performance-frame'),
    render: document.querySelector('#performance-render'),
    calls: document.querySelector('#performance-calls'),
    triangles: document.querySelector('#performance-triangles'),
    modelTriangles: document.querySelector('#performance-model-triangles'),
    resources: document.querySelector('#performance-resources'),
    paint: document.querySelector('#performance-paint'),
    paintSample: document.querySelector('#performance-paint-sample'),
    lastStroke: document.querySelector('#performance-last-stroke'),
    paintCandidates: document.querySelector('#performance-paint-candidates'),
    acceleration: document.querySelector('#performance-acceleration'),
    memory: document.querySelector('#performance-memory'),
};
const paintPanel = document.querySelector('#paint-panel');
const brushCursor = document.querySelector('#brush-cursor');
const paintColorInput = document.querySelector('#paint-color');
const colorHarmonyPanel = document.querySelector('#color-harmony');
const armyPainterStatus = document.querySelector('#army-painter-status');
const armyPainterList = document.querySelector('#army-painter-list');
const armyPainterDetails = document.querySelector('#army-painter-details');
const armyPainterRangeFilter = document.querySelector('#army-painter-range-filter');
const brushSizeInput = document.querySelector('#brush-size');
const brushSizeValue = document.querySelector('#brush-size-value');
const brushHardnessInput = document.querySelector('#brush-hardness');
const brushHardnessValue = document.querySelector('#brush-hardness-value');
const paintStyleInput = document.querySelector('#paint-style');
const tintStrengthInput = document.querySelector('#tint-strength');
const tintStrengthValue = document.querySelector('#tint-strength-value');
const paintContrastInput = document.querySelector('#paint-contrast');
const paintContrastValue = document.querySelector('#paint-contrast-value');
const paintOpacityInput = document.querySelector('#paint-opacity');
const paintOpacityValue = document.querySelector('#paint-opacity-value');
const edgeProtectionInput = document.querySelector('#edge-protection');
const edgeProtectionValue = document.querySelector('#edge-protection-value');
const undoPaintButton = document.querySelector('#undo-paint-button');
const clearPaintButton = document.querySelector('#clear-paint-button');
const finishPaintButton = document.querySelector('#finish-paint-button');
const stageHint = document.querySelector('#stage-hint');
const lightingPanel = document.querySelector('#lighting-panel');
const lightSelect = document.querySelector('#light-select');
const lightPositionInputs = {
    x: document.querySelector('#light-x'),
    y: document.querySelector('#light-y'),
    z: document.querySelector('#light-z'),
};
const lightIntensityInput = document.querySelector('#light-intensity');
const lightIntensityValue = document.querySelector('#light-intensity-value');
const lightColorInput = document.querySelector('#light-color');
const removeLightButton = document.querySelector('#remove-light-button');
const languageButton = document.querySelector('#language-button');
const tutorialButton = document.querySelector('#tutorial-button');
const tutorialDialog = document.querySelector('#tutorial-dialog');
const tutorialTitle = document.querySelector('#tutorial-title');
const tutorialDescription = document.querySelector('#tutorial-description');
const tutorialProgress = document.querySelector('#tutorial-progress');
const tutorialPreviousButton = document.querySelector('#tutorial-previous-button');
const tutorialNextButton = document.querySelector('#tutorial-next-button');
const tutorialSkipButton = document.querySelector('#tutorial-skip-button');
const tutorialCloseButton = document.querySelector('#tutorial-close-button');
const translations = {
    '3D workspace': 'Espacio de trabajo 3D',
    'A simple space for your 3D assets': 'Un espacio sencillo para tus modelos 3D',
    'Workspace': 'Espacio de trabajo',
    'Model viewer': 'Visor de modelos',
    'Bring a model into the scene to inspect it from every angle.': 'Añade un modelo a la escena para examinarlo desde todos los ángulos.',
    'Upload a model': 'Cargar un modelo',
    'Drop your model here': 'Suelta tu modelo aquí',
    'or browse files from your device': 'o búscalo en tu dispositivo',
    'Choose model': 'Elegir modelo',
    'Supports OBJ, STL, PLY, GLTF, GLB, FBX and 3DS. Include related material and texture files when selecting.': 'Admite OBJ, STL, PLY, GLTF, GLB, FBX y 3DS. Al seleccionar, incluye los archivos de materiales y texturas relacionados.',
    'Model details': 'Detalles del modelo',
    'File': 'Archivo',
    'No model loaded': 'No hay ningún modelo cargado',
    'Dimensions': 'Dimensiones',
    'Choose a model to get started.': 'Elige un modelo para comenzar.',
    'Reference image': 'Imagen de referencia',
    'Open the preview and click a pixel to set the brush color.': 'Abre la vista previa y haz clic en un píxel para elegir el color del pincel.',
    'Choose image': 'Elegir imagen',
    'Clear': 'Quitar',
    'Open reference image to choose a color': 'Abrir la imagen de referencia para elegir un color',
    'No reference image loaded.': 'No hay ninguna imagen de referencia cargada.',
    'Quick tip': 'Consejo rápido',
    'Move/Rotate gizmo · Paint the surface · Drag background to orbit': 'Gizmo Mover/Girar · Pinta la superficie · Arrastra el fondo para orbitar',
    '3D model viewport': 'Vista del modelo 3D',
    'SCENE VIEW': 'VISTA DE ESCENA',
    'Turn default lighting off': 'Desactivar la iluminación predeterminada',
    'Default lights: On': 'Luces predeterminadas: activadas',
    'Reset camera': 'Restablecer cámara',
    'Model transform tools': 'Herramientas de transformación del modelo',
    'Move': 'Mover',
    'Rotate': 'Girar',
    'Reset model transform': 'Restablecer transformación del modelo',
    'Model': 'Modelo',
    '+ Add light': '+ Añadir luz',
    'Paint': 'Pintar',
    'Show browser and renderer performance': 'Mostrar el rendimiento del navegador y del renderizador',
    'Monitor': 'Monitor',
    'Browser performance monitor': 'Monitor de rendimiento del navegador',
    'Performance monitor': 'Monitor de rendimiento',
    'Live renderer and paint metrics. Browser memory is available only in some browsers.': 'Métricas en tiempo real del renderizador y la pintura. La memoria del navegador solo está disponible en algunos navegadores.',
    'Frame interval': 'Intervalo entre fotogramas',
    'Render CPU time': 'Tiempo de CPU del renderizado',
    'Draw calls': 'Llamadas de dibujo',
    'Rendered triangles': 'Triángulos renderizados',
    'Model triangles': 'Triángulos del modelo',
    'Geometries / textures': 'Geometrías / texturas',
    'Paint meshes / stamps': 'Mallas / trazos de pintura',
    'Last paint sample': 'Última muestra de pintura',
    'Last stroke': 'Último trazo',
    'Nearby paint triangles': 'Triángulos cercanos para pintar',
    'Raycast build time': 'Tiempo de preparación de raycasting',
    'JS heap': 'Memoria del montículo JS',
    'Not exposed': 'No disponible',
    'Counts are estimates from Three.js. GPU memory and browser-wide process memory are not exposed to page scripts.': 'Los recuentos son estimaciones de Three.js. La memoria de la GPU y del proceso completo del navegador no está disponible para los scripts de la página.',
    'Point light controls': 'Controles de luz puntual',
    'Point light': 'Luz puntual',
    'Drag the gizmo or edit the light position.': 'Arrastra el gizmo o ajusta la posición de la luz.',
    'Selected light': 'Luz seleccionada',
    'Light position': 'Posición de la luz',
    'Intensity': 'Intensidad',
    'Light color': 'Color de la luz',
    'Remove selected light': 'Quitar la luz seleccionada',
    'Paint brush controls': 'Controles del pincel',
    'Paint brush': 'Pincel',
    'Tint blends color into the surface, Dry brush leaves broken flecks, and Wash lays down soft translucent color.': 'El Tinte mezcla el color con la superficie, el Pincel seco deja marcas discontinuas y el Lavado aplica un color suave y translúcido.',
    'Brush color': 'Color del pincel',
    'Nearest Army Painter colors': 'Colores Army Painter más cercanos',
    'Closest Army Painter colors': 'Colores Army Painter más parecidos',
    'Range': 'Gama',
    'All ranges': 'Todas las gamas',
    'Matches appear when Paint mode opens.': 'Las coincidencias aparecen al activar el modo Pintar.',
    'Color harmony choices': 'Opciones de armonía de color',
    'Color harmony': 'Armonía de color',
    'Brush style': 'Estilo del pincel',
    'Tint': 'Tinte',
    'Dry brush': 'Pincel seco',
    'Wash': 'Lavado',
    'Tint strength': 'Intensidad del tinte',
    'Brush size': 'Tamaño del pincel',
    'Edge hardness': 'Dureza del borde',
    'Color contrast': 'Contraste del color',
    'Opacity': 'Opacidad',
    'Edge protection': 'Protección de bordes',
    'Undo stroke': 'Deshacer trazo',
    'Clear paint': 'Borrar pintura',
    'Finish painting': 'Terminar de pintar',
    'PERSPECTIVE': 'PERSPECTIVA',
    'Left-drag paints · Right-drag orbits · Middle-drag pans': 'Arrastra con el botón izquierdo para pintar · Derecho para orbitar · Central para desplazar',
    'Choose a color from the image': 'Elegir un color de la imagen',
    'Close': 'Cerrar',
    'Click a pixel to choose its color': 'Haz clic en un píxel para elegir su color',
    'Click a pixel to set the brush color. Press Escape to close.': 'Haz clic en un píxel para elegir el color del pincel. Pulsa Escape para cerrar.',
    'Tutorial': 'Tutorial',
    'Close tutorial': 'Cerrar tutorial',
    'Skip': 'Omitir',
    'Back': 'Atrás',
    'Next': 'Siguiente',
    'Finish': 'Terminar',
    'Load a model': 'Cargar un modelo',
    'Inspect the scene': 'Explorar la escena',
    'Move and rotate': 'Mover y girar',
    'Adjust lighting': 'Ajustar la iluminación',
    'Paint the model': 'Pintar el modelo',
    'Use a reference image': 'Usar una imagen de referencia',
    'Check performance': 'Revisar el rendimiento',
    'Choose a supported 3D file or drag it into the upload area. The model is centered and scaled automatically.': 'Elige un archivo 3D compatible o arrástralo al área de carga. El modelo se centra y escala automáticamente.',
    'Drag the empty background to orbit, use the mouse wheel to zoom, and press the camera button to frame the model again.': 'Arrastra el fondo vacío para orbitar, usa la rueda del ratón para acercar o alejar y pulsa el botón de cámara para encuadrar el modelo.',
    'Use the Move and Rotate controls, then drag the colored gizmo handles in the scene to transform the selected model.': 'Usa los controles Mover y Girar y arrastra los manejadores de colores del gizmo para transformar el modelo seleccionado.',
    'Toggle the default lights or add a point light. Select it to drag its gizmo or change its position, intensity, and color.': 'Activa o desactiva las luces predeterminadas o añade una luz puntual. Selecciónala para arrastrar su gizmo o cambiar su posición, intensidad y color.',
    'Enable Paint, then left-drag on the surface. Choose a color, brush style, and size; undo a stroke or clear the paint when needed.': 'Activa Pintar y arrastra con el botón izquierdo sobre la superficie. Elige el color, el estilo y el tamaño del pincel; deshaz un trazo o borra la pintura cuando quieras.',
    'Load a raster image, open its preview, and click a pixel to use that color for painting.': 'Carga una imagen ráster, abre su vista previa y haz clic en un píxel para usar ese color al pintar.',
    'Open Monitor to view live frame rate, rendering, geometry, and paint metrics for the current scene.': 'Abre Monitor para consultar las métricas en tiempo real de fotogramas, renderizado, geometría y pintura de la escena.',
    'Complementary': 'Complementarios',
    'Analogous': 'Análogos',
    'Triadic': 'Triádicos',
    'Monochromatic': 'Monocromáticos',
    'Not specified': 'Sin especificar',
    'Yes': 'Sí',
    'No': 'No',
    'Id': 'Identificador',
    'Name': 'Nombre',
    'Brand': 'Marca',
    'Type': 'Tipo',
    'Hex': 'Hexadecimal',
    'Code': 'Código',
    'Discontinued': 'Descatalogado',
    'opaque': 'opaco',
    'contrast': 'contraste',
    'metallic': 'metálico',
    'effect': 'efecto',
    'Loading Army Painter reference colors…': 'Cargando colores de referencia de Army Painter…',
    'Army Painter color data could not be loaded.': 'No se pudieron cargar los datos de colores de Army Painter.',
    'No Army Painter colors found in': 'No se encontraron colores Army Painter en',
    'all ranges': 'todas las gamas',
    'Show paint details.': 'Mostrar detalles de la pintura.',
    'Choose a supported raster image (SVG is not supported).': 'Elige una imagen ráster compatible (no se admite SVG).',
    'Image color sampling is unavailable in this browser.': 'Este navegador no permite tomar muestras de color de la imagen.',
    'Open the preview to choose a color.': 'Abre la vista previa para elegir un color.',
    'Unable to load this image.': 'No se pudo cargar esta imagen.',
    'Unable to read this image pixel. Try another image.': 'No se pudo leer ese píxel. Prueba con otra imagen.',
    'Unable to load this model.': 'No se pudo cargar este modelo.',
    'This file does not contain a renderable model.': 'El archivo no contiene un modelo que se pueda renderizar.',
    'This model has invalid dimensions.': 'El modelo tiene dimensiones no válidas.',
    'The . format is not supported.': 'El formato . no es compatible.',
    'Choose an OBJ, STL, PLY, GLTF, GLB, FBX, or 3DS model.': 'Elige un modelo OBJ, STL, PLY, GLTF, GLB, FBX o 3DS.',
    'Preparing your model…': 'Preparando el modelo…',
    'Building fast mesh picking data…': 'Preparando los datos de selección de la malla…',
    'Model ready. Drag to orbit, scroll to zoom.': 'Modelo listo. Arrastra para orbitar y usa la rueda para acercar o alejar.',
    'Model loading failed:': 'Error al cargar el modelo:',
    'Unable to load image:': 'No se pudo cargar la imagen:',
    'Top matches in': 'Mejores coincidencias en',
    'sorted by perceptual color distance.': 'ordenadas por distancia perceptual de color.',
};
const tutorialSteps = [
    { title: 'Load a model', description: 'Choose a supported 3D file or drag it into the upload area. The model is centered and scaled automatically.' },
    { title: 'Inspect the scene', description: 'Drag the empty background to orbit, use the mouse wheel to zoom, and press the camera button to frame the model again.' },
    { title: 'Move and rotate', description: 'Use the Move and Rotate controls, then drag the colored gizmo handles in the scene to transform the selected model.' },
    { title: 'Adjust lighting', description: 'Toggle the default lights or add a point light. Select it to drag its gizmo or change its position, intensity, and color.' },
    { title: 'Paint the model', description: 'Enable Paint, then left-drag on the surface. Choose a color, brush style, and size; undo a stroke or clear the paint when needed.' },
    { title: 'Use a reference image', description: 'Load a raster image, open its preview, and click a pixel to use that color for painting.' },
    { title: 'Check performance', description: 'Open Monitor to view live frame rate, rendering, geometry, and paint metrics for the current scene.' },
];
let language = 'es';
let tutorialStepIndex = 0;
const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();
let lastStatusMessage = 'Choose a model to get started.';
let lastStatusIsError = false;
let lastReferenceImageStatus = 'No reference image loaded.';
const ALL_ARMY_PAINTER_RANGES = '__all_ranges__';
let armyPainterColors = null;
let armyPainterColorsPromise = null;
let armyPainterUpdateId = 0;

function readPreference(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.warn(`Unable to read the ${key} preference:`, error);
        return null;
    }
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn(`Unable to save the ${key} preference:`, error);
    }
}

function translate(text) {
    if (language === 'es' && /^The \..+ format is not supported\.$/.test(text)) {
        return text.replace(/^The \.(.+) format is not supported\.$/, 'El formato .$1 no es compatible.');
    }
    return language === 'es' ? translations[text] || text : text;
}

function applyLanguage() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
        if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
        const original = originalTextNodes.get(node);
        const trimmed = original.trim();
        if (trimmed) {
            const leading = original.match(/^\s*/)[0];
            const trailing = original.match(/\s*$/)[0];
            node.nodeValue = `${leading}${translate(trimmed)}${trailing}`;
        }
        node = walker.nextNode();
    }

    for (const element of document.body.querySelectorAll('[title], [aria-label]')) {
        if (!originalAttributes.has(element)) {
            originalAttributes.set(element, {
                title: element.getAttribute('title'),
                ariaLabel: element.getAttribute('aria-label'),
            });
        }
        const original = originalAttributes.get(element);
        if (original.title !== null) element.title = translate(original.title);
        if (original.ariaLabel !== null) {
            element.setAttribute('aria-label', translate(original.ariaLabel));
        }
    }

    languageButton.textContent = language === 'es' ? 'English' : 'Español';
    languageButton.lang = language === 'es' ? 'en' : 'es';
    languageButton.setAttribute(
        'aria-label',
        language === 'es' ? 'Switch language to English' : 'Cambiar idioma a español'
    );
    document.documentElement.lang = language;
    document.title = language === 'es' ? 'Form — Visor 3D' : 'Form — 3D Model Viewer';
    setStatus(lastStatusMessage, lastStatusIsError);
    setReferenceImageStatus(lastReferenceImageStatus);
    setDefaultLightingEnabled(defaultLightingEnabled);
    updateColorHarmonyPalette(paintColorInput.value);
    for (const record of addedLights) {
        record.light.name = `${language === 'es' ? 'Luz puntual' : 'Point light'} ${record.id}`;
        const option = lightSelect.querySelector(`option[value="${record.id}"]`);
        if (option) option.textContent = record.light.name;
    }
    if (!paintPanel.hidden) updateArmyPainterMatches(paintColorInput.value);
    if (tutorialDialog.open) renderTutorialStep();
}

function renderTutorialStep() {
    const step = tutorialSteps[tutorialStepIndex];
    tutorialTitle.textContent = translate(step.title);
    tutorialDescription.textContent = translate(step.description);
    tutorialProgress.textContent = language === 'es'
        ? `PASO ${tutorialStepIndex + 1} DE ${tutorialSteps.length}`
        : `STEP ${tutorialStepIndex + 1} OF ${tutorialSteps.length}`;
    tutorialPreviousButton.disabled = tutorialStepIndex === 0;
    tutorialNextButton.textContent = tutorialStepIndex === tutorialSteps.length - 1
        ? translate('Finish')
        : translate('Next');
}

function openTutorial() {
    tutorialStepIndex = 0;
    renderTutorialStep();
    if (!tutorialDialog.open) tutorialDialog.showModal();
}

function closeTutorial() {
    if (tutorialDialog.open) tutorialDialog.close();
}

const scene = new THREE.Scene();
scene.background = new THREE.Color('#11141b');

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.set(4, 3, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
const defaultMouseButtons = { ...controls.mouseButtons };

const transformControls = new TransformControls(camera, renderer.domElement);
scene.add(transformControls.getHelper());
transformControls.addEventListener('dragging-changed', (event) => {
    controls.enabled = !event.value;
});

const defaultLights = [
    new THREE.HemisphereLight(0xdce9ff, 0x34313a, 2),
];
const keyLight = new THREE.DirectionalLight(0xffffff, 3);
keyLight.position.set(5, 8, 6);
defaultLights.push(keyLight);

const fillLight = new THREE.DirectionalLight(0x9bbdff, 1.4);
fillLight.position.set(-5, 2, -4);
defaultLights.push(fillLight);
scene.add(...defaultLights);

const grid = new THREE.GridHelper(12, 24, 0x394252, 0x252c39);
grid.position.y = -1.8;
scene.add(grid);

let currentModel = null;
let currentAssetUrls = [];
let initialModelTransform = null;
let defaultLightingEnabled = true;
const addedLights = [];
let selectedLight = null;
let nextLightId = 1;
const paintRaycaster = new THREE.Raycaster();
const paintPointer = new THREE.Vector2();
const paintTriangleGrids = new WeakMap();
let referenceImageName = '';
const paintMarks = [];
const paintStrokes = [];
let paintTargets = [];
let activePaintStroke = null;
let pendingPaintMarks = [];
let activeStrokeStampCount = 0;
let activeStrokeStartedAt = 0;
let paintingEnabled = false;
let paintPointerId = null;
let lastPaintPointer = null;
let lastBrushCursor = null;
let currentModelTriangleCount = 0;
let previousFrameTime = 0;
let frameWindowStart = performance.now();
let framesInWindow = 0;
let lastFrameDuration = 0;
let lastRenderDuration = 0;
let lastMonitorUpdate = 0;
let lastAccelerationBuildMs = 0;
const paintDiagnostics = {
    totalStamps: 0,
    lastSampleMs: 0,
    lastStrokeMs: 0,
    lastStrokeStamps: 0,
    lastCandidateTriangles: 0,
};

const brushTextures = new Map();

function getBrushTexture(hardness, style) {
    const value = Number(hardness);
    const key = `${style}:${value}`;
    if (brushTextures.has(key)) return brushTextures.get(key);

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    const image = context.createImageData(canvas.width, canvas.height);
    const feather = 0.3 - (0.29 * value) / 100;
    const solidRadius = 1 - feather;

    for (let y = 0; y < canvas.height; y += 1) {
        for (let x = 0; x < canvas.width; x += 1) {
            const radius = Math.hypot(x + 0.5 - 64, y + 0.5 - 64) / 64;
            let alpha = 0;
            if (radius < 1 && style === 'wash') {
                const falloff = Math.pow(1 - radius, 1.5 + (value / 100) * 1.5);
                alpha = Math.round(255 * falloff);
            } else if (radius <= solidRadius) {
                alpha = 255;
            } else if (radius < 1) {
                const falloff = (radius - solidRadius) / feather;
                const smoothFalloff = falloff * falloff * (3 - 2 * falloff);
                alpha = Math.round(255 * (1 - smoothFalloff));
            }

            if (style === 'dry' && alpha > 0) {
                const grainX = Math.floor(x / 4);
                const grainY = Math.floor(y / 4);
                const noiseValue = Math.sin(
                    (grainX * 127.1 + grainY * 311.7 + value * 17.3) * 12.9898
                ) * 43758.5453;
                const grain = noiseValue - Math.floor(noiseValue);
                alpha = grain < 0.38 ? 0 : Math.round(alpha * (0.45 + grain * 0.55));
            }

            const offset = (y * canvas.width + x) * 4;
            image.data[offset] = 255;
            image.data[offset + 1] = 255;
            image.data[offset + 2] = 255;
            image.data[offset + 3] = alpha;
        }
    }

    context.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    brushTextures.set(key, texture);
    return texture;
}

function getContrastedPaintColor() {
    const hex = paintColorInput.value;
    const contrast = Number(paintContrastInput.value) / 100;
    const adjustChannel = (start) => {
        const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
        return THREE.MathUtils.clamp((channel - 0.5) * contrast + 0.5, 0, 1);
    };
    const color = new THREE.Color();
    color.setRGB(
        adjustChannel(1),
        adjustChannel(3),
        adjustChannel(5),
        THREE.SRGBColorSpace
    );
    return color;
}

function hexToHsl(hex) {
    const channels = [1, 3, 5].map((start) =>
        Number.parseInt(hex.slice(start, start + 2), 16) / 255
    );
    const [red, green, blue] = channels;
    const maximum = Math.max(red, green, blue);
    const minimum = Math.min(red, green, blue);
    const lightness = (maximum + minimum) / 2;
    const difference = maximum - minimum;

    if (difference === 0) return { hue: 0, saturation: 0, lightness };

    const saturation = lightness > 0.5
        ? difference / (2 - maximum - minimum)
        : difference / (maximum + minimum);
    let hue;
    if (maximum === red) hue = (green - blue) / difference + (green < blue ? 6 : 0);
    else if (maximum === green) hue = (blue - red) / difference + 2;
    else hue = (red - green) / difference + 4;

    return { hue: hue / 6, saturation, lightness };
}

function hslToHex(hue, saturation, lightness) {
    const normalizedHue = ((hue % 1) + 1) % 1;
    let red;
    let green;
    let blue;

    if (saturation === 0) {
        red = lightness;
        green = lightness;
        blue = lightness;
    } else {
        const q = lightness < 0.5
            ? lightness * (1 + saturation)
            : lightness + saturation - lightness * saturation;
        const p = 2 * lightness - q;
        const hueToChannel = (offset) => {
            let value = normalizedHue + offset;
            if (value < 0) value += 1;
            if (value > 1) value -= 1;
            if (value < 1 / 6) return p + (q - p) * 6 * value;
            if (value < 1 / 2) return q;
            if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
            return p;
        };
        red = hueToChannel(1 / 3);
        green = hueToChannel(0);
        blue = hueToChannel(-1 / 3);
    }

    return `#${[red, green, blue]
        .map((channel) => Math.round(channel * 255).toString(16).padStart(2, '0'))
        .join('')}`;
}

function updateColorHarmonyPalette(baseColor) {
    const base = hexToHsl(baseColor);
    const monochromatic = [
        Math.max(0.04, base.lightness * 0.62),
        Math.max(0.04, base.lightness * 0.82),
        Math.min(0.96, base.lightness + (1 - base.lightness) * 0.28),
        Math.min(0.98, base.lightness + (1 - base.lightness) * 0.55),
    ];
    const groups = [
        { name: 'Complementary', colors: [hslToHex(base.hue + 0.5, base.saturation, base.lightness)] },
        {
            name: 'Analogous',
            colors: [
                hslToHex(base.hue - 1 / 12, base.saturation, base.lightness),
                hslToHex(base.hue + 1 / 12, base.saturation, base.lightness),
            ],
        },
        {
            name: 'Triadic',
            colors: [
                hslToHex(base.hue + 1 / 3, base.saturation, base.lightness),
                hslToHex(base.hue + 2 / 3, base.saturation, base.lightness),
            ],
        },
        {
            name: 'Monochromatic',
            colors: monochromatic.map((lightness) =>
                hslToHex(base.hue, base.saturation, lightness)
            ),
        },
    ];
    const options = colorHarmonyPanel.querySelector('.color-harmony-options');
    options.replaceChildren();

    for (const group of groups) {
        const row = document.createElement('div');
        row.className = 'color-harmony-row';
        const label = document.createElement('span');
        label.className = 'color-harmony-label';
        label.textContent = translate(group.name);
        const swatches = document.createElement('div');
        swatches.className = 'color-harmony-swatches';

        for (const color of group.colors) {
            const button = document.createElement('button');
            button.className = 'color-harmony-swatch';
            button.type = 'button';
            button.style.backgroundColor = color;
            button.title = `${translate(group.name)}: ${color}`;
            button.setAttribute('aria-label', `${translate(group.name)}: ${color}`);
            button.setAttribute('aria-pressed', 'false');
            button.addEventListener('click', () => {
                paintColorInput.value = color;
                for (const swatch of options.querySelectorAll('.color-harmony-swatch')) {
                    swatch.setAttribute('aria-pressed', String(swatch === button));
                }
                updateArmyPainterMatches(color);
            });
            swatches.append(button);
        }

        row.append(label, swatches);
        options.append(row);
    }
}

function hexToLab(hex) {
    const channels = [1, 3, 5].map((start) => {
        const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
        return channel <= 0.04045
            ? channel / 12.92
            : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    const [red, green, blue] = channels;
    const x = (red * 0.4124 + green * 0.3576 + blue * 0.1805) / 0.95047;
    const y = red * 0.2126 + green * 0.7152 + blue * 0.0722;
    const z = (red * 0.0193 + green * 0.1192 + blue * 0.9505) / 1.08883;
    const labCurve = (value) => value > 0.008856
        ? Math.cbrt(value)
        : (value / 0.1284185) + (16 / 116);
    const fx = labCurve(x);
    const fy = labCurve(y);
    const fz = labCurve(z);
    return {
        l: 116 * fy - 16,
        a: 500 * (fx - fy),
        b: 200 * (fy - fz),
    };
}

function loadArmyPainterColors() {
    if (armyPainterColors) return Promise.resolve(armyPainterColors);
    if (armyPainterColorsPromise) return armyPainterColorsPromise;

    armyPainterStatus.textContent = translate('Loading Army Painter reference colors…');
    armyPainterColorsPromise = (async () => {
        try {
            const response = await fetch(new URL('../../data/army-painter.json', import.meta.url));
            if (!response.ok) {
                throw new Error(`Color data request failed with status ${response.status}.`);
            }

            const records = await response.json();
            if (!Array.isArray(records) || records.some((record) =>
                !record
                || typeof record.name !== 'string'
                || typeof record.range !== 'string'
                || !record.range.trim()
                || typeof record.hex !== 'string'
                || !/^#[0-9a-f]{6}$/i.test(record.hex)
            )) {
                throw new Error('Army Painter color data has an invalid record or hex value.');
            }

            const previousRange = armyPainterRangeFilter.value;
            const ranges = Array.from(new Set(records.map((record) => record.range)))
                .sort((left, right) => left.localeCompare(right));
            const allRangesOption = document.createElement('option');
            allRangesOption.value = ALL_ARMY_PAINTER_RANGES;
            allRangesOption.textContent = translate('All ranges');
            armyPainterRangeFilter.replaceChildren(allRangesOption);
            for (const range of ranges) {
                const option = document.createElement('option');
                option.value = range;
                option.textContent = range;
                armyPainterRangeFilter.append(option);
            }
            armyPainterRangeFilter.value = ranges.includes(previousRange)
                ? previousRange
                : ALL_ARMY_PAINTER_RANGES;

            armyPainterColors = records.map((record) => ({
                record,
                lab: hexToLab(record.hex),
            }));
            return armyPainterColors;
        } catch (error) {
            console.error('Unable to load Army Painter color data:', error);
            armyPainterStatus.textContent = translate('Army Painter color data could not be loaded.');
            armyPainterColorsPromise = null;
            return null;
        }
    })();
    return armyPainterColorsPromise;
}

function showArmyPainterDetails(record, selectedButton) {
    const detailList = document.createElement('dl');
    for (const [key, value] of Object.entries(record)) {
        const label = document.createElement('dt');
        const labelName = key.replace(/([A-Z])/g, ' $1')
            .replace(/^./, (character) => character.toUpperCase());
        label.textContent = translate(labelName);
        const detail = document.createElement('dd');
        detail.textContent = value === null
            ? translate('Not specified')
            : typeof value === 'boolean'
                ? translate(value ? 'Yes' : 'No')
                : typeof value === 'object'
                    ? JSON.stringify(value)
                    : translate(String(value));
        detailList.append(label, detail);
    }

    armyPainterDetails.replaceChildren(detailList);
    armyPainterDetails.hidden = false;
    for (const button of armyPainterList.querySelectorAll('.army-painter-match')) {
        button.setAttribute('aria-expanded', String(button === selectedButton));
    }
}

async function updateArmyPainterMatches(hex) {
    const updateId = ++armyPainterUpdateId;
    const colors = await loadArmyPainterColors();
    if (!colors || updateId !== armyPainterUpdateId) return;

    const target = hexToLab(hex);
    const selectedRange = armyPainterRangeFilter.value;
    const rangeColors = selectedRange === ALL_ARMY_PAINTER_RANGES
        ? colors
        : colors.filter(({ record }) => record.range === selectedRange);
    const nearest = rangeColors.map((color) => ({
        record: color.record,
        distance: Math.hypot(
            target.l - color.lab.l,
            target.a - color.lab.a,
            target.b - color.lab.b
        ),
    })).sort((left, right) => left.distance - right.distance).slice(0, 3);

    armyPainterList.replaceChildren();
    armyPainterDetails.replaceChildren();
    armyPainterDetails.hidden = true;
    if (!nearest.length) {
        armyPainterStatus.textContent = language === 'es'
            ? `No se encontraron colores Army Painter en "${selectedRange}".`
            : `No Army Painter colors found in "${selectedRange}".`;
        return;
    }

    const rangeLabel = selectedRange === ALL_ARMY_PAINTER_RANGES
        ? translate('all ranges')
        : selectedRange;
    armyPainterStatus.textContent = language === 'es'
        ? `${nearest.length} coincidencia${nearest.length === 1 ? '' : 's'} principales en ${rangeLabel} · ordenadas por distancia perceptual de color.`
        : `Top ${nearest.length} match${nearest.length === 1 ? '' : 'es'} in ${rangeLabel} · sorted by perceptual color distance.`;

    for (const { record, distance } of nearest) {
        const button = document.createElement('button');
        button.className = 'army-painter-match';
        button.type = 'button';
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', 'army-painter-details');
        button.setAttribute('aria-label', `${record.name}, ${record.range}, ${record.hex}. ${translate('Show paint details.')}`);

        const chip = document.createElement('span');
        chip.className = 'army-painter-chip';
        chip.style.backgroundColor = record.hex;
        chip.setAttribute('aria-hidden', 'true');

        const copy = document.createElement('span');
        copy.className = 'army-painter-match-copy';
        const name = document.createElement('strong');
        name.textContent = record.name;
        const description = document.createElement('small');
        description.textContent = `${record.range} · ${record.hex}`;
        copy.append(name, description);

        const score = document.createElement('span');
        score.className = 'army-painter-distance';
        score.textContent = `ΔE ${distance.toFixed(1)}`;

        button.append(chip, copy, score);
        button.addEventListener('click', () => showArmyPainterDetails(record, button));
        armyPainterList.append(button);
    }
}

function resizeViewer() {
    const { width, height } = viewport.getBoundingClientRect();
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

function setStatus(message, isError = false) {
    lastStatusMessage = message;
    lastStatusIsError = isError;
    statusMessage.querySelector('span:last-child').textContent = typeof message === 'function'
        ? message()
        : translate(message);
    statusMessage.classList.toggle('is-error', isError);
}

function setReferenceImageStatus(message, isError = false) {
    lastReferenceImageStatus = message;
    referenceImageStatus.textContent = typeof message === 'function'
        ? message()
        : translate(message);
    referenceImageStatus.classList.toggle('is-error', isError);
}

async function loadReferenceImage(file) {
    if (!file) return;
    const type = file.type.toLowerCase();
    if (!type.startsWith('image/') || type === 'image/svg+xml') {
        setReferenceImageStatus('Choose a supported raster image (SVG is not supported).', true);
        referenceImageInput.value = '';
        return;
    }
    if (!referenceImageContext || !referenceImageLargeContext) {
        setReferenceImageStatus('Image color sampling is unavailable in this browser.', true);
        referenceImageInput.value = '';
        return;
    }

    const imageUrl = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = imageUrl;
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) {
            throw new Error('The image has no readable pixels.');
        }

        const scale = Math.min(
            1,
            2048 / Math.max(image.naturalWidth, image.naturalHeight)
        );
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        referenceImageCanvas.width = width;
        referenceImageCanvas.height = height;
        referenceImageContext.imageSmoothingEnabled = true;
        referenceImageContext.fillStyle = '#ffffff';
        referenceImageContext.fillRect(0, 0, width, height);
        referenceImageContext.drawImage(image, 0, 0, width, height);

        referenceImageName = file.name;
        referenceImagePreview.hidden = false;
        clearReferenceImageButton.disabled = false;
        setReferenceImageStatus(() => language === 'es'
            ? `${file.name} · ${image.naturalWidth} × ${image.naturalHeight}. Abre la vista previa para elegir un color.`
            : `${file.name} · ${image.naturalWidth} × ${image.naturalHeight}. Open the preview to choose a color.`);
    } catch (error) {
        console.error('Unable to load reference image:', error);
        setReferenceImageStatus(() => error instanceof Error
            ? `${translate('Unable to load image:')} ${translate(error.message)}`
            : translate('Unable to load this image.'), true);
    } finally {
        URL.revokeObjectURL(imageUrl);
        referenceImageInput.value = '';
    }
}

function clearReferenceImage() {
    if (referenceImageDialog.open) referenceImageDialog.close();
    referenceImageContext?.clearRect(
        0,
        0,
        referenceImageCanvas.width,
        referenceImageCanvas.height
    );
    referenceImageCanvas.width = 1;
    referenceImageCanvas.height = 1;
    referenceImageLargeContext?.clearRect(
        0,
        0,
        referenceImageLargeCanvas.width,
        referenceImageLargeCanvas.height
    );
    referenceImageLargeCanvas.width = 1;
    referenceImageLargeCanvas.height = 1;
    referenceImagePreview.hidden = true;
    clearReferenceImageButton.disabled = true;
    referenceImageName = '';
    setReferenceImageStatus('No reference image loaded.');
}

function openReferenceImagePicker() {
    if (!referenceImageName) return;
    if (!referenceImageLargeContext) {
        setReferenceImageStatus('Image color sampling is unavailable in this browser.', true);
        return;
    }

    referenceImageLargeCanvas.width = referenceImageCanvas.width;
    referenceImageLargeCanvas.height = referenceImageCanvas.height;
    referenceImageLargeContext.clearRect(
        0,
        0,
        referenceImageLargeCanvas.width,
        referenceImageLargeCanvas.height
    );
    referenceImageLargeContext.drawImage(referenceImageCanvas, 0, 0);
    referenceImageDialog.showModal();
    requestAnimationFrame(() => {
        const imageViewport = referenceImageLargeCanvas.parentElement;
        imageViewport.scrollLeft = (imageViewport.scrollWidth - imageViewport.clientWidth) / 2;
        imageViewport.scrollTop = (imageViewport.scrollHeight - imageViewport.clientHeight) / 2;
    });
}

function sampleReferenceImageColor(event) {
    const bounds = referenceImageLargeCanvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = THREE.MathUtils.clamp(
        Math.floor(((event.clientX - bounds.left) / bounds.width) * referenceImageLargeCanvas.width),
        0,
        referenceImageLargeCanvas.width - 1
    );
    const y = THREE.MathUtils.clamp(
        Math.floor(((event.clientY - bounds.top) / bounds.height) * referenceImageLargeCanvas.height),
        0,
        referenceImageLargeCanvas.height - 1
    );

    try {
        const [red, green, blue] = referenceImageLargeContext.getImageData(x, y, 1, 1).data;
        const hex = `#${[red, green, blue]
            .map((channel) => channel.toString(16).padStart(2, '0'))
            .join('')}`;
        paintColorInput.value = hex;
        paintColorInput.dispatchEvent(new Event('input', { bubbles: true }));
        setReferenceImageStatus(() => language === 'es'
            ? `${referenceImageName}: color seleccionado ${hex.toUpperCase()}.`
            : `${referenceImageName}: sampled ${hex.toUpperCase()}.`);
        referenceImageDialog.close();
    } catch (error) {
        console.error('Unable to sample reference image color:', error);
        setReferenceImageStatus('Unable to read this image pixel. Try another image.', true);
    }
}

function setDefaultLightingEnabled(enabled) {
    defaultLightingEnabled = enabled;
    for (const light of defaultLights) light.visible = enabled;

    defaultLightingButton.setAttribute('aria-pressed', String(enabled));
    defaultLightingButton.querySelector('.default-light-label').textContent = language === 'es'
        ? `Luces predeterminadas: ${enabled ? 'activadas' : 'desactivadas'}`
        : `Default lights: ${enabled ? 'On' : 'Off'}`;
    defaultLightingButton.title = language === 'es'
        ? `${enabled ? 'Desactivar' : 'Activar'} la iluminación predeterminada`
        : `Turn default lighting ${enabled ? 'off' : 'on'}`;
}

function getExtension(fileName) {
    return fileName.split('.').pop().toLowerCase();
}

function getFileLookup(files) {
    const lookup = new Map();
    const urls = [];

    for (const file of files) {
        const url = URL.createObjectURL(file);
        urls.push(url);
        lookup.set(file.name.toLowerCase(), url);

        if (file.webkitRelativePath) {
            lookup.set(file.webkitRelativePath.toLowerCase(), url);
        }
    }

    return { lookup, urls };
}

function createLoadingManager(lookup) {
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
        if (/^(data:|blob:)/i.test(url)) return url;

        const normalizedUrl = decodeURIComponent(url).replace(/\\/g, '/').toLowerCase();
        const fileName = normalizedUrl.split('/').pop();
        return lookup.get(normalizedUrl) || lookup.get(fileName) || url;
    });
    return manager;
}

function parseWithCallbacks(loader, data, path = '') {
    return new Promise((resolve, reject) => {
        loader.parse(data, path, resolve, reject);
    });
}

async function parseModel(file, files, manager) {
    const extension = getExtension(file.name);

    switch (extension) {
        case 'obj': {
            const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
            const loader = new OBJLoader(manager);
            const materialFile = files.find((candidate) =>
                getExtension(candidate.name) === 'mtl'
                && candidate.name.slice(0, -4).toLowerCase()
                    === file.name.slice(0, -4).toLowerCase()
            );

            if (materialFile) {
                const { MTLLoader } = await import('three/addons/loaders/MTLLoader.js');
                const materials = new MTLLoader(manager).parse(
                    await materialFile.text(),
                    ''
                );
                materials.preload();
                loader.setMaterials(materials);
            }

            return loader.parse(await file.text());
        }
        case 'stl': {
            const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
            const geometry = new STLLoader(manager).parse(await file.arrayBuffer());
            const material = new THREE.MeshStandardMaterial({
                color: 0xb9c2d0,
                metalness: 0.18,
                roughness: 0.62,
            });
            return new THREE.Mesh(geometry, material);
        }
        case 'ply': {
            const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js');
            const geometry = new PLYLoader(manager).parse(await file.arrayBuffer());
            geometry.computeVertexNormals();
            const material = new THREE.MeshStandardMaterial({
                color: 0xd4dae5,
                vertexColors: geometry.hasAttribute('color'),
                metalness: 0.08,
                roughness: 0.7,
                side: THREE.DoubleSide,
            });
            return new THREE.Mesh(geometry, material);
        }
        case 'gltf':
        case 'glb': {
            const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
            const data = extension === 'gltf'
                ? await file.text()
                : await file.arrayBuffer();
            const gltf = await parseWithCallbacks(
                new GLTFLoader(manager),
                data
            );
            return gltf.scene;
        }
        case 'fbx': {
            const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
            return new FBXLoader(manager).parse(await file.arrayBuffer(), '');
        }
        case '3ds': {
            const { TDSLoader } = await import('three/addons/loaders/TDSLoader.js');
            return new TDSLoader(manager).parse(await file.arrayBuffer(), '');
        }
        default:
            throw new Error(`The .${extension} format is not supported.`);
    }
}

function disposeModel(model) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    model.traverse((object) => {
        if (!object.isMesh) return;
        if (object.geometry) geometries.add(object.geometry);

        const meshMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
        for (const material of meshMaterials) {
            if (!material) continue;
            materials.add(material);
            for (const value of Object.values(material)) {
                if (value && value.isTexture) textures.add(value);
            }
        }
    });

    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    for (const geometry of geometries) {
        if (geometry.boundsTree) disposeBoundsTree.call(geometry);
        geometry.dispose();
    }
}

function prepareModelForInteraction(model) {
    const targets = [];
    const countedGeometries = new Set();
    let triangleCount = 0;

    model.traverse((object) => {
        if (!object.isMesh || !object.geometry) return;

        targets.push(object);
        const geometry = object.geometry;
        if (!countedGeometries.has(geometry)) {
            const position = geometry.getAttribute('position');
            const elementCount = geometry.index ? geometry.index.count : position?.count ?? 0;
            triangleCount += Math.floor(elementCount / 3);
            countedGeometries.add(geometry);
        }

        if (object.isSkinnedMesh || object.isInstancedMesh) return;
        if (!geometry.boundsTree) {
            computeBoundsTree.call(geometry, { maxLeafTris: 12 });
        }
        object.raycast = acceleratedRaycast;
    });

    return { targets, triangleCount };
}

function frameCamera(bounds) {
    if (bounds.isEmpty()) throw new Error('This file does not contain a renderable model.');

    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const sphereRadius = Math.max(size.length() * 0.5, 0.1);
    const distance = sphereRadius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));

    controls.target.copy(center);
    camera.position.copy(center).add(
        new THREE.Vector3(distance * 0.8, distance * 0.55, distance * 0.9)
    );
    camera.near = Math.max(distance / 1000, 0.01);
    camera.far = Math.max(distance * 20, 100);
    camera.updateProjectionMatrix();
    controls.minDistance = sphereRadius * 0.15;
    controls.maxDistance = distance * 4;
    controls.update();
}

function frameModel(model) {
    const bounds = new THREE.Box3().setFromObject(model);
    if (bounds.isEmpty()) throw new Error('This file does not contain a renderable model.');

    const size = bounds.getSize(new THREE.Vector3());
    const originalSize = size.clone();
    const center = bounds.getCenter(new THREE.Vector3());
    const largestDimension = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
        throw new Error('This model has invalid dimensions.');
    }

    const scale = 3.2 / largestDimension;
    model.scale.setScalar(scale);
    model.position.copy(center).multiplyScalar(-scale);
    frameCamera(new THREE.Box3().setFromObject(model));

    return originalSize;
}

function updateLightControls() {
    if (!selectedLight) return;

    for (const [axis, input] of Object.entries(lightPositionInputs)) {
        input.value = selectedLight.light.position[axis].toFixed(2);
    }
}

function selectModelTarget() {
    if (!currentModel) return;

    selectedLight = null;
    transformControls.attach(currentModel);
    lightingPanel.hidden = true;
    moveButton.disabled = false;
    rotateButton.disabled = false;
    resetModelButton.disabled = false;
    modelTargetButton.classList.add('is-active');
    setTransformMode(transformControls.mode);
}

function selectLightTarget(lightRecord) {
    selectedLight = lightRecord;
    transformControls.attach(lightRecord.light);
    setTransformMode('translate');
    rotateButton.disabled = true;
    resetModelButton.disabled = true;
    modelTargetButton.classList.remove('is-active');
    lightingPanel.hidden = false;
    lightSelect.value = lightRecord.id;
    lightIntensityInput.value = String(lightRecord.light.intensity);
    lightIntensityValue.textContent = String(Math.round(lightRecord.light.intensity));
    lightColorInput.value = `#${lightRecord.light.color.getHexString()}`;
    updateLightControls();
}

function addPointLight() {
    const id = String(nextLightId++);
    const light = new THREE.PointLight(lightColorInput.value, Number(lightIntensityInput.value), 20, 2);
    light.name = `${language === 'es' ? 'Luz puntual' : 'Point light'} ${id}`;
    light.position.set(addedLights.length % 2 === 0 ? 2.5 : -2.5, 2.5, 2.5);

    const helper = new THREE.PointLightHelper(light, 0.28);
    const lightRecord = { id, light, helper };
    addedLights.push(lightRecord);
    scene.add(light, helper);

    const option = document.createElement('option');
    option.value = id;
    option.textContent = light.name;
    lightSelect.append(option);

    selectLightTarget(lightRecord);
}

function removeSelectedLight() {
    if (!selectedLight) return;

    const removedLight = selectedLight;
    transformControls.detach();
    scene.remove(removedLight.light, removedLight.helper);
    removedLight.helper.dispose();
    addedLights.splice(addedLights.indexOf(removedLight), 1);
    lightSelect.querySelector(`option[value="${removedLight.id}"]`).remove();

    if (addedLights.length) selectLightTarget(addedLights[0]);
    else selectModelTarget();
}

function updatePaintHistoryButtons() {
    undoPaintButton.disabled = paintStrokes.length === 0;
    clearPaintButton.disabled = paintMarks.length === 0;
}

function mergePaintMarkBatch(marks) {
    const parentGroups = new Map();
    for (const mark of marks) {
        const material = mark.material;
        const key = [
            material.map?.uuid ?? '',
            material.color.getHexString(),
            material.opacity,
            material.side,
            material.depthWrite,
            material.polygonOffsetFactor,
            mark.renderOrder,
        ].join(':');
        let materialGroups = parentGroups.get(mark.parent);
        if (!materialGroups) {
            materialGroups = new Map();
            parentGroups.set(mark.parent, materialGroups);
        }
        let group = materialGroups.get(key);
        if (!group) {
            group = [];
            materialGroups.set(key, group);
        }
        group.push(mark);
    }

    const mergedMarks = [];
    for (const [parent, materialGroups] of parentGroups) {
        for (const group of materialGroups.values()) {
            if (group.length === 1) {
                mergedMarks.push(group[0]);
                continue;
            }

            const geometry = mergeGeometries(group.map((mark) => mark.geometry), false);
            if (!geometry) {
                console.warn('Unable to batch a paint decal group; retaining the individual decals.');
                mergedMarks.push(...group);
                continue;
            }

            const material = group[0].material;
            const mergedMark = new THREE.Mesh(geometry, material);
            mergedMark.name = 'Paint stroke batch';
            mergedMark.userData.isPaintMark = true;
            mergedMark.userData.paintStampCount = group.reduce(
                (count, mark) => count + (mark.userData.paintStampCount ?? 1),
                0
            );
            mergedMark.renderOrder = group[0].renderOrder;
            parent.add(mergedMark);

            for (const mark of group) {
                mark.removeFromParent();
                mark.geometry.dispose();
                if (mark.material !== material) mark.material.dispose();
                const index = paintMarks.indexOf(mark);
                if (index !== -1) paintMarks.splice(index, 1);
            }

            paintMarks.push(mergedMark);
            mergedMarks.push(mergedMark);
        }
    }
    return mergedMarks;
}

function flushPendingPaintBatch() {
    if (!activePaintStroke || pendingPaintMarks.length === 0) return;

    const pending = pendingPaintMarks;
    pendingPaintMarks = [];
    const pendingSet = new Set(pending);
    activePaintStroke = activePaintStroke.filter((mark) => !pendingSet.has(mark));
    activePaintStroke.push(...mergePaintMarkBatch(pending));
}

function removePaintMark(mark) {
    mark.removeFromParent();
    mark.geometry.dispose();
    mark.material.dispose();
    paintDiagnostics.totalStamps -= mark.userData.paintStampCount ?? 1;
    const index = paintMarks.indexOf(mark);
    if (index !== -1) paintMarks.splice(index, 1);
}

function finishPaintStroke() {
    flushPendingPaintBatch();
    if (activePaintStroke && activePaintStroke.length) {
        paintStrokes.push(activePaintStroke);
        paintDiagnostics.lastStrokeStamps = activeStrokeStampCount;
        paintDiagnostics.lastStrokeMs = performance.now() - activeStrokeStartedAt;
    }
    activePaintStroke = null;
    pendingPaintMarks = [];
    activeStrokeStampCount = 0;
    activeStrokeStartedAt = 0;
    lastPaintPointer = null;

    if (paintPointerId !== null && renderer.domElement.hasPointerCapture(paintPointerId)) {
        renderer.domElement.releasePointerCapture(paintPointerId);
    }
    paintPointerId = null;
    updatePaintHistoryButtons();
}

function clearPaintMarks() {
    finishPaintStroke();
    for (const mark of [...paintMarks]) removePaintMark(mark);
    paintStrokes.length = 0;
    updatePaintHistoryButtons();
}

function undoPaintStroke() {
    finishPaintStroke();
    const stroke = paintStrokes.pop();
    if (stroke) {
        for (const mark of stroke) removePaintMark(mark);
    }
    updatePaintHistoryButtons();
}

function setPaintMode(enabled) {
    if (!currentModel || enabled === paintingEnabled) return;

    finishPaintStroke();
    paintingEnabled = enabled;
    paintModeButton.setAttribute('aria-pressed', String(enabled));
    paintModeButton.classList.toggle('is-active', enabled);
    viewport.classList.toggle('is-painting', enabled);
    paintPanel.hidden = !enabled;
    if (enabled) updateArmyPainterMatches(paintColorInput.value);
    if (!enabled) brushCursor.hidden = true;
    renderer.domElement.style.cursor = enabled ? 'none' : 'auto';
    transformControls.enabled = !enabled;
    controls.enabled = true;
    controls.mouseButtons = enabled
        ? {
            ...defaultMouseButtons,
            LEFT: undefined,
            MIDDLE: THREE.MOUSE.PAN,
            RIGHT: THREE.MOUSE.ROTATE,
        }
        : { ...defaultMouseButtons };
    moveButton.disabled = enabled;
    rotateButton.disabled = enabled || Boolean(selectedLight);
    resetModelButton.disabled = enabled || Boolean(selectedLight);
    modelTargetButton.disabled = enabled;
    addLightButton.disabled = enabled;
    stageHint.textContent = translate(enabled
        ? 'Left-drag paints · Right-drag orbits · Middle-drag pans'
        : 'Drag gizmo to transform · Drag background to orbit');
    if (enabled) {
        transformControls.detach();
        lightingPanel.hidden = true;
    } else if (selectedLight && addedLights.includes(selectedLight)) {
        selectLightTarget(selectedLight);
    } else {
        selectModelTarget();
    }
}

function findPaintIntersection(clientX, clientY) {
    if (!currentModel) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    paintPointer.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
    );
    currentModel.updateMatrixWorld(true);
    paintRaycaster.setFromCamera(paintPointer, camera);

    const hit = paintRaycaster.intersectObjects(paintTargets, false)[0];
    return hit && hit.face ? hit : null;
}

function getPaintTriangleGrid(geometry) {
    const cachedGrid = paintTriangleGrids.get(geometry);
    if (cachedGrid) return cachedGrid;

    const positions = geometry.getAttribute('position');
    if (!positions) return null;

    const index = geometry.index;
    const triangleCount = Math.floor((index ? index.count : positions.count) / 3);
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox;
    const dimensions = bounds.getSize(new THREE.Vector3());
    const divisions = 20;
    const cellSize = Math.max(dimensions.x, dimensions.y, dimensions.z) / divisions;
    if (!Number.isFinite(cellSize) || cellSize <= 0) return null;

    const cells = new Map();
    const broadTriangles = [];
    const localVertices = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const coordinate = (value, minimum) => THREE.MathUtils.clamp(
        Math.floor((value - minimum) / cellSize),
        0,
        divisions - 1
    );
    const cellKey = (x, y, z) => x * divisions * divisions + y * divisions + z;

    for (let triangle = 0; triangle < triangleCount; triangle += 1) {
        for (let corner = 0; corner < 3; corner += 1) {
            const offset = triangle * 3 + corner;
            const vertexIndex = index ? index.getX(offset) : offset;
            localVertices[corner].fromBufferAttribute(positions, vertexIndex);
        }

        const minX = coordinate(Math.min(
            localVertices[0].x, localVertices[1].x, localVertices[2].x
        ), bounds.min.x);
        const maxX = coordinate(Math.max(
            localVertices[0].x, localVertices[1].x, localVertices[2].x
        ), bounds.min.x);
        const minY = coordinate(Math.min(
            localVertices[0].y, localVertices[1].y, localVertices[2].y
        ), bounds.min.y);
        const maxY = coordinate(Math.max(
            localVertices[0].y, localVertices[1].y, localVertices[2].y
        ), bounds.min.y);
        const minZ = coordinate(Math.min(
            localVertices[0].z, localVertices[1].z, localVertices[2].z
        ), bounds.min.z);
        const maxZ = coordinate(Math.max(
            localVertices[0].z, localVertices[1].z, localVertices[2].z
        ), bounds.min.z);
        const coveredCellCount = (maxX - minX + 1)
            * (maxY - minY + 1)
            * (maxZ - minZ + 1);

        if (coveredCellCount > 100) {
            broadTriangles.push(triangle);
            continue;
        }

        for (let x = minX; x <= maxX; x += 1) {
            for (let y = minY; y <= maxY; y += 1) {
                for (let z = minZ; z <= maxZ; z += 1) {
                    const key = cellKey(x, y, z);
                    let cell = cells.get(key);
                    if (!cell) {
                        cell = [];
                        cells.set(key, cell);
                    }
                    cell.push(triangle);
                }
            }
        }
    }

    const grid = {
        positions,
        index,
        triangleCount,
        bounds,
        divisions,
        cellSize,
        cells,
        broadTriangles,
    };
    paintTriangleGrids.set(geometry, grid);
    return grid;
}

function getNearbyPaintTriangles(grid, matrixWorld, point, worldRadius) {
    const inverseMatrix = matrixWorld.clone().invert();
    const localPoint = point.clone().applyMatrix4(inverseMatrix);
    const localRadius = worldRadius * inverseMatrix.getMaxScaleOnAxis();
    const { bounds, cellSize, divisions } = grid;
    const coordinate = (value, minimum) => THREE.MathUtils.clamp(
        Math.floor((value - minimum) / cellSize),
        0,
        divisions - 1
    );
    const minX = coordinate(localPoint.x - localRadius, bounds.min.x);
    const maxX = coordinate(localPoint.x + localRadius, bounds.min.x);
    const minY = coordinate(localPoint.y - localRadius, bounds.min.y);
    const maxY = coordinate(localPoint.y + localRadius, bounds.min.y);
    const minZ = coordinate(localPoint.z - localRadius, bounds.min.z);
    const maxZ = coordinate(localPoint.z + localRadius, bounds.min.z);
    const cellKey = (x, y, z) => x * divisions * divisions + y * divisions + z;
    const candidates = new Set(grid.broadTriangles);

    for (let x = minX; x <= maxX; x += 1) {
        for (let y = minY; y <= maxY; y += 1) {
            for (let z = minZ; z <= maxZ; z += 1) {
                const cell = grid.cells.get(cellKey(x, y, z));
                if (cell) {
                    for (const triangle of cell) candidates.add(triangle);
                }
            }
        }
    }

    return candidates;
}

function createEdgeAwareDecalGeometry(mesh, point, orientation, normal, size) {
    const grid = getPaintTriangleGrid(mesh.geometry);
    if (!grid) return null;

    const filteredPositions = [];
    const localVertices = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const worldVertices = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const edgeA = new THREE.Vector3();
    const edgeB = new THREE.Vector3();
    const faceNormal = new THREE.Vector3();
    const centroid = new THREE.Vector3();
    const maxDistance = size * 0.75;
    const angle = 80 - Number(edgeProtectionInput.value) * 0.6;
    const minimumNormalDot = Math.cos(THREE.MathUtils.degToRad(angle));
    const candidates = getNearbyPaintTriangles(grid, mesh.matrixWorld, point, maxDistance);
    paintDiagnostics.lastCandidateTriangles = candidates.size;

    for (const triangle of candidates) {
        for (let corner = 0; corner < 3; corner += 1) {
            const offset = triangle * 3 + corner;
            const vertexIndex = grid.index ? grid.index.getX(offset) : offset;
            localVertices[corner].fromBufferAttribute(grid.positions, vertexIndex);
            worldVertices[corner].copy(localVertices[corner]).applyMatrix4(mesh.matrixWorld);
        }

        edgeA.subVectors(worldVertices[1], worldVertices[0]);
        edgeB.subVectors(worldVertices[2], worldVertices[0]);
        faceNormal.crossVectors(edgeA, edgeB);
        if (faceNormal.lengthSq() === 0) continue;
        faceNormal.normalize();
        if (faceNormal.dot(normal) < minimumNormalDot) continue;

        centroid.copy(worldVertices[0])
            .add(worldVertices[1])
            .add(worldVertices[2])
            .multiplyScalar(1 / 3);
        const triangleRadius = Math.max(
            centroid.distanceTo(worldVertices[0]),
            centroid.distanceTo(worldVertices[1]),
            centroid.distanceTo(worldVertices[2])
        );
        if (centroid.distanceTo(point) > maxDistance + triangleRadius) continue;

        for (const vertex of localVertices) {
            filteredPositions.push(vertex.x, vertex.y, vertex.z);
        }
    }

    if (filteredPositions.length === 0) return null;

    const filteredGeometry = new THREE.BufferGeometry();
    filteredGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(filteredPositions, 3)
    );
    const projectionMesh = new THREE.Mesh(filteredGeometry);
    projectionMesh.matrixWorld.copy(mesh.matrixWorld);

    let decalGeometry;
    try {
        decalGeometry = new DecalGeometry(
            projectionMesh,
            point,
            orientation,
            new THREE.Vector3(size, size, Math.max(size * 0.35, 0.01))
        );
    } finally {
        filteredGeometry.dispose();
    }

    decalGeometry.applyMatrix4(mesh.matrixWorld.clone().invert());
    return decalGeometry;
}

function addPaintMark(hit) {
    const hadPaintMarks = paintMarks.length > 0;
    const mesh = hit.object;
    mesh.updateWorldMatrix(true, false);
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
    const normal = hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();
    const orientation = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
    );
    const size = Number(brushSizeInput.value);
    const geometry = createEdgeAwareDecalGeometry(
        mesh,
        hit.point,
        orientation,
        normal,
        size
    );
    if (!geometry || geometry.getAttribute('position').count === 0) return;

    const style = paintStyleInput.value;
    const tintStrength = style === 'tint'
        ? Number(tintStrengthInput.value) / 100
        : 1;
    const washStrength = style === 'wash' ? 0.35 : 1;
    const material = new THREE.MeshBasicMaterial({
        color: getContrastedPaintColor(),
        map: getBrushTexture(brushHardnessInput.value, style),
        opacity: (Number(paintOpacityInput.value) / 100) * tintStrength * washStrength,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        side: THREE.DoubleSide,
    });
    const mark = new THREE.Mesh(geometry, material);
    mark.name = 'Paint stroke';
    mark.userData.isPaintMark = true;
    mark.userData.paintStampCount = 1;
    mark.renderOrder = 2;
    mesh.add(mark);

    paintMarks.push(mark);
    activePaintStroke.push(mark);
    pendingPaintMarks.push(mark);
    paintDiagnostics.totalStamps += 1;
    activeStrokeStampCount += 1;
    if (pendingPaintMarks.length >= 24) flushPendingPaintBatch();
    if (!hadPaintMarks) updatePaintHistoryButtons();
}

function paintAtScreenPoint(clientX, clientY) {
    const startedAt = performance.now();
    paintDiagnostics.lastCandidateTriangles = 0;
    const hit = findPaintIntersection(clientX, clientY);
    if (hit) addPaintMark(hit);
    paintDiagnostics.lastSampleMs = performance.now() - startedAt;
    return hit;
}

function updateBrushCursor(clientX, clientY, hitOrDistance = null) {
    const rect = renderer.domElement.getBoundingClientRect();
    const distance = typeof hitOrDistance === 'number'
        ? hitOrDistance
        : hitOrDistance
            ? camera.position.distanceTo(hitOrDistance.point)
            : camera.position.distanceTo(controls.target);
    const worldHeight = 2 * distance
        * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const diameter = THREE.MathUtils.clamp(
        (Number(brushSizeInput.value) * rect.height) / worldHeight,
        4,
        600
    );

    brushCursor.style.left = `${clientX - rect.left}px`;
    brushCursor.style.top = `${clientY - rect.top}px`;
    brushCursor.style.width = `${diameter}px`;
    brushCursor.style.height = `${diameter}px`;
    brushCursor.hidden = false;
    lastBrushCursor = { x: clientX, y: clientY, distance };
}

async function loadFiles(fileList) {
    const files = Array.from(fileList);
    const modelFile = files.find((file) => [
        'obj', 'stl', 'ply', 'gltf', 'glb', 'fbx', '3ds',
    ].includes(getExtension(file.name)));

    if (!modelFile) {
        setStatus('Choose an OBJ, STL, PLY, GLTF, GLB, FBX, or 3DS model.', true);
        return;
    }

    if (paintingEnabled) setPaintMode(false);
    loadButton.disabled = true;
    fileNameLabel.textContent = modelFile.name;
    setStatus('Preparing your model…');

    const { lookup, urls } = getFileLookup(files);
    const manager = createLoadingManager(lookup);

    let model = null;
    try {
        model = await parseModel(modelFile, files, manager);
        const dimensions = frameModel(model);
        setStatus('Building fast mesh picking data…');
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const accelerationStartedAt = performance.now();
        const preparedModel = prepareModelForInteraction(model);
        lastAccelerationBuildMs = performance.now() - accelerationStartedAt;

        if (currentModel) {
            clearPaintMarks();
            transformControls.detach();
            scene.remove(currentModel);
            disposeModel(currentModel);
        }
        for (const url of currentAssetUrls) URL.revokeObjectURL(url);

        currentModel = model;
        paintTargets = preparedModel.targets;
        currentModelTriangleCount = preparedModel.triangleCount;
        currentAssetUrls = urls;
        scene.add(currentModel);
        initialModelTransform = {
            position: currentModel.position.clone(),
            rotation: currentModel.rotation.clone(),
            scale: currentModel.scale.clone(),
        };
        modelTargetButton.disabled = false;
        addLightButton.disabled = false;
        paintModeButton.disabled = false;
        selectModelTarget();

        modelInfo.textContent = `${dimensions.x.toFixed(2)} × ${dimensions.y.toFixed(2)} × ${dimensions.z.toFixed(2)}`;
        setStatus('Model ready. Drag to orbit, scroll to zoom.');
    } catch (error) {
        if (model && model !== currentModel) disposeModel(model);
        for (const url of urls) URL.revokeObjectURL(url);
        console.error('Unable to load model:', error);
        setStatus(() => error instanceof Error
            ? `${translate('Model loading failed:')} ${translate(error.message)}`
            : translate('Unable to load this model.'), true);
    } finally {
        loadButton.disabled = false;
        fileInput.value = '';
    }
}

loadButton.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (event) => loadFiles(event.target.files));
referenceImageButton.addEventListener('click', () => referenceImageInput.click());
referenceImageInput.addEventListener('change', (event) => {
    loadReferenceImage(event.target.files[0]);
});
clearReferenceImageButton.addEventListener('click', clearReferenceImage);
referenceImageOpenButton.addEventListener('click', openReferenceImagePicker);
referenceImageLargeCanvas.addEventListener('click', sampleReferenceImageColor);
referenceImageDialogCloseButton.addEventListener('click', () => referenceImageDialog.close());
referenceImageDialog.addEventListener('close', () => {
    referenceImageLargeCanvas.width = 1;
    referenceImageLargeCanvas.height = 1;
});
referenceImageDialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    referenceImageDialog.close();
});
referenceImageDialog.addEventListener('click', (event) => {
    if (event.target === referenceImageDialog) referenceImageDialog.close();
});

resetButton.addEventListener('click', () => {
    if (currentModel) frameCamera(new THREE.Box3().setFromObject(currentModel));
    else {
        camera.position.set(4, 3, 6);
        controls.target.set(0, 0, 0);
        controls.update();
    }
});

defaultLightingButton.addEventListener('click', () => {
    setDefaultLightingEnabled(!defaultLightingEnabled);
});

paintModeButton.addEventListener('click', () => setPaintMode(!paintingEnabled));
paintColorInput.addEventListener('input', () => {
    updateColorHarmonyPalette(paintColorInput.value);
    updateArmyPainterMatches(paintColorInput.value);
});
armyPainterRangeFilter.addEventListener('change', () => {
    updateArmyPainterMatches(paintColorInput.value);
});
language = readPreference('form-viewer-language') === 'en' ? 'en' : 'es';
applyLanguage();
languageButton.addEventListener('click', () => {
    language = language === 'es' ? 'en' : 'es';
    savePreference('form-viewer-language', language);
    applyLanguage();
});
tutorialButton.addEventListener('click', openTutorial);
tutorialCloseButton.addEventListener('click', closeTutorial);
tutorialSkipButton.addEventListener('click', closeTutorial);
tutorialPreviousButton.addEventListener('click', () => {
    if (tutorialStepIndex === 0) return;
    tutorialStepIndex -= 1;
    renderTutorialStep();
});
tutorialNextButton.addEventListener('click', () => {
    if (tutorialStepIndex === tutorialSteps.length - 1) {
        closeTutorial();
        return;
    }
    tutorialStepIndex += 1;
    renderTutorialStep();
});
tutorialDialog.addEventListener('close', () => {
    savePreference('form-viewer-tutorial-seen', 'true');
});
tutorialDialog.addEventListener('click', (event) => {
    if (event.target === tutorialDialog) closeTutorial();
});
if (readPreference('form-viewer-tutorial-seen') !== 'true') {
    requestAnimationFrame(openTutorial);
}
performanceMonitorButton.addEventListener('click', () => {
    const visible = performancePanel.hidden;
    performancePanel.hidden = !visible;
    performanceMonitorButton.classList.toggle('is-active', visible);
    performanceMonitorButton.setAttribute('aria-expanded', String(visible));
    if (visible) {
        frameWindowStart = performance.now();
        framesInWindow = 0;
        lastMonitorUpdate = 0;
    }
});
paintStyleInput.addEventListener('change', () => {
    tintStrengthInput.disabled = paintStyleInput.value !== 'tint';
});
brushSizeInput.addEventListener('input', () => {
    brushSizeValue.textContent = Number(brushSizeInput.value).toFixed(2);
    if (lastBrushCursor) {
        updateBrushCursor(lastBrushCursor.x, lastBrushCursor.y, lastBrushCursor.distance);
    }
});
brushHardnessInput.addEventListener('input', () => {
    brushHardnessValue.textContent = `${brushHardnessInput.value}%`;
});
tintStrengthInput.addEventListener('input', () => {
    tintStrengthValue.textContent = `${tintStrengthInput.value}%`;
});
paintContrastInput.addEventListener('input', () => {
    paintContrastValue.textContent = `${paintContrastInput.value}%`;
});
paintOpacityInput.addEventListener('input', () => {
    paintOpacityValue.textContent = `${paintOpacityInput.value}%`;
});
edgeProtectionInput.addEventListener('input', () => {
    edgeProtectionValue.textContent = `${edgeProtectionInput.value}%`;
});
undoPaintButton.addEventListener('click', undoPaintStroke);
clearPaintButton.addEventListener('click', clearPaintMarks);
finishPaintButton.addEventListener('click', () => setPaintMode(false));

function getPaintSampleSpacing() {
    const diameter = Number.parseFloat(brushCursor.style.width);
    if (!Number.isFinite(diameter)) return 4;
    return Math.max(3, Math.min(8, diameter * 0.35));
}

function startPaintStroke(event) {
    event.preventDefault();
    paintPointerId = event.pointerId;
    lastPaintPointer = { x: event.clientX, y: event.clientY };
    activePaintStroke = [];
    pendingPaintMarks = [];
    activeStrokeStampCount = 0;
    activeStrokeStartedAt = performance.now();
    renderer.domElement.setPointerCapture(event.pointerId);
    const hit = paintAtScreenPoint(event.clientX, event.clientY);
    updateBrushCursor(event.clientX, event.clientY, hit);
}

function movePaintPointer(event) {
    if (event.pointerId !== paintPointerId || !lastPaintPointer) {
        const hit = findPaintIntersection(event.clientX, event.clientY);
        updateBrushCursor(event.clientX, event.clientY, hit);
        return;
    }

    event.preventDefault();
    const deltaX = event.clientX - lastPaintPointer.x;
    const deltaY = event.clientY - lastPaintPointer.y;
    const distance = Math.hypot(deltaX, deltaY);
    const spacing = getPaintSampleSpacing();
    if (distance < spacing) {
        updateBrushCursor(
            event.clientX,
            event.clientY,
            lastBrushCursor ? lastBrushCursor.distance : null
        );
        return;
    }

    const steps = Math.max(1, Math.ceil(distance / spacing));
    let hit = null;

    for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        hit = paintAtScreenPoint(
            lastPaintPointer.x + deltaX * progress,
            lastPaintPointer.y + deltaY * progress
        );
    }

    lastPaintPointer = { x: event.clientX, y: event.clientY };
    updateBrushCursor(event.clientX, event.clientY, hit);
}

renderer.domElement.addEventListener('pointerdown', (event) => {
    if (!paintingEnabled || event.pointerType !== 'touch') return;

    const hit = findPaintIntersection(event.clientX, event.clientY);
    if (!hit) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (paintPointerId !== null) return;
    startPaintStroke(event);
}, { capture: true });
renderer.domElement.addEventListener('pointermove', (event) => {
    if (!paintingEnabled || event.pointerType !== 'touch' || event.pointerId !== paintPointerId) return;

    event.stopImmediatePropagation();
    movePaintPointer(event);
}, { capture: true });

renderer.domElement.addEventListener('pointerdown', (event) => {
    if (!paintingEnabled || event.pointerType === 'touch' || event.button !== 0) return;
    startPaintStroke(event);
});
renderer.domElement.addEventListener('pointermove', (event) => {
    if (!paintingEnabled || event.pointerType === 'touch') return;
    movePaintPointer(event);
});
renderer.domElement.addEventListener('pointerleave', () => {
    if (paintingEnabled && paintPointerId === null) brushCursor.hidden = true;
});
renderer.domElement.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || event.pointerId !== paintPointerId) return;
    event.stopImmediatePropagation();
    finishPaintStroke();
}, { capture: true });
renderer.domElement.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' && event.pointerId === paintPointerId) finishPaintStroke();
});
renderer.domElement.addEventListener('pointercancel', (event) => {
    if (event.pointerType !== 'touch' || event.pointerId !== paintPointerId) return;
    event.stopImmediatePropagation();
    finishPaintStroke();
}, { capture: true });
renderer.domElement.addEventListener('pointercancel', (event) => {
    if (event.pointerType !== 'touch' && event.pointerId === paintPointerId) finishPaintStroke();
});
window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && paintingEnabled) setPaintMode(false);
});

function setTransformMode(mode) {
    transformControls.setMode(mode);
    moveButton.setAttribute('aria-pressed', String(mode === 'translate'));
    rotateButton.setAttribute('aria-pressed', String(mode === 'rotate'));
    moveButton.classList.toggle('is-active', mode === 'translate');
    rotateButton.classList.toggle('is-active', mode === 'rotate');
}

moveButton.addEventListener('click', () => setTransformMode('translate'));
rotateButton.addEventListener('click', () => setTransformMode('rotate'));
modelTargetButton.addEventListener('click', selectModelTarget);
addLightButton.addEventListener('click', addPointLight);
lightSelect.addEventListener('change', () => {
    const lightRecord = addedLights.find((record) => record.id === lightSelect.value);
    if (lightRecord) selectLightTarget(lightRecord);
});
removeLightButton.addEventListener('click', removeSelectedLight);
lightIntensityInput.addEventListener('input', () => {
    if (!selectedLight) return;
    selectedLight.light.intensity = Number(lightIntensityInput.value);
    lightIntensityValue.textContent = lightIntensityInput.value;
});
lightColorInput.addEventListener('input', () => {
    if (!selectedLight) return;
    selectedLight.light.color.set(lightColorInput.value);
    selectedLight.helper.update();
});
for (const [axis, input] of Object.entries(lightPositionInputs)) {
    input.addEventListener('input', () => {
        if (!selectedLight) return;
        const value = Number(input.value);
        if (!Number.isFinite(value)) return;
        selectedLight.light.position[axis] = value;
        selectedLight.helper.update();
    });
}
transformControls.addEventListener('objectChange', () => {
    updateLightControls();
    if (selectedLight) selectedLight.helper.update();
});
resetModelButton.addEventListener('click', () => {
    if (!currentModel || !initialModelTransform || selectedLight) return;
    currentModel.position.copy(initialModelTransform.position);
    currentModel.rotation.copy(initialModelTransform.rotation);
    currentModel.scale.copy(initialModelTransform.scale);
});

for (const eventName of ['dragenter', 'dragover']) {
    dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.add('is-dragging');
    });
}

for (const eventName of ['dragleave', 'drop']) {
    dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.remove('is-dragging');
    });
}

dropZone.addEventListener('drop', (event) => {
    if (event.dataTransfer.files.length) loadFiles(event.dataTransfer.files);
});

const resizeObserver = new ResizeObserver(resizeViewer);
resizeObserver.observe(viewport);
resizeViewer();

function updatePerformanceMonitor(now) {
    if (performancePanel.hidden || now - lastMonitorUpdate < 400) return;

    const elapsed = now - frameWindowStart;
    const fps = elapsed > 0 ? (framesInWindow * 1000) / elapsed : 0;
    const info = renderer.info;
    const memory = performance.memory;
    performanceMetrics.fps.textContent = fps.toFixed(0);
    performanceMetrics.frame.textContent = `${lastFrameDuration.toFixed(1)} ms`;
    performanceMetrics.render.textContent = `${lastRenderDuration.toFixed(1)} ms`;
    performanceMetrics.calls.textContent = info.render.calls.toLocaleString();
    performanceMetrics.triangles.textContent = info.render.triangles.toLocaleString();
    performanceMetrics.modelTriangles.textContent = currentModelTriangleCount.toLocaleString();
    performanceMetrics.resources.textContent =
        `${info.memory.geometries} / ${info.memory.textures}`;
    performanceMetrics.paint.textContent =
        `${paintMarks.length} / ${paintDiagnostics.totalStamps}`;
    performanceMetrics.paintSample.textContent = `${paintDiagnostics.lastSampleMs.toFixed(1)} ms`;
    performanceMetrics.lastStroke.textContent =
        `${paintDiagnostics.lastStrokeMs.toFixed(0)} ms / ${paintDiagnostics.lastStrokeStamps} ${language === 'es' ? 'marcas' : 'stamps'}`;
    performanceMetrics.paintCandidates.textContent =
        paintDiagnostics.lastCandidateTriangles.toLocaleString();
    performanceMetrics.acceleration.textContent = currentModel
        ? `${lastAccelerationBuildMs.toFixed(0)} ms`
        : '—';
    performanceMetrics.memory.textContent = memory
        ? `${(memory.usedJSHeapSize / 1048576).toFixed(0)} / ${(memory.jsHeapSizeLimit / 1048576).toFixed(0)} MB`
        : translate('Not exposed');

    frameWindowStart = now;
    framesInWindow = 0;
    lastMonitorUpdate = now;
}

renderer.setAnimationLoop(() => {
    const now = performance.now();
    lastFrameDuration = previousFrameTime ? now - previousFrameTime : 0;
    previousFrameTime = now;
    framesInWindow += 1;
    controls.update();
    const renderStartedAt = performance.now();
    renderer.render(scene, camera);
    lastRenderDuration = performance.now() - renderStartedAt;
    updatePerformanceMonitor(now);
});
