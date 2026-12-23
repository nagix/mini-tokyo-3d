uniform float zoom;
uniform float cameraZ;
uniform float modelScale;
uniform sampler2D textureData0;
uniform sampler2D textureData1;
uniform sampler2D textureBone;
uniform float frame;
uniform float idleFrame;
uniform int frameCount;
uniform int idleFrameCount;
uniform highp usampler2D textureObject0;
uniform int timeOffset;

attribute int instanceID;
attribute float reverse;
attribute vec4 skinIndex;
attribute vec4 skinWeight;

float getScale( float zoom, float modelScale) {
    return pow( 2.0, 14.0 - clamp( zoom, 13.0, 19.0 ) ) * modelScale * 100.0;
}

mat3 rotateX( float angle ) {
    float s = sin( angle );
    float c = cos( angle );
    return mat3(
        1.0, 0.0, 0.0,
        0.0, c, s,
        0.0, -s, c
    );
}

mat3 rotateZ( float angle ) {
    float s = sin( angle );
    float c = cos( angle );
    return mat3(
        c, s, 0.0,
        -s, c, 0.0,
        0.0, 0.0, 1.0
    );
}

mat4 fetchBone( int bone, int row ) {
    return mat4(
        texelFetch( textureBone, ivec2( bone * 4, row ), 0 ),
        texelFetch( textureBone, ivec2( bone * 4 + 1, row ), 0 ),
        texelFetch( textureBone, ivec2( bone * 4 + 2, row ), 0 ),
        texelFetch( textureBone, ivec2( bone * 4 + 3, row ), 0 )
    );
}

// 0 while stopping, 1 while running, fading around departure and arrival
float getMotion() {
    int width = textureSize( textureObject0, 0 ).x;
    int index = instanceID * 2;
    int startTime = int( texelFetch( textureObject0, ivec2( index % width, index / width ), 0 ).w );
    index++;
    int endTime = int( texelFetch( textureObject0, ivec2( index % width, index / width ), 0 ).x );
    return smoothstep( 0.0, 500.0, float( timeOffset - startTime ) ) * smoothstep( 0.0, 500.0, float( endTime - timeOffset ) );
}

mat4 fetchClip( int bone, int start, int count, float time ) {
    int row0 = int( time ) % count;
    int row1 = ( row0 + 1 ) % count;
    float a = fract( time );
    return fetchBone( bone, start + row0 ) * ( 1.0 - a ) + fetchBone( bone, start + row1 ) * a;
}

mat4 getSkinMatrix() {
    float motion = getMotion();
    mat4 result = mat4( 0.0 );

    for ( int i = 0; i < 4; i++ ) {
        float weight = skinWeight[i];
        if ( weight > 0.0 ) {
            int bone = int( skinIndex[i] );
            if ( motion > 0.0 ) {
                result += fetchClip( bone, 0, frameCount, frame ) * ( weight * motion );
            }
            if ( motion < 1.0 ) {
                result += fetchClip( bone, frameCount, idleFrameCount, idleFrame ) * ( weight * ( 1.0 - motion ) );
            }
        }
    }
    return result;
}
