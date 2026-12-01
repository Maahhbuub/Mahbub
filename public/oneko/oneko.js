// oneko.js: https://github.com/adryd325/oneko.js (MIT)
// Behaviour follows the oneko used on ramx.in (the sleek-portfolio reference):
// drag the cat, hover or click it to make it scratch once, double-click it to sleep or wake, and it walks around [data-oneko-dodge] elements.
// Adapted for this site:
// - it walks to where you tap on touch screens, and can be dragged with a finger;
// - it keeps its position from page to page (sessionStorage) and its sleep state across visits (localStorage);
// - right-click it (or long-press it on a touch screen) to pick another pet. The page's picker
//   (src/components/PetPicker.astro) listens for `oneko:open-picker` and answers with `oneko:set-variant`.
//   By default the pet changes every day (the list in order); a pet the visitor picks is kept
//   for the rest of that day (localStorage). Variant sprites (dog, tora) come from
//   https://github.com/kyrie25/spicetify-oneko (MIT).

(function oneko() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('oneko')) return;

  const POSITION_KEY = 'oneko:position';
  const SLEEP_KEY = 'oneko:forceSleep';
  const VARIANT_KEY = 'oneko:variant';
  const LONG_PRESS_MS = 500;
  // Half the cat's width: enough that it never overlaps an obstacle, small enough to leave
  // a way past the hero name on narrow phones
  const DODGE_PADDING = 16;
  const DRAG_THRESHOLD = 5;
  const DOUBLE_CLICK_MS = 400;
  const nekoSpeed = 10;

  const nekoEl = document.createElement('div');

  let nekoPosX = 32;
  let nekoPosY = 32;
  let mousePosX = 0;
  let mousePosY = 0;

  let frameCount = 0;
  let idleTime = 0;
  let idleAnimation = null;
  let idleAnimationFrame = 0;

  // Which pets exist and where their sprites live come from the <script> tag (set in Base.astro)
  const curScript = document.currentScript;
  const spriteBase = (curScript && curScript.dataset.sprites) || '/oneko/';
  let variants = ['classic'];
  try {
    const list = JSON.parse((curScript && curScript.dataset.variants) || '[]');
    if (Array.isArray(list) && list.length) variants = list;
  } catch {}
  // Today's pet: the list in order, one per day, changing at the visitor's local midnight
  const now = new Date();
  const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  const dailyVariant = variants[dayNumber % variants.length];
  let variant = dailyVariant;

  let forceSleep = false;
  let grabbing = false;
  let grabStop = true;
  let nudge = false;

  const spriteSets = {
    idle: [[-3, -3]],
    alert: [[-7, -3]],
    scratchSelf: [
      [-5, 0],
      [-6, 0],
      [-7, 0],
    ],
    scratchWallN: [
      [0, 0],
      [0, -1],
    ],
    scratchWallS: [
      [-7, -1],
      [-6, -2],
    ],
    scratchWallE: [
      [-2, -2],
      [-2, -3],
    ],
    scratchWallW: [
      [-4, 0],
      [-4, -1],
    ],
    tired: [[-3, -2]],
    sleeping: [
      [-2, 0],
      [-2, -1],
    ],
    N: [
      [-1, -2],
      [-1, -3],
    ],
    NE: [
      [0, -2],
      [0, -3],
    ],
    E: [
      [-3, 0],
      [-3, -1],
    ],
    SE: [
      [-5, -1],
      [-5, -2],
    ],
    S: [
      [-6, -3],
      [-7, -2],
    ],
    SW: [
      [-5, -3],
      [-6, -1],
    ],
    W: [
      [-4, -2],
      [-4, -3],
    ],
    NW: [
      [-1, 0],
      [-1, -1],
    ],
  };

  // ---- storage ----

  function readStorage(storage, key) {
    try {
      return JSON.parse(storage.getItem(key));
    } catch {
      return null;
    }
  }

  function writeStorage(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function savePosition() {
    writeStorage(sessionStorage, POSITION_KEY, { x: nekoPosX, y: nekoPosY });
  }

  function restoreState() {
    const saved = readStorage(sessionStorage, POSITION_KEY);
    if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
      nekoPosX = saved.x;
      nekoPosY = saved.y;
    }
    clampPosition();
    forceSleep = readStorage(localStorage, SLEEP_KEY) === true;
    mousePosX = nekoPosX;
    mousePosY = nekoPosY;
    placeNeko();
  }

  // ---- obstacles: elements with [data-oneko-dodge]; the cat goes around them, never on top ----

  function getDodgeRects() {
    const rects = [];
    document.querySelectorAll('[data-oneko-dodge]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      rects.push({
        left: r.left - DODGE_PADDING,
        top: r.top - DODGE_PADDING,
        right: r.right + DODGE_PADDING,
        bottom: r.bottom + DODGE_PADDING,
      });
    });
    return rects;
  }

  function pointInRect(px, py, r) {
    return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
  }

  function nearestPointOnRectBoundary(px, py, r) {
    const closestX = Math.max(r.left, Math.min(r.right, px));
    const closestY = Math.max(r.top, Math.min(r.bottom, py));
    const dMin = Math.min(px - r.left, r.right - px, py - r.top, r.bottom - py);
    if (dMin === px - r.left) return { x: r.left, y: closestY };
    if (dMin === r.right - px) return { x: r.right, y: closestY };
    if (dMin === py - r.top) return { x: closestX, y: r.top };
    return { x: closestX, y: r.bottom };
  }

  // If the next step would enter an obstacle, walk along its edge instead: over the top or under the
  // bottom when the cat is beside it, round the left or right end when it's above or below it,
  // whichever way is shorter to the target and still inside the window.
  function walkAround(rects, stepX, stepY, targetX, targetY) {
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (!pointInRect(nekoPosX + stepX, nekoPosY + stepY, r)) continue;

      // Beside it (including at a corner, once past an end): walk up or down that side
      if (nekoPosX <= r.left || nekoPosX >= r.right) {
        const canTop = r.top >= 16;
        const canBottom = r.bottom <= window.innerHeight - 16;
        if (!canTop && !canBottom) return { x: 0, y: 0 };
        // Head the way the target is; only compare distances when it's level with the obstacle
        const viaTop =
          targetY < r.top ||
          (targetY <= r.bottom &&
            Math.abs(nekoPosY - r.top) + Math.abs(targetY - r.top) <=
              Math.abs(nekoPosY - r.bottom) + Math.abs(targetY - r.bottom));
        const goTop = canTop && (viaTop || !canBottom);
        return { x: 0, y: goTop ? -nekoSpeed : nekoSpeed };
      }

      // Above or below it: walk along to whichever end has room to pass and is shorter
      const canLeft = r.left >= 16;
      const canRight = r.right <= window.innerWidth - 16;
      if (!canLeft && !canRight) return { x: 0, y: 0 };
      const viaLeft =
        targetX < r.left ||
        (targetX <= r.right &&
          Math.abs(nekoPosX - r.left) + Math.abs(targetX - r.left) <=
            Math.abs(nekoPosX - r.right) + Math.abs(targetX - r.right));
      const goLeft = canLeft && (viaLeft || !canRight);
      return { x: goLeft ? -nekoSpeed : nekoSpeed, y: 0 };
    }
    return { x: stepX, y: stepY };
  }

  function pushOutOfObstacles(rects) {
    for (let i = 0; i < rects.length; i++) {
      if (pointInRect(nekoPosX, nekoPosY, rects[i])) {
        const p = nearestPointOnRectBoundary(nekoPosX, nekoPosY, rects[i]);
        nekoPosX = p.x;
        nekoPosY = p.y;
      }
    }
  }

  // ---- helpers ----

  function clampPosition() {
    nekoPosX = Math.min(Math.max(16, nekoPosX), window.innerWidth - 16);
    nekoPosY = Math.min(Math.max(16, nekoPosY), window.innerHeight - 16);
  }

  function placeNeko() {
    nekoEl.style.left = `${nekoPosX - 16}px`;
    nekoEl.style.top = `${nekoPosY - 16}px`;
  }

  function setSprite(name, frame) {
    const sprite = spriteSets[name][frame % spriteSets[name].length];
    nekoEl.style.backgroundPosition = `${sprite[0] * 32}px ${sprite[1] * 32}px`;
  }

  function resetIdleAnimation() {
    idleAnimation = null;
    idleAnimationFrame = 0;
  }

  function setSleep(asleep) {
    forceSleep = asleep;
    nudge = false;
    writeStorage(localStorage, SLEEP_KEY, forceSleep);
    resetIdleAnimation();
    if (forceSleep) {
      mousePosX = nekoPosX;
      mousePosY = nekoPosY;
    }
  }

  // A single scratch: the three scratch frames once, each held for two ticks (about 0.6s).
  // Not while asleep or held.
  function scratchOnce() {
    if (forceSleep || grabbing) return;
    idleAnimation = 'scratchOnce';
    idleAnimationFrame = 0;
  }

  // Single click (or tap) the cat: it scratches once.
  // Double-click (or double-tap): it falls asleep where it is; do it again to wake it up.
  let lastClick = 0;
  function onNekoClick() {
    const now = performance.now();
    if (now - lastClick < DOUBLE_CLICK_MS) {
      setSleep(!forceSleep);
      lastClick = 0;
      return;
    }
    lastClick = now;
    scratchOnce();
  }

  // ---- pets ----

  function setVariant(name, save) {
    if (!variants.includes(name)) return;
    variant = name;
    nekoEl.style.backgroundImage = `url(${spriteBase}oneko-${variant}.gif)`;
    // A visitor's pick lasts for the rest of the day; tomorrow the daily pet takes over again
    if (save) writeStorage(localStorage, VARIANT_KEY, { variant, day: today });
  }

  function openPicker() {
    window.dispatchEvent(new CustomEvent('oneko:open-picker', { detail: { variant } }));
  }

  // ---- setup ----

  function create() {
    nekoEl.id = 'oneko';
    nekoEl.setAttribute('aria-hidden', 'true');
    nekoEl.style.width = '32px';
    nekoEl.style.height = '32px';
    nekoEl.style.position = 'fixed';
    nekoEl.style.imageRendering = 'pixelated';
    nekoEl.style.zIndex = '99999';
    nekoEl.style.touchAction = 'none';
    nekoEl.style.userSelect = 'none';
    nekoEl.style.webkitUserSelect = 'none';
    nekoEl.style.webkitTouchCallout = 'none';

    const picked = readStorage(localStorage, VARIANT_KEY);
    const pickedToday =
      picked && picked.day === today && variants.includes(picked.variant) ? picked.variant : null;
    setVariant(pickedToday || dailyVariant, false);

    window.addEventListener('oneko:set-variant', (e) => {
      if (typeof e.detail === 'string') setVariant(e.detail, true);
    });

    // Right-click the pet: choose another one
    nekoEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      openPicker();
    });

    restoreState();
    setSprite(forceSleep ? 'sleeping' : 'idle', 0);
    document.body.appendChild(nekoEl);

    window.addEventListener('mousemove', (e) => {
      if (forceSleep) return;
      mousePosX = e.clientX;
      mousePosY = e.clientY;
    });

    // Touch and pen: walk to where you tap. A pointerup only arrives for taps;
    // when a touch turns into a scroll, the browser sends pointercancel instead.
    document.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' || forceSleep || grabbing) return;
      if (e.target === nekoEl) return;
      mousePosX = e.clientX;
      mousePosY = e.clientY;
    });

    window.addEventListener('resize', () => {
      clampPosition();
      placeNeko();
      if (forceSleep) {
        mousePosX = nekoPosX;
        mousePosY = nekoPosY;
      }
    });

    // Mouse moves onto the cat: it scratches itself once
    nekoEl.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') scratchOnce();
    });

    // Drag the cat (mouse, finger or pen). A press without movement is a click.
    nekoEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      nekoEl.setPointerCapture(e.pointerId);

      grabbing = true;
      let moved = false;
      let startX = e.clientX;
      let startY = e.clientY;
      let startNekoX = nekoPosX;
      let startNekoY = nekoPosY;
      const downX = e.clientX;
      const downY = e.clientY;
      let grabTimeout;

      // Touch or pen held still: choose another pet (a mouse uses right-click instead)
      let longPressed = false;
      const longPressTimer =
        e.pointerType === 'mouse'
          ? undefined
          : setTimeout(() => {
              longPressed = true;
              grabbing = false;
              grabStop = true;
              openPicker();
            }, LONG_PRESS_MS);

      const onMove = (e) => {
        if (longPressed) return;
        if (
          Math.abs(e.clientX - downX) > DRAG_THRESHOLD ||
          Math.abs(e.clientY - downY) > DRAG_THRESHOLD
        ) {
          moved = true;
          clearTimeout(longPressTimer);
        }
        if (!moved) return;

        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);

        // Scratch in the opposite direction of the drag
        if (absDeltaX > absDeltaY && absDeltaX > 10) {
          setSprite(deltaX > 0 ? 'scratchWallW' : 'scratchWallE', frameCount);
        } else if (absDeltaY > absDeltaX && absDeltaY > 10) {
          setSprite(deltaY > 0 ? 'scratchWallN' : 'scratchWallS', frameCount);
        }

        if (grabStop || absDeltaX > 10 || absDeltaY > 10) {
          grabStop = false;
          clearTimeout(grabTimeout);
          grabTimeout = setTimeout(() => {
            grabStop = true;
            nudge = false;
            startX = e.clientX;
            startY = e.clientY;
            startNekoX = nekoPosX;
            startNekoY = nekoPosY;
          }, 150);
        }

        nekoPosX = startNekoX + e.clientX - startX;
        nekoPosY = startNekoY + e.clientY - startY;
        pushOutOfObstacles(getDodgeRects());
        clampPosition();
        placeNeko();
      };

      // Ends the drag. Also runs if the release never arrives (capture lost, window blurred),
      // so the cat can't get stuck thinking it's still held.
      let ended = false;
      const onUp = (e) => {
        if (ended) return;
        ended = true;
        clearTimeout(grabTimeout);
        clearTimeout(longPressTimer);
        grabbing = false;
        grabStop = true;
        nekoEl.removeEventListener('pointermove', onMove);
        nekoEl.removeEventListener('pointerup', onUp);
        nekoEl.removeEventListener('pointercancel', onUp);
        nekoEl.removeEventListener('lostpointercapture', onUp);
        window.removeEventListener('blur', onUp);

        if (longPressed) return;

        if (!moved && e.type === 'pointerup') {
          onNekoClick();
          return;
        }

        // Dropped: stay here (and keep sleeping here, if asleep)
        nudge = true;
        resetIdleAnimation();
        mousePosX = nekoPosX;
        mousePosY = nekoPosY;
        savePosition();
      };

      nekoEl.addEventListener('pointermove', onMove);
      nekoEl.addEventListener('pointerup', onUp);
      nekoEl.addEventListener('pointercancel', onUp);
      nekoEl.addEventListener('lostpointercapture', onUp);
      window.addEventListener('blur', onUp);
    });

    // Keep the position for the next page, and resync if the browser restores this page from its cache
    window.addEventListener('pagehide', savePosition);
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        restoreState();
        resetIdleAnimation();
      }
    });

    window.requestAnimationFrame(onAnimationFrame);
  }

  // ---- animation ----

  let lastFrameTimestamp;

  function onAnimationFrame(timestamp) {
    // Stops execution if the neko element is removed from DOM
    if (!nekoEl.isConnected) {
      return;
    }
    if (!lastFrameTimestamp) {
      lastFrameTimestamp = timestamp;
    }
    if (timestamp - lastFrameTimestamp > 100) {
      lastFrameTimestamp = timestamp;
      frame();
    }
    window.requestAnimationFrame(onAnimationFrame);
  }

  function idle() {
    idleTime += 1;

    // every ~ 20 seconds
    if (
      idleTime > 10 &&
      Math.floor(Math.random() * 200) == 0 &&
      idleAnimation == null
    ) {
      const availableIdleAnimations = ['sleeping', 'scratchSelf'];
      if (nekoPosX < 32) {
        availableIdleAnimations.push('scratchWallW');
      }
      if (nekoPosY < 32) {
        availableIdleAnimations.push('scratchWallN');
      }
      if (nekoPosX > window.innerWidth - 32) {
        availableIdleAnimations.push('scratchWallE');
      }
      if (nekoPosY > window.innerHeight - 32) {
        availableIdleAnimations.push('scratchWallS');
      }
      idleAnimation =
        availableIdleAnimations[
          Math.floor(Math.random() * availableIdleAnimations.length)
        ];
    }

    if (forceSleep) {
      idleAnimation = 'sleeping';
    }

    switch (idleAnimation) {
      case 'sleeping':
        if (idleAnimationFrame < 8 && nudge && forceSleep) {
          setSprite('idle', 0);
          break;
        } else if (nudge) {
          nudge = false;
          resetIdleAnimation();
        }
        if (idleAnimationFrame < 8) {
          setSprite('tired', 0);
          break;
        }
        setSprite('sleeping', Math.floor(idleAnimationFrame / 4));
        if (idleAnimationFrame > 192 && !forceSleep) {
          resetIdleAnimation();
        }
        break;
      case 'scratchOnce':
        setSprite('scratchSelf', Math.floor(idleAnimationFrame / 2));
        if (idleAnimationFrame >= 5) {
          resetIdleAnimation();
        }
        break;
      case 'scratchWallN':
      case 'scratchWallS':
      case 'scratchWallE':
      case 'scratchWallW':
      case 'scratchSelf':
        setSprite(idleAnimation, idleAnimationFrame);
        if (idleAnimationFrame > 9) {
          resetIdleAnimation();
        }
        break;
      default:
        setSprite('idle', 0);
        return;
    }
    idleAnimationFrame += 1;
  }

  function frame() {
    frameCount += 1;

    if (grabbing) {
      grabStop && setSprite('alert', 0);
      return;
    }


    const diffX = nekoPosX - mousePosX;
    const diffY = nekoPosY - mousePosY;

    // Asleep: settle exactly on the sleeping spot
    if (forceSleep && Math.abs(diffY) < nekoSpeed && Math.abs(diffX) < nekoSpeed) {
      nekoPosX = mousePosX;
      nekoPosY = mousePosY;
      placeNeko();
      idle();
      return;
    }

    // Dodge obstacles: if the target is inside one, aim for the nearest point on its edge
    const dodgeRects = getDodgeRects();
    let targetX = mousePosX;
    let targetY = mousePosY;
    for (let i = 0; i < dodgeRects.length; i++) {
      if (pointInRect(targetX, targetY, dodgeRects[i])) {
        const p = nearestPointOnRectBoundary(targetX, targetY, dodgeRects[i]);
        targetX = p.x;
        targetY = p.y;
        break;
      }
    }

    // If an obstacle ended up under the cat (the page scrolled it there), walk out to its nearest edge
    let escaping = false;
    for (let i = 0; i < dodgeRects.length; i++) {
      const r = dodgeRects[i];
      if (nekoPosX > r.left && nekoPosX < r.right && nekoPosY > r.top && nekoPosY < r.bottom) {
        const p = nearestPointOnRectBoundary(nekoPosX, nekoPosY, r);
        targetX = p.x;
        targetY = p.y;
        escaping = true;
        break;
      }
    }

    const effDiffX = nekoPosX - targetX;
    const effDiffY = nekoPosY - targetY;
    const effDistance = Math.sqrt(effDiffX * effDiffX + effDiffY * effDiffY);
    const useDist = effDistance > 1e-6 ? effDistance : 1;

    if ((effDistance < nekoSpeed || effDistance < 48) && !forceSleep && !escaping) {
      idle();
      return;
    }

    idleAnimation = null;
    idleAnimationFrame = 0;

    if (idleTime > 1) {
      setSprite('alert', 0);
      // count down after being alerted before moving
      idleTime = Math.min(idleTime, 7);
      idleTime -= 1;
      return;
    }

    let stepX = -(effDiffX / useDist) * nekoSpeed;
    let stepY = -(effDiffY / useDist) * nekoSpeed;
    if (!escaping) {
      const detour = walkAround(dodgeRects, stepX, stepY, targetX, targetY);
      stepX = detour.x;
      stepY = detour.y;
    }

    let direction = stepY < -nekoSpeed / 2 ? 'N' : '';
    direction += stepY > nekoSpeed / 2 ? 'S' : '';
    direction += stepX < -nekoSpeed / 2 ? 'W' : '';
    direction += stepX > nekoSpeed / 2 ? 'E' : '';
    setSprite(direction || 'idle', frameCount);

    nekoPosX += stepX;
    nekoPosY += stepY;

    pushOutOfObstacles(dodgeRects);
    clampPosition();
    placeNeko();
  }

  create();
})();
