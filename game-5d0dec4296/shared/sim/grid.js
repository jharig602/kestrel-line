import { visitPanels } from './panelRay.js';
import { bandAt } from '../world/border.js';
/**
 * The tile grid: the one representation of map geometry.
 *
 * Everything spatial goes through this file. Movement collision, vision (M2) and
 * ballistics (M3) all read the same Uint8Array of material ids, which is why a wall can
 * never be solid to a player and absent to a bullet. There is no second geometry
 * representation anywhere in this project - if you find yourself wanting one, add a
 * material instead.
 *
 * Coordinates: world space is metres, one tile is one metre, tile (0,0) covers the world
 * square from (0,0) to (1,1). Out of bounds reads as CONCRETE, so a map does not need a
 * border wall drawn to be sealed.
 */

import { MAT, LEGEND, isSolid, isOpaque } from './materials.js';
import { COLLIDE, RAY } from '../tuning.js';

export function makeGrid(w, h, fill = MAT.OPEN) {
  return { w, h, cells: new Uint8Array(w * h).fill(fill) };
}

/** Build a grid from an array of equal-length strings using the material LEGEND. */
export function gridFromAscii(rows) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const g = makeGrid(w, h);
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = x < row.length ? row[x] : '.';
      const m = LEGEND[ch];
      g.cells[y * w + x] = m === undefined ? MAT.CONCRETE : m;
    }
  }
  return g;
}

/** Material id at a tile. Out of bounds is solid concrete - maps are sealed by default. */
export function matAt(g, tx, ty) {
  if(g.border&&bandAt(g,tx,ty))return MAT.OPEN;
  if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return MAT.CONCRETE;
  return g.cells[ty * g.w + tx];
}

/** Material id at a world position. */
export function matAtWorld(g, x, y) {
  const u=Math.floor(x), v=Math.floor(y), mat=matAt(g,u,v);
  const parts=g.parts?.[v*g.w+u];
  if (parts && !parts.some(p=>x>=p.x0&&x<=p.x1&&y>=p.y0&&y<=p.y1)) return MAT.OPEN;
  return mat;
}

export function solidAt(g, tx, ty) { return isSolid(matAt(g, tx, ty)); }
export function opaqueAt(g, tx, ty) { return isOpaque(matAt(g, tx, ty)); }

// ---------------------------------------------------------------------------
// Raycasting
// ---------------------------------------------------------------------------

/**
 * Amanatides and Woo grid traversal. Walks every tile a ray passes through, in order,
 * calling visit(tx, ty, mat, dist, nx, ny). Return false from the visitor to stop.
 *
 * nx,ny is the face normal of the tile boundary that was crossed to enter the tile
 * (0,0 for the tile the ray starts in). Ricochets (M3) need it; vision does not.
 *
 * The direction does not need to be normalised, but dist is only in metres if it is.
 */
export function traverse(g, ox, oy, dx, dy, maxDist, visit) {
  let tx = Math.floor(ox);
  let ty = Math.floor(oy);



  const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
  const stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;

  // Distance along the ray between successive crossings of each axis of gridlines.
  const tDeltaX = stepX === 0 ? Infinity : Math.abs(1 / dx);
  const tDeltaY = stepY === 0 ? Infinity : Math.abs(1 / dy);

  // Distance along the ray to the first crossing of each axis.
  let tMaxX = stepX === 0 ? Infinity
    : (stepX > 0 ? (tx + 1 - ox) : (ox - tx)) * tDeltaX;
  let tMaxY = stepY === 0 ? Infinity
    : (stepY > 0 ? (ty + 1 - oy) : (oy - ty)) * tDeltaY;

  const enter=(dist,nx,ny)=>{
    const mat=matAt(g,tx,ty);
    const parts=mat && g.parts?.[ty*g.w+tx];
    if (!parts) return visit(tx,ty,mat,dist,nx,ny);
    return visitPanels(parts,tx,ty,mat,ox,oy,dx,dy,dist,Math.min(tMaxX,tMaxY,maxDist),nx,ny,visit);
  };
  if (enter(0,0,0)===false) return;
  for (let i = 0; i < RAY.MAX_STEPS; i++) {
    let dist, nx = 0, ny = 0;
    if (tMaxX < tMaxY) {
      tx += stepX; dist = tMaxX; tMaxX += tDeltaX; nx = -stepX;
    } else {
      ty += stepY; dist = tMaxY; tMaxY += tDeltaY; ny = -stepY;
    }
    if (dist > maxDist) return;
    if (enter(dist,nx,ny) === false) return;
  }
}

/**
 * Cast until blocks(mat) is true. Returns the hit, or a miss record at maxDist.
 *
 * blocks is the seam that lets sight and bullets share one traversal: pass isOpaque for
 * a line of sight, isSolid for a physical ray. Ballistics does not use this at all - it
 * uses traverse directly, because a bullet needs every tile, not the first one.
 */
export function castRay(g, ox, oy, dx, dy, maxDist = RAY.MAX_DIST, blocks = isSolid) {
  const out = { hit: false, tx: 0, ty: 0, mat: MAT.OPEN, dist: maxDist, nx: 0, ny: 0, x: 0, y: 0 };
  traverse(g, ox, oy, dx, dy, maxDist, (tx, ty, mat, dist, nx, ny) => {
    if (blocks(mat)) {
      out.hit = true; out.tx = tx; out.ty = ty; out.mat = mat;
      out.dist = dist; out.nx = nx; out.ny = ny;
      return false;
    }
    return true;
  });
  out.x = ox + dx * out.dist;
  out.y = oy + dy * out.dist;
  return out;
}

/** True when nothing opaque sits between the two points. The M2 vision primitive. */
export function lineOfSight(g, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const d = Math.hypot(dx, dy);
  if (d < 1e-9) return true;
  const r = castRay(g, ax, ay, dx / d, dy / d, d, isOpaque);
  return !r.hit;
}

// ---------------------------------------------------------------------------
// Circle collision
// ---------------------------------------------------------------------------

/**
 * Push a circle out of any solid tiles it overlaps and return the corrected position.
 *
 * Deliberately discrete rather than swept. That is only safe while one tick of movement
 * stays well under the body radius: at MOVE.SPEED_SPRINT and SIM.DT that is 0.17m against
 * a 0.35m radius, so there is a 2x margin. test/suites/movement.js asserts it, because
 * the day someone adds a vehicle or a sprint buff is the day bodies start tunnelling.
 */
export function resolveCircle(g, x, y, r, blocks = isSolid) {
  for (let pass = 0; pass < COLLIDE.PASSES; pass++) {
    let moved = false;
    const minX = Math.floor(x - r), maxX = Math.floor(x + r);
    const minY = Math.floor(y - r), maxY = Math.floor(y + r);

    for (let ty = minY; ty <= maxY; ty++) {
      for (let tx = minX; tx <= maxX; tx++) {
        const mat=matAt(g,tx,ty);
        if (!blocks(mat)) continue;
        if (mat===MAT.TREE && g.trunkRadius) {
          // The foliage extends across the tile. Slide along the round
          // trunk instead of catching on invisible square corners.
          const dx=x-tx-.5, dy=y-ty-.5, limit=r+g.trunkRadius;
          const square=dx*dx+dy*dy;
          if (square>=limit*limit) continue;
          const d=Math.sqrt(square), scale=(limit+COLLIDE.SKIN)/(d||1);
          x=tx+.5+(d?dx*scale:scale);
          y=ty+.5+dy*scale;
          moved=true;
          continue;
        }

        const parts=g.parts?.[ty*g.w+tx];
        for (let i=0;i<(parts?.length??1);i++) {
          const p=parts?.[i];
          const x0=p?p.x0:tx, x1=p?p.x1:tx+1, y0=p?p.y0:ty, y1=p?p.y1:ty+1;
          // Closest point on this solid rectangle to the circle centre.
          const cx = x < x0 ? x0 : x > x1 ? x1 : x;
          const cy = y < y0 ? y0 : y > y1 ? y1 : y;
          const ddx = x - cx, ddy = y - cy;
          const d2 = ddx * ddx + ddy * ddy;

          if (d2 > r * r) continue;

          if (d2 > COLLIDE.EPSILON) {
            const d = Math.sqrt(d2);
            const push = r - d + COLLIDE.SKIN;
            x += (ddx / d) * push;
            y += (ddy / d) * push;
          } else {
            // Centre is exactly inside the tile - eject along the shallowest axis.
            const left = x - x0, right = x1 - x;
            const up = y - y0, down = y1 - y;
            const m = Math.min(left, right, up, down);
            if (m === left) x = x0 - r - COLLIDE.SKIN;
            else if (m === right) x = x1 + r + COLLIDE.SKIN;
            else if (m === up) y = y0 - r - COLLIDE.SKIN;
            else y = y1 + r + COLLIDE.SKIN;
          }
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return [x, y];
}

/** True when a circle of radius r at (x,y) overlaps nothing solid. Spawn validation. */
export function circleFits(g, x, y, r) {
  const [nx, ny] = resolveCircle(g, x, y, r);
  return Math.abs(nx - x) < COLLIDE.SKIN * 2 && Math.abs(ny - y) < COLLIDE.SKIN * 2;
}
