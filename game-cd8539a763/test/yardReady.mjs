// The range behind the lodge uses the raid's own programs, and a driver needs some seconds for them. Drawing it before
// they are ready once froze the whole page for ten seconds. The page has to wait without standing still.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = (f) => readFileSync(new URL(`../client/render/${f}`, import.meta.url), 'utf8');
const shelter = src('shelter.js'), course = src('campCourse.js');
const ask = shelter.indexOf('course=prepareYard('), wait = shelter.indexOf('await course.ready'), draw = shelter.indexOf('plates=renderYard(');
assert(ask > 0 && ask < wait && wait < draw, 'the yard is drawn only after its programs are ready');
const prepare = course.slice(course.indexOf('export function prepareYard'), course.indexOf('export function renderYard'));
assert.equal(prepare.split('compileAsync(').length - 1, 2, 'with shadows, and the single stands without');
assert(!/gl\.render\(/.test(prepare), 'preparing draws nothing');
assert(/finally\{loan\.restore\(\);\}/.test(prepare), 'and gives back what it borrowed from the raid');
console.log('the yard is prepared without holding up the page');
