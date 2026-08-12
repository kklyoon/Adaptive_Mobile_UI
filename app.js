/* ==========================================================================
   Adaptive Mobile UI Guide - JavaScript Logic
   Interactive Simulator, Viewport Resizer, Before/After Toggle, Code Tabs
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Syntax Highlighting
  if (typeof hljs !== 'undefined') {
    hljs.highlightAll();
  }

  // 1. Dark / Light Theme Toggle
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      themeToggleBtn.innerHTML = isLight 
        ? '<i class="fa-solid fa-sun"></i>' 
        : '<i class="fa-solid fa-moon"></i>';
    });
  }

  // 2. Before / After Interactive Visual Mockup Toggle
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const mockupViews = document.querySelectorAll('.mockup-view');

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      mockupViews.forEach(v => v.classList.remove('active'));

      btn.classList.add('active');
      const targetId = `view-${btn.getAttribute('data-target')}`;
      const targetView = document.getElementById(targetId);
      if (targetView) {
        targetView.classList.add('active');
      }
    });
  });

  // 3. Live Viewport Simulator Logic
  const widthRange = document.getElementById('widthRange');
  const heightRange = document.getElementById('heightRange');
  const widthValue = document.getElementById('widthValue');
  const heightValue = document.getElementById('heightValue');

  const simViewportFrame = document.getElementById('simViewportFrame');
  const sizeClassTag = document.getElementById('sizeClassTag');
  const aspectRatioTag = document.getElementById('aspectRatioTag');
  const layoutModeTag = document.getElementById('layoutModeTag');
  const carSizeIndicator = document.getElementById('carSizeIndicator');
  const simCarBox = document.getElementById('simCarBox');
  const simBottomContainer = document.getElementById('simBottomContainer');

  const presetButtons = document.querySelectorAll('.btn-preset');

  function updateSimulator(w, h) {
    const width = parseInt(w, 10);
    const height = parseInt(h, 10);

    // Update UI Labels
    if (widthValue) widthValue.textContent = width;
    if (heightValue) heightValue.textContent = height;
    if (widthRange) widthRange.value = width;
    if (heightRange) heightRange.value = height;

    // Scale Frame proportionally for preview canvas
    // Canvas display scale factor = 0.75 for large screens
    const scaleFactor = Math.min(1, 520 / Math.max(width, height));
    const displayW = Math.round(width * scaleFactor);
    const displayH = Math.round(height * scaleFactor);

    if (simViewportFrame) {
      simViewportFrame.style.width = `${displayW}px`;
      simViewportFrame.style.height = `${displayH}px`;
    }

    // Calculate Aspect Ratio
    const ratio = (width / height).toFixed(2);
    let ratioDesc = `${ratio}:1`;
    if (ratio < 0.5) ratioDesc = `${ratio} (22.1:9 Slim)`;
    else if (ratio >= 0.5 && ratio < 0.8) ratioDesc = `${ratio} (7:8 Fold)`;
    else if (ratio >= 0.8 && ratio < 1.1) ratioDesc = `${ratio} (Square Fold)`;
    else if (ratio >= 1.1) ratioDesc = `${ratio} (4:3 Wide)`;

    if (aspectRatioTag) aspectRatioTag.textContent = ratioDesc;

    // Calculate Window Size Class
    let sizeClass = 'Compact';
    let sizeClassCss = 'tag-compact';
    let layoutMode = 'Single-column Layout (Bottom Nav)';

    if (width < 600) {
      sizeClass = 'Compact (<600dp)';
      sizeClassCss = 'tag-compact';
      layoutMode = 'Single Column Layout';
    } else if (width >= 600 && width < 840) {
      sizeClass = 'Medium (600~840dp)';
      sizeClassCss = 'tag-medium';
      layoutMode = 'Wide Content Container (Nav Rail)';
    } else {
      sizeClass = 'Expanded (≥840dp)';
      sizeClassCss = 'tag-expanded';
      layoutMode = 'Multi-column / Expanded Layout';
    }

    if (sizeClassTag) {
      sizeClassTag.textContent = sizeClass;
      sizeClassTag.className = sizeClassCss;
    }
    if (layoutModeTag) layoutModeTag.textContent = layoutMode;

    // Calculate Car Hero Size based on Max-Width Constraint Rule
    // Formula: min(width * 0.65, 380dp)
    const rawCarW = Math.round(width * 0.6);
    const finalCarW = Math.min(rawCarW, 360); // Max Width limit = 360dp
    const displayCarW = Math.round(finalCarW * scaleFactor);

    if (simCarBox) {
      simCarBox.style.width = `${displayCarW}px`;
    }
    if (carSizeIndicator) {
      carSizeIndicator.textContent = `Car Width: ${finalCarW}dp (Max: 360dp)`;
    }

    // Calculate Bottom Button Width Limit Rule
    const finalBtnW = Math.min(width - 32, 480); // Max Width limit = 480dp
    const displayBtnW = Math.round(finalBtnW * scaleFactor);
    if (simBottomContainer) {
      simBottomContainer.style.maxWidth = `${displayBtnW}px`;
    }
  }

  // Event Listeners for Range Sliders
  if (widthRange) {
    widthRange.addEventListener('input', (e) => {
      presetButtons.forEach(btn => btn.classList.remove('active'));
      updateSimulator(e.target.value, heightRange ? heightRange.value : 792);
    });
  }

  if (heightRange) {
    heightRange.addEventListener('input', (e) => {
      presetButtons.forEach(btn => btn.classList.remove('active'));
      updateSimulator(widthRange ? widthRange.value : 323, e.target.value);
    });
  }

  // Preset Buttons Listener
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      presetButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const w = btn.getAttribute('data-width');
      const h = btn.getAttribute('data-height');
      updateSimulator(w, h);
    });
  });

  // Initial Simulator Run
  updateSimulator(323, 792);

  // 4. Code Tabs Switcher
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetTabId = `tab-${btn.getAttribute('data-tab')}`;
      const targetContent = document.getElementById(targetTabId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });
});
