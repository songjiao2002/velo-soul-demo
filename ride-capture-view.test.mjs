import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRideCaptureView} from './public/ride-capture-view.mjs';

function fixture() {
  const rect = {x:0, y:0, width:412, height:892};
  const cameraView = {};
  const scene = soul => ({
    isConnected:true, dataset:{sceneMode:'camera'},
    getClientRects:() => [rect], getBoundingClientRect:() => rect, checkVisibility:() => true,
    querySelectorAll:() => [], querySelector(selector) {
      if (selector === '#cameraView') return cameraView;
      if (selector === '#soulOverlay') return {getClientRects:() => [],querySelector:() => ({dataset:{soul}})};
      if (selector === '#soulOverlay [data-soul]') return {dataset:{soul}};
      return null;
    }
  });
  let root = scene('bori'), next;
  const track = Object.assign(new EventTarget(), {stops:0,stop() { this.stops++; }});
  const stream = {getTracks:() => [track], getVideoTracks:() => [track]};
  const ctx = Object.fromEntries(['setTransform','fillRect','save','beginPath','rect','clip','restore'].map(k => [k,() => {}]));
  const canvas = {getContext:() => ctx, captureStream:() => stream};
  const document = Object.assign(new EventTarget(), {createElement:() => canvas, querySelector:() => root, querySelectorAll:() => []});
  const window = Object.assign(new EventTarget(), {
    Event, getComputedStyle:() => ({backgroundColor:'#fff'}), requestAnimationFrame(callback) { next = callback; return 123; },
    cancelAnimationFrame() { next = undefined; }
  });
  return {track,canvas,window,document,frame:() => next,
    navigate(soul) { root.isConnected = false; root = soul ? scene(soul) : null; document.dispatchEvent(new Event('velo:screen')); }
  };
}

test('same-companion presentation changes retain the capture; leaving ends it and releases its track once', () => {
  const f=fixture(), capture=createRideCaptureView(f);
  let ended=0; f.track.addEventListener('ended', () => { ended++; });
  assert.deepEqual([f.canvas.width,f.canvas.height],[592,1280]);
  f.navigate('bori'); f.frame()(100);
  assert.equal(f.track.stops,0);
  f.navigate('lumi');
  assert.equal(ended,1);
  assert.equal(f.frame(),undefined);
  capture.stop(); assert.equal(f.track.stops,1);
});

test('pagehide and explicit stop can both occur', () => {
  const f=fixture(), capture=createRideCaptureView(f);
  f.window.dispatchEvent(new Event('pagehide')); capture.stop();
  assert.equal(f.track.stops,1); assert.equal(f.frame(),undefined);
});

test('a missing browser recording API fails before allocating a running frame', () => {
  const f=fixture(); delete f.canvas.captureStream;
  assert.throws(() => createRideCaptureView(f), {name:'NotSupportedError'});
  assert.equal(f.frame(),undefined);
});
