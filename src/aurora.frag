precision highp float;

uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;

float hash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031,.1030,.0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y)*h.z);
}

float glow(float d, float radius) {
    return exp(-abs(d) / radius);
}

// A bright grazing edge, an illuminated face and fine striations on its inside.
vec3 silk(float d, float width, vec3 base, vec3 edge, float phase) {
    float v = d / width;
    float band = smoothstep(-.04, .13, v) * exp(-max(v,0.0)*1.45);
    float grain = sin(phase + v*32.0 + sin(v*24.0))*.065 + .95;
    return base*(band*grain + .36*glow(v,.88))
        + edge*(.26*glow(v,.073) + .58*glow(v,.009) + .10*glow(v-.22,.012));
}

float dust(vec2 pos, float seed) {
    vec2 cell = floor(pos);
    float n = hash(cell + seed);
    vec2 offset = fract(pos) - .2 - .6*vec2(hash(cell), hash(cell-6.1));
    float d = length(offset);
    float light = .62 + .38*sin(time*1.4 + 78.0*n);
    return step(.74,n) * light * (glow(d,.022) + .09*glow(d,.10));
}

void main() {
    vec2 st = gl_FragCoord.xy / resolution;
    st.y = 1.0 - st.y;
    float side = smoothstep(.3,.7,st.x);
    float x = 1.0 - abs(st.x*2.0-1.0);
    float y = st.y;
    float t = time*.36 + 3.4*side;
    float drift = .022*sin(3.7*x+t) + pointer.y*.028 + pointer.x*(side-.5)*.04;
    vec3 blue = mix(vec3(.016,.30,.99),vec3(.47,.19,.98),side);
    vec3 frost = mix(vec3(.42,.88,1.),vec3(.84,.70,1.),side);
    vec3 haze = mix(vec3(.04,.14,.55),vec3(.30,.085,.62),side);
    float ripple = .13*sin(4.3*x-.3+drift*4.0);
    float mid = .31 + .44*x + ripple + drift + side*(.08-.12*x);
    float fold = .083*cos(5.8*x + .4*sin(t)) + .055*sin(4.3*x+2.1+t*.55);
    vec3 color = vec3(.013,.022,.048);
    color += haze*(.24*glow(y-mid,.26) + .13*glow(y-.18,.28))*(1.-.78*x);
    vec3 light = .46*silk(y-mid, .065+.09*x, blue, frost,t);
    light += .42*silk(mid+fold-y, .08+.055*cos(x*7.+t*.6), blue, frost,t+.1);
    light += .16*silk(y-mid+.125-.12*x+drift, .1, haze, blue, 3.1);
    light += .18*silk(mid-y+.135-.18*x+drift, .075, blue, frost,t);
    light += .095*silk(y-mid+.225-.155*x+drift*2.6, .11, blue, blue,t);
    light += .15*silk(mid-y+.38-.38*x, .19, haze, blue,t);
    float pass = .37 + .32*sin(t*1.22);
    light += frost * .35*glow(x-pass,.10) * glow(y-mid,.007);
    // Keep the text column quiet on portrait screens.
    float portrait = 1.0 - smoothstep(.67,1.12,resolution.x/resolution.y);
    light *= 1.0 - .66*portrait*smoothstep(.03,.36,x)*(1.0-smoothstep(.58,.75,y));
    color += light * (.5+.65*glow(x-.32,.28)) * (1.0-smoothstep(.45,1.,x));
    color += mix(blue,frost,.28)*.39*glow(y-.665,.07)*smoothstep(0.,.62,x);
    vec2 field = (st + .008*pointer)*vec2(resolution.x/resolution.y,1.);
    color += frost * (.54*dust(field*19.0+vec2(.012,-.062)*time,2.5)
                     + .28*dust(field*33.0+vec2(-.018,.051)*time,.8));
    color += (hash(gl_FragCoord.xy)-.5)*.022;
    gl_FragColor = vec4(color,1.);
}
