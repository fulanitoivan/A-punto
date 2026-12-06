for (const control of document.querySelectorAll('.fabric-plan')) {
  let releaseFrame;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  function updateOutline(x, y, w, h, strength) {
    if (!reducedMotion.matches) {
      const radius = Math.min(28, h / 2, w / 2);
      const points = [];
      // Sample the rounded outline and bulge outward only near the cursor.
      const corners = [[w-radius,radius,-90],[w-radius,h-radius,0],
                       [radius,h-radius,90],[radius,radius,180]];
      const outline = [];
      for (const [cx, cy, start] of corners) {
        for (let step = 0; step <= 8; step++) {
          const angle = (start + step * 90 / 8) * Math.PI / 180;
          outline.push([cx + radius*Math.cos(angle), cy + radius*Math.sin(angle)]);
        }
      }
      outline.forEach(([ax, ay], index) => {
        const [bx, by] = outline[(index + 1) % outline.length];
        const dx = bx - ax, dy = by - ay, length = Math.hypot(dx, dy);
        const steps = Math.ceil(length / 5);
        for (let n = 0; n < steps; n++) {
          const px = ax + dx*n/steps, py = ay + dy*n/steps;
          const distance = Math.hypot(px - x*w, py - y*h);
          const bulge = 11 * strength * Math.max(0, 1 - (distance/26)**2)**2;
          points.push(`${px + 12 + dy/length*bulge}px ${py + 12 - dx/length*bulge}px`);
        }
      });
      control.style.setProperty('--local-outline', 'polygon(' + points.join(',') + ')');
    }
  }
  function trackPointer(event) {
    if (event.pointerType === 'touch') return;
    const rect = control.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    control.style.setProperty('--pointer-x', x * 100 + '%');
    control.style.setProperty('--pointer-y', y * 100 + '%');
    cancelAnimationFrame(releaseFrame);
    control.style.setProperty('--contact', 1);
    updateOutline(x, y, rect.width, rect.height, 1);
    control.classList.add('tracking');
  }
  control.addEventListener('pointerenter', trackPointer);
  control.addEventListener('pointermove', trackPointer);
  for (const type of ['pointerleave', 'pointercancel']) {
    control.addEventListener(type, () => {
      if (!control.classList.contains('tracking')) return;
      cancelAnimationFrame(releaseFrame);
      const rect = control.getBoundingClientRect();
      const x = parseFloat(control.style.getPropertyValue('--pointer-x')) / 100;
      const y = parseFloat(control.style.getPropertyValue('--pointer-y')) / 100;
      const start = performance.now();
      function settle(now) {
        const strength = Math.max(0, 1 - (now - start) / 280) ** 2;
        control.style.setProperty('--contact', strength);
        updateOutline(x, y, rect.width, rect.height, strength);
        if (strength > 0) releaseFrame = requestAnimationFrame(settle);
        else control.classList.remove('tracking');
      }
      releaseFrame = requestAnimationFrame(settle);
    });
  }
}
