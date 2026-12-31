/**
 * Nobody you have been shown may be hidden by the picture. Tree crowns, bridges, canopies and the telescope dome are drawn over
 * the heads of people the server says you can see, and used to open for you alone: a summer crown hid somebody completely.
 * Whatever comes between the camera and one of them opens round them. Only people already sent to you are in here, so it
 * tells nobody anything new.
 */
export const MOST_SHOWN = 8;
const CHEST = [0.35, 0.7, 1];

/** Fills `into` (a flat x, y, z, how open) with the nearest of them to the middle of the picture. Returns how many. */
export function apertures(people, middle, into) {
  const near = people.filter((p) => p.open > 0.01).sort((a, b) => Math.hypot(a.x - middle.x, a.z - middle.z) - Math.hypot(b.x - middle.x, b.z - middle.z)).slice(0, MOST_SHOWN);
  near.forEach((p, i) => { into[i * 4] = p.x; into[i * 4 + 1] = p.y + CHEST[p.stance ?? 2]; into[i * 4 + 2] = p.z; into[i * 4 + 3] = p.open; });
  return near.length;
}

/** The same in the shader: 1 where this pixel is in front of one of them. */
export const showing = /* glsl */`
uniform vec4 uShown[${MOST_SHOWN}]; uniform int uShownCount;
float showing(vec3 at) {
  vec3 ray = at - cameraPosition; float far = length(ray), open = 0.; ray /= far;
  for (int i = 0; i < ${MOST_SHOWN}; i++) {
    if (i >= uShownCount) break;
    vec3 to = uShown[i].xyz - cameraPosition; float along = dot(to, ray);
    if (far > along - .55) continue;
    open = max(open, uShown[i].w * (1. - smoothstep(1.05, 1.9, length(to - ray * along))));
  }
  return open;
}
`;
