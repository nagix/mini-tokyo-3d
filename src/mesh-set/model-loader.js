import {AnimationMixer, BufferAttribute, BufferGeometry, Color, DataTexture, Euler, FloatType, MathUtils, Matrix4, RGBAFormat} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

const FPS = 30;

// glTF (+Y up, +Z forward) to the model space of the cars (+Z up, +Y forward)
const AXES = new Matrix4().set(
    -1, 0, 0, 0,
    0, 0, 1, 0,
    0, 1, 0, 0,
    0, 0, 0, 1
);

/**
 * Loads a glTF model and converts it into a single geometry plus a texture of
 * bone matrices for every animation frame. Skinned and node animations are both
 * supported. Only material colors and vertex colors are used. Parts with a
 * material named 'livery0' to 'livery3' are painted in the train colors (the
 * three bands, and the front and back), with their vertex colors as shades.
 * @param {Object} model - Model parameters
 * @param {string} model.url - URL of the glTF file
 * @param {number} [model.scale] - Size of 1m of the model relative to the car size
 * @param {Array<number>} [model.rotation] - Rotation in degrees in the glTF coordinates
 * @param {Array<number>} [model.offset] - Offset in meters in the glTF coordinates
 * @returns {Promise} Promise that resolves to the geometry and the bone texture
 */
export default async function({url, scale = 1, rotation = [0, 0, 0], offset = [0, 0, 0]}) {
    const {scene, animations} = await new GLTFLoader().loadAsync(url),
        meshes = [];

    scene.traverse(object => {
        if (object.isMesh) {
            meshes.push(object);
        }
    });

    const attributes = {position: [], normal: [], color: [], skinIndex: [], skinWeight: [], livery: []},
        indices = [];
    let vertexCount = 0,
        boneCount = 0;

    for (const mesh of meshes) {
        const {geometry, material, isSkinnedMesh} = mesh,
            {position, color, skinIndex, skinWeight} = geometry.attributes,
            normal = geometry.attributes.normal || (geometry.computeVertexNormals(), geometry.attributes.normal),
            livery = /^livery[0-3]$/.test(material.name) ? Number(material.name.slice(-1)) + 1 : 0,
            baseColor = (!livery && material.color) || new Color(1, 1, 1),
            index = geometry.index;

        for (let i = 0; i < position.count; i++) {
            attributes.livery.push(livery);
            attributes.position.push(position.getX(i), position.getY(i), position.getZ(i));
            attributes.normal.push(normal.getX(i), normal.getY(i), normal.getZ(i));
            attributes.color.push(
                baseColor.r * (color ? color.getX(i) : 1),
                baseColor.g * (color ? color.getY(i) : 1),
                baseColor.b * (color ? color.getZ(i) : 1)
            );
            if (isSkinnedMesh) {
                attributes.skinIndex.push(boneCount + skinIndex.getX(i), boneCount + skinIndex.getY(i), boneCount + skinIndex.getZ(i), boneCount + skinIndex.getW(i));
                attributes.skinWeight.push(skinWeight.getX(i), skinWeight.getY(i), skinWeight.getZ(i), skinWeight.getW(i));
            } else {
                attributes.skinIndex.push(boneCount, 0, 0, 0);
                attributes.skinWeight.push(1, 0, 0, 0);
            }
        }
        for (let i = 0, ilen = index ? index.count : position.count; i < ilen; i++) {
            indices.push(vertexCount + (index ? index.getX(i) : i));
        }
        vertexCount += position.count;
        boneCount += isSkinnedMesh ? mesh.skeleton.bones.length : 1;
    }

    // The clip named 'idle' is played while the train stops. Without it, the
    // first frame of the main animation is used.
    const mixer = new AnimationMixer(scene),
        idleClip = animations.find(({name}) => name === 'idle'),
        clip = animations.find(animation => animation !== idleClip) || idleClip,
        getFrameCount = target => Math.max(Math.round((target ? target.duration : 0) * FPS), 1),
        frameCount = getFrameCount(clip),
        idleFrameCount = getFrameCount(idleClip),
        data = new Float32Array(boneCount * 16 * (frameCount + idleFrameCount)),
        base = AXES.clone()
            .multiply(new Matrix4().makeScale(scale, scale, scale))
            .multiply(new Matrix4().makeTranslation(...offset))
            .multiply(new Matrix4().makeRotationFromEuler(new Euler(...rotation.map(MathUtils.degToRad)))),
        matrix = new Matrix4();
    let pointer = 0;

    const bake = (target, count) => {
        mixer.stopAllAction();
        if (target) {
            mixer.clipAction(target).play();
        }
        for (let frame = 0; frame < count; frame++) {
            mixer.setTime(frame / FPS);
            scene.updateMatrixWorld(true);
            for (const mesh of meshes) {
                if (mesh.isSkinnedMesh) {
                    const {bones, boneInverses} = mesh.skeleton;

                    for (let i = 0; i < bones.length; i++) {
                        matrix.multiplyMatrices(base, bones[i].matrixWorld).multiply(boneInverses[i]).multiply(mesh.bindMatrix);
                        matrix.toArray(data, pointer);
                        pointer += 16;
                    }
                } else {
                    matrix.multiplyMatrices(base, mesh.matrixWorld).toArray(data, pointer);
                    pointer += 16;
                }
            }
        }
    };

    bake(clip, frameCount);
    bake(idleClip || clip, idleFrameCount);

    for (const mesh of meshes) {
        mesh.geometry.dispose();
        mesh.material.dispose();
    }

    const geometry = new BufferGeometry();

    geometry.setIndex(indices);
    for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3], ['skinIndex', 4], ['skinWeight', 4], ['livery', 1]]) {
        geometry.setAttribute(name, new BufferAttribute(new Float32Array(attributes[name]), size));
    }

    const boneTexture = new DataTexture(data, boneCount * 4, frameCount + idleFrameCount, RGBAFormat, FloatType);

    boneTexture.needsUpdate = true;

    return {geometry, boneTexture, frameCount, idleFrameCount, fps: FPS};
}
