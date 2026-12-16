// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

AFRAME.registerComponent("abribus", {
  schema: {
    interactive: { type: "boolean", default: false },
  },
  init() {
    const target = this.data.interactive
      ? `<a-entity scale="0.5 0.5 0.5" position="0.3 0.5 -0.5" rotation="90 45 0">
          <a-gltf-model id="target" class="target"
            sound="src: #eerie; autoplay: false; loop: false; positional: false; volume: 0.5"
            src="#book-glb"></a-gltf-model>
        </a-entity>`
      : "";
    const glassAttrs = this.data.interactive
      ? 'id="rGlass" sound="src: #air; autoplay: false; loop: false; positional: true; volume: 2; refDistance: 1"'
      : "";
    const neonSound = 'sound="src: #neon; autoplay: true; loop: true; volume: 2; positional: true; distanceModel: inverse; refDistance: 1; maxDistance: 20"';

    this.el.innerHTML = `
      <a-entity scale="0.5 0.5 0.5" position="0 -1.1 -0.6" rotation="0 -90 0">
        <a-gltf-model src="#bench-glb"></a-gltf-model>
      </a-entity>
      ${target}
      <a-entity position="2.125 0 1">
        <a-box position="0 0.375 0" scale="0.15 0.75 0.15" color="#001B2D"></a-box>
        <a-box position="0 1.25 0" scale="0.1 2.5 0.1" color="#001B2D"></a-box>
      </a-entity>
      <a-entity position="-2.125 0 1">
        <a-box position="0 0.375 0" scale="0.15 0.75 0.15" color="#001B2D"></a-box>
        <a-box position="0 1.25 0" scale="0.1 2.5 0.1" color="#001B2D"></a-box>
      </a-entity>
      <a-entity position="2.125 0 -1">
        <a-box position="0 0.375 0" scale="0.15 0.75 0.15" color="#001B2D"></a-box>
        <a-box position="0 1.25 0" scale="0.1 2.5 0.1" color="#001B2D"></a-box>
      </a-entity>
      <a-entity position="-2.125 0 -1">
        <a-box position="0 0.375 0" scale="0.15 0.75 0.15" color="#001B2D"></a-box>
        <a-box position="0 1.25 0" scale="0.1 2.5 0.1" color="#001B2D"></a-box>
      </a-entity>
      <a-box position="0 2.5 0" scale="4.5 0.25 2.5" color="#001B2D"></a-box>
      <a-box position="0 1.25 -1" scale="4.25 2.5 0.025"
        material="shader: flat; color: #006293; opacity: 0.3; transparent: true"></a-box>
      <a-box position="2.125 1.25 0" scale="0.025 2.5 2"
        material="shader: flat; color: #006293; opacity: 0.3; transparent: true" ${glassAttrs}></a-box>
      <a-box position="-2.125 1.25 0" scale="0.025 2.5 2"
        material="shader: flat; color: #006293; opacity: 0.3; transparent: true"></a-box>
      ${[-1.75, 1.75].map((x) => `
        <a-entity position="${x} 0 0.5">
          <a-light type="spot" color="#F9020B" intensity="10" angle="90" penumbra="0.2"
            position="0 2.375 0" rotation="-90 0 0" ${neonSound}></a-light>
          <a-cone material="color: #F9020B; emissive: #F9020B; emissiveIntensity: 10; transparent: true; depthWrite: false"
            radius-bottom="0.75" radius-top="0.1" scale="0.5 2.375 0.5"
            position="0 1.1875 0" opacity="0.35"></a-cone>
          <a-cylinder position="0 0 0" scale="0.375 0.01 0.375"
            material="color: #F9020B; emissive: #F9020B; emissiveIntensity: 2; opacity: 0.5; transparent: true"></a-cylinder>
          <a-cylinder position="0 2.375 0" scale="0.05 0.01 0.05"
            material="emissive: #FFFFFF; emissiveIntensity: 100"></a-cylinder>
        </a-entity>`).join("")}
    `;
  },
});



document.addEventListener("DOMContentLoaded", function () {

  const target = document.querySelector("#target")
  const rGlass = document.querySelector("#rGlass")
  let fogTransitionDone = false;
  // target.addEventListener("click", function () { document.querySelector("#scene").setAttribute("fog",{density:0.0125}) })
target.addEventListener("click", () => {
    if (fogTransitionDone) return;

    document.querySelector("#scene").emit("fogTransition");
    target.components.sound?.playSound();
    rGlass.components.sound?.playSound();


    fogTransitionDone = true;
  });
});



// placer dans main.js

// Remplace la couleur de tous les matériaux d'un modèle glTF (silhouette monochrome)
// S'appliquée une seule fois, au chargement du modèle.
// `color` : couleur de l'aplat ;
// `flat` : aplat sans ombrage ; `fog` : le brouillard affecte (true) ou non (false) le modèle.
AFRAME.registerComponent("tint", {
  schema: {
    color: { type: "color", default: "#62003A" },
    flat: { type: "boolean", default: false },
    fog: { type: "boolean", default: true },
  },
  init() {
    this.el.addEventListener("model-loaded", () => {
      const { color, flat, fog } = this.data;
      this.el.object3D.traverse((obj) => {
        if (!obj.isMesh) return;
        if (flat) {
          obj.material = new THREE.MeshBasicMaterial({ color, fog });
          return;
        }
        const materials = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        materials.forEach((material) => {
          material.color.set(color);
          material.fog = fog;
        });
      });
    });
  },
});

window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");

  bouton.addEventListener("click", () => {
    // Masquer l'écran d'accueil
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    // Réveiller le contexte audio et lancer le son ambiant
    const scene = document.querySelector("a-scene");

    if (scene?.audioListener?.context?.state === "suspended") {
      scene.audioListener.context.resume();
    }

    const ambiance = document.querySelector("#son-ambiance");
    const son = ambiance?.components?.sound;

    if (son) {
      son.playSound();
    }
  });
});
