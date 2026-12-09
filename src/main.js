// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants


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