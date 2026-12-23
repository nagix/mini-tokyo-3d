import {CustomBlending, InstancedBufferAttribute, MaxEquation, Mesh, MeshLambertMaterial, OneFactor, ShaderMaterial} from 'three';
import {blink} from '../helpers/helpers';
import InstancedGeometry from './instanced-geometry.js';
import modelCommonVertexShaderChunk from './model-common-vertex.glsl';
import modelVertexShaderChunk from './model-vertex.glsl';
import outlineFragmentShader from './outline-fragment.glsl';
import pickingFragmentShader from './picking-fragment.glsl';

const createPickingShader = () => `
${modelCommonVertexShaderChunk}
varying vec3 vIdColor;

void main() {
    ${modelVertexShaderChunk}
    gl_Position = projectionMatrix * modelViewMatrix * vec4( transformed, 1.0 );
    gl_Position.z -= float( instanceID % 256 ) * 2e-7 * gl_Position.w;
    vIdColor = vec3( ivec3( instanceID / 65536 % 256, instanceID / 256 % 256, instanceID % 256 ) ) / 256.0 + 0.5 / 256.0;
}
`;

const createOutlineShader = () => `
${modelCommonVertexShaderChunk}
uniform int marked;
uniform int tracked;
uniform float intensity;
varying float vInstanceOpacity;

void main() {
    ${modelVertexShaderChunk}
    gl_Position = projectionMatrix * modelViewMatrix * vec4( transformed, 1.0 );
    gl_Position.z -= float( instanceID % 256 ) * 2e-7 * gl_Position.w;
    vInstanceOpacity = instanceID == marked ? 1.0 : instanceID == tracked ? intensity : 0.0;
}
`;

export default class {

    constructor({geometry: baseGeometry, boneTexture, frameCount, idleFrameCount, fps}, count, parameters) {
        const me = this;

        me.fps = fps;
        me.boneTexture = boneTexture;

        const uniforms = me.uniforms = {
            zoom: {value: parameters.zoom},
            cameraZ: {value: parameters.cameraZ},
            modelScale: {value: parameters.modelScale},
            textureData0: {value: null},
            textureData1: {value: null},
            textureBone: {value: boneTexture},
            frame: {value: 0},
            idleFrame: {value: 0},
            frameCount: {value: frameCount},
            idleFrameCount: {value: idleFrameCount},
            textureObject0: {value: null},
            timeOffset: {value: 0},
            textureColor: {value: null}
        };

        const createGeometry = capacity => {
            const geometry = new InstancedGeometry(baseGeometry, capacity);

            geometry.setAttribute('reverse', new InstancedBufferAttribute(new Float32Array(capacity), 1));
            return geometry;
        };

        const createMesh = (geometry, material) => {
            const mesh = new Mesh(geometry, material);

            mesh.updateMatrix();
            mesh.matrixAutoUpdate = false;
            mesh.frustumCulled = false;
            return mesh;
        };

        const geometry = me.geometry = createGeometry(count);
        const material = me.material = new MeshLambertMaterial({
            transparent: true,
            vertexColors: true
        });

        material.onBeforeCompile = shader => {
            Object.assign(shader.uniforms, uniforms);
            shader.vertexShader = shader.vertexShader
                .replace('#include <common>', `#include <common>\nvarying float vInstanceOpacity;\nuniform sampler2D textureColor;\nattribute float livery;\n${modelCommonVertexShaderChunk}`)
                .replace('#include <beginnormal_vertex>', `${modelVertexShaderChunk}`)
                .replace('#include <begin_vertex>', '')
                .replace('#include <project_vertex>', `
                    vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
                    gl_Position = projectionMatrix * mvPosition;
                    gl_Position.z -= float( instanceID % 256 ) * 2e-7 * gl_Position.w;
                    vInstanceOpacity = data1.w;
                    if ( livery > 0.5 ) {
                        int colorWidth = textureSize( textureColor, 0 ).x;
                        int colorIndex = int( data0.w ) * 4;
                        int index = colorIndex + int( livery + 0.5 ) - 1;
                        vec3 lineColor = texelFetch( textureColor, ivec2( index % colorWidth, index / colorWidth ), 0 ).rgb;
                        // Green means that no color is specified for the front and back
                        if ( lineColor == vec3( 0.0, 1.0, 0.0 ) ) {
                            lineColor = texelFetch( textureColor, ivec2( colorIndex % colorWidth, colorIndex / colorWidth ), 0 ).rgb;
                        }
                        vColor.rgb *= mix( lineColor / 12.92, pow( ( lineColor + 0.055 ) / 1.055, vec3( 2.4 ) ), step( 0.04045, lineColor ) );
                    }
                `);
            shader.fragmentShader = shader.fragmentShader
                .replace('#include <common>', '#include <common>\nvarying float vInstanceOpacity;')
                .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, vInstanceOpacity );');
        };
        material.customProgramCacheKey = () => 'MODEL';

        me.mesh = createMesh(geometry, material);

        me.pickingMaterial = new ShaderMaterial({
            uniforms,
            vertexShader: createPickingShader(),
            fragmentShader: pickingFragmentShader
        });
        me.pickingMesh = createMesh(geometry, me.pickingMaterial);

        me.outlineGeometry = createGeometry(2);
        me.outlineMaterial = new ShaderMaterial({
            uniforms: Object.assign({}, uniforms, {
                marked: {value: -1},
                tracked: {value: -1},
                intensity: {value: 0}
            }),
            vertexShader: createOutlineShader(),
            fragmentShader: outlineFragmentShader,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            blending: CustomBlending,
            blendEquation: MaxEquation,
            blendSrc: OneFactor,
            blendDst: OneFactor
        });
        me.outlineMesh = createMesh(me.outlineGeometry, me.outlineMaterial);

        baseGeometry.dispose();
    }

    getMesh() {
        return this.mesh;
    }

    getPickingMesh() {
        return this.pickingMesh;
    }

    getOutlineMesh() {
        return this.outlineMesh;
    }

    refreshCameraParams(params) {
        const uniforms = this.uniforms;

        uniforms.zoom.value = params.zoom;
        uniforms.cameraZ.value = params.cameraZ;
    }

    setTextures(textures, objectTexture, timeOffset) {
        const me = this,
            {uniforms} = me,
            frame = performance.now() / 1000 * me.fps;

        uniforms.textureData0.value = textures[0];
        uniforms.textureData1.value = textures[1];
        uniforms.textureColor.value = textures[2];
        uniforms.textureObject0.value = objectTexture;
        uniforms.timeOffset.value = timeOffset;
        uniforms.frame.value = frame % uniforms.frameCount.value;
        uniforms.idleFrame.value = frame % uniforms.idleFrameCount.value;

        me.outlineMaterial.uniforms.intensity.value = blink();
    }

    setInstanceIDs(ids, isReverse) {
        const me = this;

        for (const [geometry, list] of [[me.geometry, ids.body], [me.outlineGeometry, ids.outline]]) {
            const attribute = geometry.getAttribute('reverse');

            attribute.array.set(list.map(id => Number(isReverse(id))));
            attribute.needsUpdate = true;
            geometry.setInstanceIDs(list);
        }
    }

    setMarkedInstanceID(id) {
        this.outlineMaterial.uniforms.marked.value = id;
    }

    setTrackedInstanceID(id) {
        this.outlineMaterial.uniforms.tracked.value = id;
    }

    dispose() {
        const me = this;

        me.geometry.dispose();
        me.material.dispose();
        me.pickingMaterial.dispose();
        me.outlineGeometry.dispose();
        me.outlineMaterial.dispose();
        me.boneTexture.dispose();
    }

}
