int width = textureSize( textureData0, 0 ).x;
ivec2 reference = ivec2( instanceID % width, instanceID / width );
vec4 data0 = texelFetch( textureData0, reference, 0 );
vec4 data1 = texelFetch( textureData1, reference, 0 );
vec3 translation = data0.xyz;
float rotationX = data1.y;
float rotationZ = data1.x;

float zoom0 = zoom + log2( cameraZ / abs( cameraZ - translation.z ) );
float scale0 = getScale( zoom0, modelScale );

mat4 skin = getSkinMatrix();
mat3 heading = rotateZ( rotationZ ) * rotateX( rotationX ) * rotateZ( reverse * 3.141592653589793 );
vec3 transformed = heading * ( skin * vec4( position, 1.0 ) ).xyz * scale0 + translation;
vec3 objectNormal = heading * normalize( mat3( skin ) * normal );
