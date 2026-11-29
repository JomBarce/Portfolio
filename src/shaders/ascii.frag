uniform sampler2D uAsciiTexture;
uniform sampler2D uTexture;
uniform float uAsciiLength;
uniform vec3 uPalette[5];
uniform float uTime;
uniform float uIsLight;

varying vec2 vPixelUV;
varying vec2 vQuadUV;
varying float vRandom;

void main() {
    // Distortion Logic
    vec2 uvDistort = vPixelUV + vec2(sin(vPixelUV.y * 5.0 + uTime), 0.0) * 0.01;

    // Source texture brightness
    vec4 textureColor = texture2D(uTexture, uvDistort);
    float brightness = pow(textureColor.r, 0.9) + (vRandom * 0.02);
    float clampedBright = clamp(brightness, 0.0, 1.0);

    // Light mode density
    float portraitMask = smoothstep(0.04, 0.14, clampedBright);
    float invPortrait = 1.0 - clampedBright;
    float lightDensity = mix(0.06, pow(invPortrait, 0.45) * 0.92, portraitMask);
    float charBrightness = uIsLight > 0.5 ? lightDensity : brightness;

    // Get ASCII from brightness
    float asciiIndex = floor(clamp(charBrightness, 0.0, 0.99) * uAsciiLength);
    vec2 asciiUV = vec2(
        (vQuadUV.x / uAsciiLength) + (asciiIndex / uAsciiLength),
        vQuadUV.y
    );

    // Get color from brightness
    int paletteIndex = int(clamp(floor(brightness * 5.0), 0.0, 4.0));
    vec3 tintColor = uPalette[paletteIndex];
    vec3 invertedTint = vec3(1.0) - tintColor;

    // Glow Logic
    float glow = pow(brightness, 2.0) + sin(uTime * 2.0 + vRandom * 10.0) * 0.1;
    vec3 glowColor = tintColor * glow;

    // Glyph alpha
    vec4 baseAscii = texture2D(uAsciiTexture, asciiUV);
    float glyphAlpha = max(max(baseAscii.r, baseAscii.g), baseAscii.b);
    float alpha = smoothstep(0.05, 0.85, glyphAlpha) * baseAscii.a;

    vec2 dist = vPixelUV - 0.5;
    float vignette = 1.0 - dot(dist, dist) * 1.5;

    // Add Effects
    vec4 asciiColor = vec4(1.0);
    float phase = mod(uTime, 30.0);

    if (phase < 5.0) {
        asciiColor.rgb *= tintColor;
    } else if (phase < 10.0) {
        asciiColor.rgb += glowColor * 0.15;
    } else if (phase < 15.0) {
        asciiColor.rgb += glowColor * 0.15;
        asciiColor.rgb *= tintColor;
    } else if (phase < 20.0) {
        asciiColor.rgb = uIsLight > 0.5 ? tintColor : vec3(1.0);
    } else if (phase < 25.0) {
        asciiColor.rgb *= invertedTint;
    } else {
        asciiColor.rgb += (glow * invertedTint) * 0.3;
    }

    float scanline = sin(vPixelUV.y * 800.0) * 0.04;
    asciiColor.rgb -= scanline;

    // Final output
    if (uIsLight > 0.5) {
        float shadowToMid = smoothstep(0.15, 0.45, clampedBright);
        vec3 darkRichColor = pow(clamp(asciiColor.rgb, 0.0, 1.0), vec3(2.8)) * 0.65;
        vec3 charColor = mix(vec3(0.04), darkRichColor, shadowToMid);

        float highlightFade = mix(1.0, 0.45, smoothstep(0.82, 1.0, clampedBright));
        float softVignette = smoothstep(0.0, 0.55, 1.0 - dot(dist, dist) * 2.6);

        alpha = smoothstep(0.02, 0.55, glyphAlpha) * baseAscii.a;
        alpha *= highlightFade * softVignette;

        gl_FragColor = vec4(charColor, alpha);
    } else {
        asciiColor.rgb *= vignette;
        gl_FragColor = vec4(asciiColor.rgb, alpha);
    }
}
