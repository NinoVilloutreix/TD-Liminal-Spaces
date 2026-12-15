// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants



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
