/**
 * Nobody you have been shown may be hidden by the picture. Tree crowns, bridges, canopies and the telescope dome are drawn over
 * the heads of people the server says you can see, and used to open for you alone: a summer crown hid somebody completely.
 * Whatever comes between the camera and one of them opens round them. Only people already sent to you are in here, so it
 * tells nobody anything new.
 *
 * Containers, lorries and tall shelves are walls to walk round, but the lane behind them is open ground, and from up here it is out of
 * sight. There `over()` does the same, for whatever stands higher than their chest: a desk or a crate stays whole.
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
export const over = /* glsl */`
float over(vec3 at) {
  vec3 ray = at - cameraPosition; float far = length(ray), open = 0.; ray /= far;
  for (int i = 0; i < ${MOST_SHOWN}; i++) {
    if (i >= uShownCount) break;
    vec3 to = uShown[i].xyz - cameraPosition; float along = dot(to, ray);
    if (far > along - .3) continue;
    // As wide as a body and no wider, or a stove would fade because somebody stood beside it. The camera never turns, so x is across.
    vec3 off = to - ray * along; float body = length(vec2(off.x / .66, length(off.yz) / 1.05));
    open = max(open, uShown[i].w * smoothstep(.25, .5, at.y - uShown[i].y) * (1. - smoothstep(.95, 1.3, body)));
  }
  return open;
}
`;
