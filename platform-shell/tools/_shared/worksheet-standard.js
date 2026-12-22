(() => {
  const VERSION = '0.2.9';
  const MIXED_TYPE_ID = '__kaizen_mixed_practice__';
  const MIXED_TYPE_LABEL = 'Mixed Practice';

  function readBinding(name, fallback = undefined) {
    try {
      const value = window.eval(`typeof ${name} !== "undefined" ? ${name} : undefined`);
      return value === undefined ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }

  function writeBinding(name, value) {
    try {
      window.eval(`${name} = ${JSON.stringify(value)}`);
      return true;
    } catch (_) {
      return false;
    }
  }

  function decodeTextEntities(value) {
    let text = String(value ?? '');
    for (let pass = 0; pass < 2; pass += 1) {
      text = text
        .replace(/&amp;(nbsp|minus|times|divide|plusmn|leq?|geq?|lt|gt|deg|pound|pi|mu|theta|sigma|radic);/gi, '&$1;')
        .replace(/&amp;#(\d+);/gi, '&#$1;');
    }
    return text
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&minus;|&#8722;/gi, '−')
      .replace(/&times;|&#215;/gi, '×')
      .replace(/&divide;|&#247;/gi, '÷')
      .replace(/&plusmn;|&#177;/gi, '±')
      .replace(/&leq;|&le;|&#8804;/gi, '≤')
      .replace(/&geq;|&ge;|&#8805;/gi, '≥')
      .replace(/&lt;|&#60;/gi, '<')
      .replace(/&gt;|&#62;/gi, '>')
      .replace(/&deg;|&#176;/gi, '°')
      .replace(/&pound;|&#163;/gi, '£')
      .replace(/&pi;|&#960;/gi, 'π')
      .replace(/&mu;|&#956;/gi, 'μ')
      .replace(/&theta;|&#952;/gi, 'θ')
      .replace(/&sigma;|&#963;/gi, 'σ')
      .replace(/&radic;|&#8730;/gi, '√')
      .replace(/&#039;|&apos;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&amp;/gi, '&');
  }

  function textFromHtml(value) {
    if (value == null) return '';
    const text = String(value);
    if (!/[<&]/.test(text)) return normaliseAlgebraUnitCoefficients(decodeTextEntities(text));
    const template = document.createElement('template');
    template.innerHTML = text;
    template.content.querySelectorAll('.mixed-number > .whole-part').forEach((whole) => whole.after(' '));
    const visitFractions = window.KaizenMathNotation?.visitFractions;
    if (visitFractions) {
      visitFractions(template.content, (bar, top, bottom) => {
        const numerator = top.textContent.replace(/\s+/g, ' ').trim();
        const denominator = bottom.textContent.replace(/\s+/g, ' ').trim();
        if (numerator && denominator) bar.replaceWith(document.createTextNode(`\\frac{${numerator}}{${denominator}}`));
      });
    } else {
      // Older standalone tools can run the worksheet adapter without the notation script.
      Array.from(template.content.querySelectorAll('span.fraction, span.frac')).reverse().forEach((bar) => {
        const top = bar.querySelector(':scope > .numerator, :scope > .num');
        const bottom = bar.querySelector(':scope > .denominator, :scope > .den');
        if (top?.textContent.trim() && bottom?.textContent.trim()) {
          bar.replaceWith(document.createTextNode(`\\frac{${top.textContent.trim()}}{${bottom.textContent.trim()}}`));
        }
      });
    }
    template.content.querySelectorAll('.matrix-wrap').forEach((matrix) => {
      const rows = Array.from(matrix.children)
        .filter((child) => child.classList?.contains('matrix-row'))
        .map((row) => Array.from(row.children)
          .filter((child) => child.classList?.contains('matrix-cell'))
          .map((cell) => cell.textContent.replace(/\s+/g, ' ').trim()))
        .filter((row) => row.length);
      if (!rows.length) return;
      matrix.replaceWith(document.createTextNode(`[${rows.map((row) => `[${row.join(', ')}]`).join(', ')}]`));
    });
    return normaliseAlgebraUnitCoefficients(decodeTextEntities(template.content.textContent.replace(/\s+/g, ' ').trim()));
  }

  function normalisePowerAtSymbols(value) {
    return String(value ?? '')
      .replace(/([A-Za-z0-9)\]}])\s*@\s*\{([^{}]+)\}/g, '$1^{$2}')
      .replace(/([A-Za-z0-9)\]}])\s*@\s*\(([^()]+)\)/g, '$1^($2)')
      .replace(/([A-Za-z0-9)\]}])\s*@\s*(-?\d+)/g, '$1^$2');
  }

  function normaliseAlgebraUnitCoefficients(value) {
    return (window.KaizenMathNotation?.coefficientProducts(normalisePowerAtSymbols(value)) ?? normalisePowerAtSymbols(value)).replace(/(^|[^A-Za-z0-9])([+\-−]?\s*)1([A-Za-z])(?=(?:\^|[⁰¹²³⁴⁵⁶⁷⁸⁹]|\b))/g, '$1$2$3');
  }

  function looksLikeSharedInstruction(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean.length > 110) return false;
    return /^(simplify|solve|express|evaluate|calculate|find|write|expand|factorise|factorize|differentiate|integrate|convert|complete|state|show|prove|sketch|draw)\b/i.test(clean);
  }

  function instructionForVerb(verb) {
    const cleanVerb = String(verb || '').toLowerCase();
    const map = {
      simplify: 'Simplify each expression.',
      solve: 'Solve each equation.',
      express: 'Express each answer in the requested form.',
      evaluate: 'Evaluate each expression.',
      calculate: 'Calculate each value.',
      find: 'Find each requested value.',
      write: 'Write each answer in the requested form.',
      expand: 'Expand each expression.',
      factorise: 'Factorise each expression.',
      factorize: 'Factorise each expression.',
      differentiate: 'Differentiate each function.',
      integrate: 'Integrate each function.',
      convert: 'Convert each value.',
      complete: 'Complete each question.',
      state: 'State each requested value.',
      show: 'Show the required result.',
      prove: 'Prove each statement.',
      sketch: 'Sketch each graph or diagram.',
      draw: 'Draw each required diagram.'
    };
    return map[cleanVerb] || `${cleanVerb.charAt(0).toUpperCase()}${cleanVerb.slice(1)} each question.`;
  }

  function splitLeadingInstruction(question) {
    const html = String(question || '').trim();
    if (!html) return null;
    const text = textFromHtml(html);
    if (!text) return null;

    const specialPatterns = [
      { pattern: /^Find\s+the\s+mean\s+of\s*:?\s*(.+)$/i, remove: /^\s*Find\s+the\s+mean\s+of\s*:?\s*/i, instruction: 'Find the mean of each data set.' },
      { pattern: /^Find\s+the\s+median\s+of\s*:?\s*(.+)$/i, remove: /^\s*Find\s+the\s+median\s+of\s*:?\s*/i, instruction: 'Find the median of each data set.' },
      { pattern: /^Find\s+the\s+mode\s+of\s*:?\s*(.+)$/i, remove: /^\s*Find\s+the\s+mode\s+of\s*:?\s*/i, instruction: 'Find the mode of each data set.' },
      { pattern: /^Find\s+the\s+range\s+of\s*:?\s*(.+)$/i, remove: /^\s*Find\s+the\s+range\s+of\s*:?\s*/i, instruction: 'Find the range of each data set.' },
      { pattern: /^Find\s+the\s+mean,\s*median,\s+and\s+mode\s+for\s*:?\s*(.+)$/i, remove: /^\s*Find\s+the\s+mean,\s*median,\s+and\s+mode\s+for\s*:?\s*/i, instruction: 'Find the mean, median, and mode for each data set.' },
      { pattern: /^Find\s+the\s+area\s+and\s+perimeter\s+of\s+(.+)$/i, remove: /^\s*Find\s+the\s+area\s+and\s+perimeter\s+of\s+/i, instruction: 'Find the area and perimeter of each shape.' },
      { pattern: /^Find\s+the\s+area\s+of\s+(.+)$/i, remove: /^\s*Find\s+the\s+area\s+of\s+/i, instruction: 'Find the area of each shape.' },
      { pattern: /^Find\s+the\s+volume\s+of\s+(.+)$/i, remove: /^\s*Find\s+the\s+volume\s+of\s+/i, instruction: 'Find the volume of each solid.' },
      { pattern: /^Find\s+the\s+surface\s+area\s+of\s+(.+)$/i, remove: /^\s*Find\s+the\s+surface\s+area\s+of\s+/i, instruction: 'Find the surface area of each solid.' }
    ];

    for (const item of specialPatterns) {
      if (!item.pattern.test(text)) continue;
      const remainder = html.replace(item.remove, '').trim();
      if (!remainder) continue;
      return { instruction: item.instruction, question: remainder };
    }

    const generic = text.match(/^(simplify|solve|express|evaluate|calculate|find|write|expand|factorise|factorize|differentiate|integrate|convert|complete|state|show|prove|sketch|draw)\s*:?\s+(.+)$/i);
    if (!generic) return null;

    const verb = generic[1];
    const remove = new RegExp(`^\\s*${verb}\\s*:?\\s*`, 'i');
    const remainder = html.replace(remove, '').trim();
    if (!remainder || textFromHtml(remainder).length < 2) return null;

    return {
      instruction: instructionForVerb(verb),
      question: remainder
    };
  }

  function splitQuestionInstruction(question) {
    const html = String(question || '').trim();
    if (!html) return null;
    const parts = html.split(/<br\s*\/?>/i);
    if (parts.length >= 2) {
      const instructionHtml = parts.shift().trim();
      let instructionText = textFromHtml(instructionHtml).replace(/:$/, '').trim();
      if (looksLikeSharedInstruction(instructionText)) {
        const verbOnly = instructionText.match(/^(simplify|solve|express|evaluate|calculate|find|write|expand|factorise|factorize|differentiate|integrate|convert|complete|state|show|prove|sketch|draw)$/i);
        if (verbOnly) instructionText = instructionForVerb(verbOnly[1]);
        const remainder = parts.join('<br>').trim();
        if (remainder) return { instruction: instructionText, question: remainder };
      }
    }
    return splitLeadingInstruction(html);
  }

  function normalizeStep(step) {
    if (step == null) return '';
    if (typeof step === 'string' || typeof step === 'number') return normaliseAlgebraUnitCoefficients(decodeTextEntities(step));
    if (typeof step.text === 'string') return normaliseAlgebraUnitCoefficients(decodeTextEntities(step.text));
    if (typeof step.latex === 'string') return normaliseAlgebraUnitCoefficients(decodeTextEntities(step.latex));
    if (typeof step.html === 'string') return normaliseAlgebraUnitCoefficients(decodeTextEntities(step.html));
    if (typeof step.equation === 'string') return normaliseAlgebraUnitCoefficients(decodeTextEntities(step.equation));
    return normaliseAlgebraUnitCoefficients(decodeTextEntities(step));
  }

  function normalizeSteps(steps) {
    if (!steps) return [];
    if (!Array.isArray(steps)) return [normalizeStep(steps)].filter(Boolean);
    return steps.map(normalizeStep).filter(Boolean);
  }

  function installWorkedStepStructure() {
    if (document.documentElement.dataset.kaizenStepStructureReady === 'true') return;
    document.documentElement.dataset.kaizenStepStructureReady = 'true';

    const style = document.createElement('style');
    style.textContent = `
      .solution-steps .kaizen-worked-step{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.55rem;align-items:start;margin:.42rem 0;padding:.45rem .55rem;border-radius:6px;background:rgba(255,255,255,.52);border:1px solid rgba(49,130,206,.08)}
      .solution-steps .kaizen-worked-step.kaizen-math-step{background:rgba(255,255,255,.72)}
      .solution-steps .kaizen-step-index{display:inline-flex;align-items:center;justify-content:center;min-width:4.1rem;padding:.18rem .45rem;border-radius:999px;background:#3182ce;color:#fff;font-size:.78em;font-weight:800;white-space:nowrap}
      .solution-steps .kaizen-step-body{min-width:0;overflow-x:auto}
      .solution-steps .kaizen-worked-step .step-indicator{margin-right:.4rem}
      .solution-steps .kaizen-step-explicit{display:block}
    `;
    document.head.appendChild(style);

    function hasExplicitStep(element) {
      const text = element.textContent || '';
      return /step\s*\d+/i.test(text) || Boolean(element.querySelector('.step-indicator'));
    }

    function isSkippableStep(element) {
      return element.classList.contains('final-answer') ||
        element.classList.contains('answer-label') ||
        element.classList.contains('kaizen-worked-step') ||
        element.closest('.final-answer');
    }

    function isMathLike(text, element) {
      return element.classList.contains('step-equation') ||
        element.classList.contains('step-math') ||
        /(\$\$|\\\(|\\\[|=|→|->|⇒|\\frac|dfrac|sqrt|∫|∑|[+\-*/×÷]\s*)/.test(text);
    }

    function enhanceContainer(container) {
      if (!container || container.dataset.kaizenStepStructured === 'true') return;
      const children = [...container.children].filter((child) => child.nodeType === Node.ELEMENT_NODE && !isSkippableStep(child));
      let stepNumber = 1;
      const containerHasExplicitSteps = children.some(hasExplicitStep);

      children.forEach((child) => {
        const text = (child.textContent || '').trim();
        if (!text) return;
        if (containerHasExplicitSteps) {
          if (hasExplicitStep(child)) child.classList.add('kaizen-step-explicit');
          return;
        }
        if (hasExplicitStep(child)) {
          child.classList.add('kaizen-step-explicit');
          return;
        }

        const body = document.createElement('span');
        body.className = 'kaizen-step-body';
        while (child.firstChild) body.appendChild(child.firstChild);

        const label = document.createElement('span');
        label.className = 'kaizen-step-index';
        label.textContent = 'Step ' + stepNumber;

        child.classList.add('kaizen-worked-step');
        if (isMathLike(text, child)) child.classList.add('kaizen-math-step');
        child.append(label, body);
        stepNumber += 1;
      });

      container.dataset.kaizenStepStructured = 'true';
    }

    function enhance(root = document) {
      if (root.nodeType === Node.ELEMENT_NODE && root.matches?.('.solution-steps')) enhanceContainer(root);
      root.querySelectorAll?.('.solution-steps').forEach(enhanceContainer);
    }

    if (!document.body) {
      document.addEventListener('DOMContentLoaded', installWorkedStepStructure, { once: true });
      return;
    }

    enhance();
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => enhance(node));
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function getToolTitle() {
    return (
      document.querySelector('.header h1')?.textContent?.trim() ||
      document.querySelector('h1')?.textContent?.trim() ||
      document.title ||
      'Worksheet'
    );
  }

  function getState() {
    const level = readBinding('currentLevel', null);
    const type = readBinding('currentType', null);
    const levelConfigs = readBinding('levelConfigs', {});
    const typeDisplayNames = readBinding('typeDisplayNames', {});
    const typeMeta = readBinding('typeMeta', {});
    const levelConfig = levelConfigs && level != null ? levelConfigs[level] : null;
    const levels = Object.entries(levelConfigs || {}).map(([id, config]) => ({
      id: Number.isNaN(Number(id)) ? id : Number(id),
      title: config?.title || `Level ${id}`,
      description: config?.description || '',
      types: normalizeTypes(config, typeDisplayNames, typeMeta)
    }));

    return {
      toolTitle: getToolTitle(),
      level,
      type,
      levelTitle: levelConfig?.title || document.getElementById('level-title')?.textContent?.trim() || '',
      levelDescription: levelConfig?.description || document.getElementById('level-description')?.textContent?.trim() || '',
      availableTypes: normalizeTypes(levelConfig, typeDisplayNames, typeMeta).map((typeItem) => typeItem.id),
      levels
    };
  }

  function normaliseActivityLevel(level) {
    if (level === undefined || level === null || level === '') return readBinding('currentLevel', null);
    const numeric = Number(level);
    return Number.isFinite(numeric) && String(level).trim() !== '' ? numeric : level;
  }

  function setActivity(options = {}) {
    const nextLevel = normaliseActivityLevel(options.level);
    const nextType = options.type !== undefined && options.type !== null ? String(options.type) : readBinding('currentType', 'select');
    const canSwitchLevel = typeof readBinding('switchLevel', null) === 'function';

    if (nextLevel !== undefined && nextLevel !== null) {
      if (canSwitchLevel) {
        try {
          readBinding('switchLevel')(nextLevel);
        } catch (_) {
          writeBinding('currentLevel', nextLevel);
          syncLevelDisplay(nextLevel);
        }
      } else {
        writeBinding('currentLevel', nextLevel);
        syncLevelDisplay(nextLevel);
      }
    }

    if (nextType) {
      writeBinding('currentType', nextType);
      syncTypeDropdown(nextType, nextLevel);
    }

    if (options.generate !== false && nextType && nextType !== 'select') {
      const generator = readBinding('generateNewSet', null);
      try {
        if (window.KaizenTeacherExample?.isActive?.() && window.KaizenTeacherExample?.setActive) {
          window.KaizenTeacherExample.setActive(true);
        } else if (typeof generator === 'function') {
          generator();
        } else {
          window.eval('if (typeof generateNewSet === "function") generateNewSet();');
        }
      } catch (_) {
        return { ok: false, ...getState() };
      }
    } else {
      requestMathRender();
    }

    window.KaizenQuestionPersistence?.saveSoon?.();
    document.dispatchEvent(new CustomEvent('kaizen:activity-changed', { detail: getState() }));
    return { ok: true, ...getState() };
  }

  function prettifyType(typeId) {
    return String(typeId || '')
      .replace(/([a-z])(\d)/gi, '$1 $2')
      .replace(/(\d)([a-z])/gi, '$1 $2')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function cleanTypeLabel(label, typeId) {
    let text = String(label || prettifyType(typeId) || '').trim();
    const idLikeLabel = /^[A-Za-z0-9_]+$/.test(text);
    if (idLikeLabel) text = text.replace(/_/g, ' ');

    text = text
      .replace(/^Type\s*[A-Z]?\d+\s*:\s*/i, '')
      .replace(/^Type\s*[A-Z]?\d+\s+/i, '')
      .replace(/^Type\s*[A-Z]?\d+/i, '')
      .replace(/^Type([A-Z]?\d+)\s+/i, '')
      .replace(/^Type([A-Z]?\d+)/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    const replacements = [
      [/\bNeg\b/gi, 'Negative'],
      [/\bCoeff\b/gi, 'Coefficient'],
      [/\bFrac\b/gi, 'Fraction'],
      [/\bDec\b/gi, 'Decimal'],
      [/\bRem\b/gi, 'Remainder'],
      [/\bSimul\b/gi, 'Simultaneous'],
      [/\bSyn\b/gi, 'Synthetic'],
      [/\bQuad\b/gi, 'Quadratic'],
      [/\bInv\b/gi, 'Inverse'],
      [/\bTrig\b/gi, 'Trigonometric'],
      [/\bGeom\b/gi, 'Geometric'],
      [/\bArith\b/gi, 'Arithmetic'],
      [/\bPoly\b/gi, 'Polynomial'],
      [/\bTemp\b/gi, 'Temperature'],
      [/\bConv\b/gi, 'Conversion'],
      [/\bDeg\b/gi, 'Degrees'],
      [/\bRad\b/gi, 'Radians'],
      [/\bExpr\b/gi, 'Expression'],
      [/\bEqn\b/gi, 'Equation'],
      [/\bDiff\b/gi, 'Differentiation'],
      [/\bInt\b/gi, 'Integer'],
      [/\bTrap\b/gi, 'Trapezium'],
      [/\bGCF\b/g, 'common factor']
    ];

    replacements.forEach(([pattern, replacement]) => {
      text = text.replace(pattern, replacement);
    });

    text = text.replace(/\s+/g, ' ').trim();
    if (idLikeLabel) {
      text = text.replace(/\b\w/g, (letter) => letter.toUpperCase());
    }

    return text;
  }

  function displayNameForType(typeId, explicitLabel, typeDisplayNames, typeMeta) {
    return explicitLabel || typeDisplayNames?.[typeId] || typeMeta?.[typeId]?.title || prettifyType(typeId);
  }

  function isSelectType(typeItem) {
    const id = String(typeItem?.id ?? typeItem ?? '').toLowerCase();
    return id === '' || id === 'select';
  }

  function isMixedType(typeItem) {
    const id = String(typeItem?.id ?? typeItem ?? '').toLowerCase();
    const label = String(typeItem?.label ?? typeItem?.title ?? typeItem?.name ?? '').toLowerCase();
    return id === MIXED_TYPE_ID || /\bmixed\b/.test(id)
      || (!document.documentElement.hasAttribute('data-mixed-practice-by-id') && /\bmixed\b/.test(label));
  }

  function normalizeConfiguredTypes(config, typeDisplayNames, typeMeta) {
    if (Array.isArray(config?.types)) {
      return config.types.map((typeId) => ({
        id: typeId,
        label: cleanTypeLabel(displayNameForType(typeId, '', typeDisplayNames, typeMeta), typeId)
      }));
    }

    if (Array.isArray(config?.options)) {
      return config.options
        .map((option) => {
          if (Array.isArray(option)) {
            const [id, label] = option;
            return { id, label: cleanTypeLabel(displayNameForType(id, label, typeDisplayNames, typeMeta), id) };
          }

          if (option && typeof option === 'object') {
            const id = option.value ?? option.id ?? option.type;
            const label = option.label ?? option.text ?? option.name;
            return { id, label: cleanTypeLabel(displayNameForType(id, label, typeDisplayNames, typeMeta), id) };
          }

          return { id: option, label: cleanTypeLabel(displayNameForType(option, '', typeDisplayNames, typeMeta), option) };
        })
        .filter((typeItem) => typeItem.id != null && typeItem.id !== '' && typeItem.id !== 'select');
    }

    return [];
  }

  function normalizeTypes(config, typeDisplayNames, typeMeta) {
    const types = normalizeConfiguredTypes(config, typeDisplayNames, typeMeta)
      .filter((typeItem) => !isSelectType(typeItem))
      .map((typeItem) => isMixedType(typeItem)
        ? { ...typeItem, label: MIXED_TYPE_LABEL }
        : typeItem);

    const sourceTypes = types.filter((typeItem) => !isMixedType(typeItem));
    if (sourceTypes.length > 1 && !types.some(isMixedType)) {
      types.push({ id: MIXED_TYPE_ID, label: MIXED_TYPE_LABEL });
    }

    return types;
  }

  function hasRichWorksheetHtml(value) {
    const html = String(value ?? '');
    if (!html) return false;

    return /<(svg|table|figure)\b/i.test(html)
      || /class=["'][^"']*(matrix-wrap|matrix-expression|shape-row|shape-diagram|diagram-row|transform-diagram|bearing-row|bearing-diagram|motion-row|motion-diagram|venn-card|venn-wrap|tree-wrap|histogram-wrap|cf-wrap|diagram-wrap|projectile-diagram|moment-diagram|polar-card|polar-diagram|curve-wrap|data-table-wrap|\bfrac\b|\bfraction\b)[^"']*["']/i.test(html);
  }

  function containsEmbeddedDiagram(value) {
    const html = String(value ?? '');
    return /<svg\b/i.test(html)
      || /class=["'][^"']*(shape-row|shape-diagram|diagram-row|transform-diagram|bearing-row|bearing-diagram|motion-row|motion-diagram|venn-card|venn-wrap|tree-wrap|histogram-wrap|cf-wrap|diagram-wrap|projectile-diagram|moment-diagram|polar-card|polar-diagram|curve-wrap)[^"']*["']/i.test(html);
  }

  function firstRichQuestion(...values) {
    return values.find((value) => hasRichWorksheetHtml(value));
  }

  function firstQuestionValue(...values) {
    return values.find((value) => value != null && value !== '');
  }

  function combineDiagramWithQuestion(raw, questionValue) {
    const diagram = raw.diagramHtml ?? raw.diagram ?? raw.svg ?? '';
    if (!diagram || containsEmbeddedDiagram(questionValue)) return questionValue;

    const prompt = firstQuestionValue(
      raw.prompt,
      raw.equation,
      raw.question,
      raw.text,
      raw.wordProblem,
      questionValue
    );

    const extraClass = /class=["'][^"']*transform-diagram[^"']*["']/i.test(String(diagram)) ? ' worksheet-transform-diagram' : '';
    return `<div class="worksheet-diagram-row"><div class="worksheet-embedded-diagram${extraClass}">${diagram}</div><div class="worksheet-diagram-prompt">${prompt ?? ''}</div></div>`;
  }

  // Freeze SVG presentation in its source tool before moving it to another page.
  function portableDiagramMarkup(value) {
    const html = String(value ?? '');
    if (!/<svg\b/i.test(html) || !document.body) return value;
    const host = document.createElement('div');
    host.className = 'problem-item diagram-variant-0';
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:1200px;visibility:hidden;pointer-events:none';
    const content = document.createElement('div');content.className = 'equation';content.innerHTML = html;host.appendChild(content);document.body.appendChild(host);
    const properties=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-linecap','stroke-linejoin','stroke-dasharray','font-family','font-size','font-weight','font-style','text-anchor','dominant-baseline','paint-order','opacity'];
    function resolve(value,node,depth=0){if(depth>5)return value;return value.replace(/var\((--[\w-]+)(?:,\s*([^()]*))?\)/g,(_,name,fallback='')=>{let p=node,v='';while(p&&!v){v=window.getComputedStyle(p).getPropertyValue(name).trim();p=p.parentElement;}return resolve(v||fallback,node,depth+1);});}
    try {
      content.querySelectorAll('svg:not([data-kaizen-portable])').forEach(svg=>{
        [svg,...svg.querySelectorAll('*')].forEach(node=>{
          if (['style','defs','title','desc'].includes(node.tagName.toLowerCase())) return;
          const style=window.getComputedStyle(node);
          const parentStyle=node===svg?null:window.getComputedStyle(node.parentElement);
          properties.forEach(property=>{let val=resolve(style.getPropertyValue(property).trim(),node);if(!val||/var\(/.test(val))return;
            // SVG presentation is inherited: freeze it once at the root and only
            // store child differences. Repeating every browser default on every
            // grid line can otherwise push the shape and prompt past storage limits.
            if(parentStyle && property!=='opacity' && val===resolve(parentStyle.getPropertyValue(property).trim(),node.parentElement) && !node.style.getPropertyValue(property))return;
            if(property==='opacity' && val==='1' && !node.style.getPropertyValue(property))return;
            // A compact inline snapshot wins over unrelated host-page styles.
            if(node.getAttribute(property)===val&&!node.style.getPropertyValue(property))return;
            node.style.setProperty(property,val);
          });
        });
        svg.setAttribute('data-kaizen-portable','1');
      });
      return content.innerHTML;
    } finally {host.remove();}
  }

  function normalizeProblem(problem, overrides = {}) {
    const state = getState();
    const raw = problem || {};
    const systemQuestion = Array.isArray(raw.equationsLatex) && raw.equationsLatex.length
      ? `Solve the system:<br>${raw.equationsLatex.map((equation) => `$${equation}$`).join('<br>')}`
      : '';
    const richQuestion = firstRichQuestion(
      raw.equation,
      raw.prompt,
      raw.text,
      raw.question,
      raw.expression,
      raw.wordProblem,
      raw.equationTeX,
      raw.calculation,
      raw.eq,
      raw.original,
      systemQuestion
    );
    const baseQuestion = richQuestion ?? firstQuestionValue(
      raw.question,
      raw.text,
      raw.equation,
      raw.prompt,
      raw.sequence,
      raw.wordProblem,
      raw.equationTeX,
      raw.calculation,
      raw.eq,
      raw.expression,
      raw.original,
      systemQuestion,
      ''
    );
    const question = portableDiagramMarkup(combineDiagramWithQuestion(raw, baseQuestion));
    const answer = raw.answer ?? raw.answerTeX ?? raw.answerLatex ?? raw.finalAnswer ?? raw.solution ?? raw.derivative ?? '';
    const steps = raw.steps ?? raw.stepsTeX;
    const rawInstruction = raw.instruction ?? raw.setInstruction ?? raw.command ?? '';

    return {
      toolTitle: overrides.toolTitle ?? state.toolTitle,
      level: overrides.level ?? state.level,
      type: overrides.type ?? state.type,
      question,
      questionText: textFromHtml(question),
      instruction: rawInstruction,
      instructionText: textFromHtml(rawInstruction),
      answer,
      answerText: textFromHtml(answer),
      steps: normalizeSteps(steps).map(portableDiagramMarkup),
      stepText: normalizeSteps(steps).map(textFromHtml),
      badge: raw.badge ?? raw.category ?? '',
      source: raw
    };
  }

  function getGenerator() {
    const generator = readBinding('generateProblem', null);
    return typeof generator === 'function' ? generator : null;
  }

  function mixedSourceTypesForLevel(level) {
    const levelConfigs = readBinding('levelConfigs', {});
    const typeDisplayNames = readBinding('typeDisplayNames', {});
    const typeMeta = readBinding('typeMeta', {});
    const config = levelConfigs?.[level];
    return normalizeTypes(config, typeDisplayNames, typeMeta)
      .filter((typeItem) => !isMixedType(typeItem) && !isSelectType(typeItem))
      .map((typeItem) => typeItem.id);
  }

  function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function uniqueProblemKey(problem) {
    const normalized = normalizeProblem(problem);
    return [
      normalized.questionText || textFromHtml(normalized.question),
      normalized.answerText || textFromHtml(normalized.answer)
    ].join('|').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function generateMixedRawProblems(generator, level, count, restoreType = MIXED_TYPE_ID) {
    const customMixed = readBinding('generateMixedPractice', null);
    if (typeof customMixed === 'function') {
      const customProblems = customMixed(count);
      if (Array.isArray(customProblems) && customProblems.length === count) return customProblems;
    }
    const typePool = mixedSourceTypesForLevel(level);
    const problems = [];
    if (!generator || typePool.length < 2) return problems;

    const seen = new Set();
    let typeCycle = shuffled(typePool);
    let attempts = 0;
    const maxAttempts = Math.max(60, count * typePool.length * 10);

    while (problems.length < count && attempts < maxAttempts) {
      attempts += 1;
      if (!typeCycle.length) typeCycle = shuffled(typePool);
      const sourceType = typeCycle.shift();
      writeBinding('currentType', sourceType);
      let problem = null;
      try {
        problem = generator();
      } catch (_) {
        problem = null;
      }
      if (!problem) continue;
      const key = uniqueProblemKey(problem);
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      problems.push(problem);
    }

    writeBinding('currentType', restoreType);
    return problems;
  }

  function canGenerate() {
    return Boolean(getGenerator());
  }

  function generate(options = {}) {
    const count = Number.isFinite(options.count) ? options.count : 5;
    const oldLevel = readBinding('currentLevel', null);
    const oldType = readBinding('currentType', null);
    const requestedLevel = options.level ?? oldLevel;
    const requestedType = options.type ?? oldType;

    const generator = getGenerator();
    if (!generator) {
      return {
        ok: false,
        reason: 'This tool does not expose generateProblem().',
        ...getState(),
        problems: []
      };
    }

    let problems = [];
    try {
      if (options.level !== undefined) writeBinding('currentLevel', options.level);
      if (options.type !== undefined) writeBinding('currentType', options.type);

      if (isMixedType({ id: requestedType })) {
        const mixedRawProblems = generateMixedRawProblems(generator, requestedLevel, count, requestedType);
        if (mixedRawProblems.length) {
          problems = mixedRawProblems.map((problem) => normalizeProblem(problem, {
            level: requestedLevel,
            type: requestedType
          }));
        }
      }

      if (!problems.length) {
        for (let i = 0; i < count; i += 1) {
          problems.push(normalizeProblem(generator(), {
            level: requestedLevel,
            type: requestedType
          }));
        }
      }
    } finally {
      if (options.level !== undefined && oldLevel !== null) writeBinding('currentLevel', oldLevel);
      if (options.type !== undefined && oldType !== null) writeBinding('currentType', oldType);
    }

    const explicitInstruction = problems
      .map((problem) => problem.instructionText || problem.instruction)
      .filter(Boolean);
    let sharedInstruction = explicitInstruction.length === problems.length && new Set(explicitInstruction).size === 1
      ? explicitInstruction[0]
      : '';

    if (!sharedInstruction && problems.length > 1) {
      const split = problems.map((problem) => splitQuestionInstruction(problem.question));
      if (split.every(Boolean)) {
        const uniqueInstructions = new Set(split.map((item) => item.instruction));
        if (uniqueInstructions.size === 1) {
          sharedInstruction = split[0].instruction;
          problems.forEach((problem, index) => {
            problem.question = split[index].question;
            problem.questionText = textFromHtml(problem.question);
            problem.instruction = sharedInstruction;
            problem.instructionText = sharedInstruction;
          });
        }
      }
    }

    return {
      ok: true,
      version: VERSION,
      ...getState(),
      level: requestedLevel,
      type: requestedType,
      instruction: sharedInstruction,
      count: problems.length,
      problems
    };
  }

  function installSharedInstructionLift() {
    if (document.documentElement.dataset.kaizenSharedInstructionLift === 'true') return;
    document.documentElement.dataset.kaizenSharedInstructionLift = 'true';

    const style = document.createElement('style');
    style.textContent = `
      .kaizen-shared-instruction{margin:0 0 14px;padding:11px 15px;border-radius:8px;background:#eefbfb;border:1px solid #bceeed;border-left:4px solid #17b8b3;color:#1a365d;font-weight:800;text-align:center}
    `;
    document.head.appendChild(style);

    function lift(root = document) {
      const list = root.querySelector?.('#problem-list') || document.getElementById('problem-list');
      if (!list || list.dataset.kaizenInstructionLifted === 'true') return;
      const questionNodes = [...list.children]
        .map((item) => item.querySelector?.('.question-text, .equation, .expression, .calculation, .sequence'))
        .filter(Boolean);
      if (questionNodes.length < 2) return;

      const split = questionNodes.map((node) => splitQuestionInstruction(node.innerHTML));
      const createdInstruction = list.parentElement?.querySelector('.kaizen-shared-instruction[data-kaizen-created="true"]');
      if (!split.every(Boolean)) {
        createdInstruction?.remove();
        return;
      }
      const uniqueInstructions = new Set(split.map((item) => item.instruction));
      if (uniqueInstructions.size !== 1) {
        createdInstruction?.remove();
        return;
      }

      const instruction = split[0].instruction;
      let instructionEl = document.getElementById('set-instruction') || list.parentElement?.querySelector('.kaizen-shared-instruction');
      if (!instructionEl) {
        instructionEl = document.createElement('div');
        instructionEl.className = 'kaizen-shared-instruction';
        instructionEl.dataset.kaizenCreated = 'true';
        list.parentElement?.insertBefore(instructionEl, list);
      }
      instructionEl.textContent = instruction;
      instructionEl.classList.add('visible');

      questionNodes.forEach((node, index) => {
        node.innerHTML = split[index].question;
      });
      list.dataset.kaizenInstructionLifted = 'true';
    }

    let liftQueued = false;
    let isLifting = false;

    function isProblemListMutation(mutation) {
      if (mutation.target?.id === 'problem-list') return true;
      return [...mutation.addedNodes].some((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return false;
        return node.id === 'problem-list' ||
          node.classList?.contains('problem-item') ||
          Boolean(node.querySelector?.('#problem-list, .problem-item'));
      });
    }

    function queueLift() {
      if (isLifting || liftQueued) return;
      liftQueued = true;
      window.requestAnimationFrame(() => {
        liftQueued = false;
        const list = document.getElementById('problem-list');
        if (!list) return;
        isLifting = true;
        try {
          delete list.dataset.kaizenInstructionLifted;
          lift(document);
        } finally {
          isLifting = false;
        }
      });
    }

    const observer = new MutationObserver((mutations) => {
      if (mutations.some(isProblemListMutation)) queueLift();
    });
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    lift(document);
  }

  function installRepeatedTypeBadgeCleanup() {
    if (document.documentElement.dataset.kaizenTypeBadgeCleanup === 'true') return;
    document.documentElement.dataset.kaizenTypeBadgeCleanup = 'true';

    const style = document.createElement('style');
    style.textContent = `
      #problem-list .problem-type,
      .problem-item .problem-type{display:none!important}
    `;
    document.head.appendChild(style);

    function clean(root = document) {
      root.querySelectorAll?.('#problem-list .problem-type, .problem-item .problem-type').forEach((badge) => {
        badge.remove();
      });
    }

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => clean(node.nodeType === Node.ELEMENT_NODE ? node : document));
      });
    });
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    clean(document);
  }

  window.KaizenWorksheet = {
    version: VERSION,
    canGenerate,
    generate,
    getState,
    setActivity,
    getBoardSnapshot: currentBoardSnapshot,
    normalizeProblem
  };

  function requestMathRender() {
    window.setTimeout(() => {
      if (typeof window.kaizenRenderMath === 'function') {
        window.kaizenRenderMath();
        return;
      }

      const localRenderer = readBinding('reRenderMath', null);
      if (typeof localRenderer === 'function') {
        localRenderer();
        return;
      }

      if (typeof window.renderMathInElement === 'function') {
        window.renderMathInElement(document.body, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false
        });
        return;
      }

      if (window.MathJax?.typesetPromise) {
        window.MathJax.typesetPromise();
      } else if (window.MathJax?.typeset) {
        window.MathJax.typeset();
      }
    }, 0);
  }

  installWorkedStepStructure();
  installSharedInstructionLift();
  installRepeatedTypeBadgeCleanup();

  function installMixedPracticeType() {
    if (document.documentElement.dataset.kaizenMixedPracticeReady === 'true') return;
    if (!getGenerator()) return;

    let refreshingDropdown = false;
    let refreshDropdownTimer = null;

    function currentLevelValue() {
      return readBinding('currentLevel', null);
    }

    function ensureMixedMetadata() {
      const typeDescriptions = readBinding('typeDescriptions', null);
      if (typeDescriptions && typeof typeDescriptions === 'object') {
        typeDescriptions[MIXED_TYPE_ID] = {
          title: MIXED_TYPE_LABEL,
          description: 'A varied set drawn from the question types in this level.',
          preview: 'A mixed set from this level.'
        };
      }

      const typeDisplayNames = readBinding('typeDisplayNames', null);
      if (typeDisplayNames && typeof typeDisplayNames === 'object') {
        typeDisplayNames[MIXED_TYPE_ID] = MIXED_TYPE_LABEL;
      }

      const typeMeta = readBinding('typeMeta', null);
      if (typeMeta && typeof typeMeta === 'object') {
        typeMeta[MIXED_TYPE_ID] = {
          ...(typeMeta[MIXED_TYPE_ID] || {}),
          title: MIXED_TYPE_LABEL,
          description: 'A varied set drawn from the question types in this level.'
        };
      }
    }

    function standardizeMixedMetadata(typeId) {
      if (!typeId) return;
      const typeDescriptions = readBinding('typeDescriptions', null);
      if (typeDescriptions && typeof typeDescriptions === 'object') {
        typeDescriptions[typeId] = {
          ...(typeDescriptions[typeId] || {}),
          title: MIXED_TYPE_LABEL,
          description: typeDescriptions[typeId]?.description || 'A varied set drawn from the question types in this level.',
          preview: typeDescriptions[typeId]?.preview || 'A mixed set from this level.'
        };
      }

      const typeDisplayNames = readBinding('typeDisplayNames', null);
      if (typeDisplayNames && typeof typeDisplayNames === 'object') {
        typeDisplayNames[typeId] = MIXED_TYPE_LABEL;
      }

      const typeMeta = readBinding('typeMeta', null);
      if (typeMeta && typeof typeMeta === 'object') {
        typeMeta[typeId] = {
          ...(typeMeta[typeId] || {}),
          title: MIXED_TYPE_LABEL
        };
      }
    }

    function refreshDropdown() {
      if (refreshingDropdown) return false;
      refreshingDropdown = true;
      try {
        ensureMixedMetadata();
        const dropdown = document.getElementById('type-dropdown');
        if (!dropdown) return false;
        const level = currentLevelValue();
        const sourceTypes = mixedSourceTypesForLevel(level);
        if (sourceTypes.length < 2) return false;

        let hasMixedOption = false;
        Array.from(dropdown.options || []).forEach((option) => {
          const optionType = { id: option.value, label: option.textContent };
          if (!isMixedType(optionType)) return;
          hasMixedOption = true;
          if (option.textContent !== MIXED_TYPE_LABEL) {
            option.textContent = MIXED_TYPE_LABEL;
          }
          standardizeMixedMetadata(option.value);
        });

        if (!hasMixedOption) {
          const option = document.createElement('option');
          option.value = MIXED_TYPE_ID;
          option.textContent = MIXED_TYPE_LABEL;
          option.dataset.kaizenVirtualMixed = 'true';
          dropdown.appendChild(option);
        }

        return true;
      } finally {
        refreshingDropdown = false;
      }
    }

    function refreshDropdownSoon() {
      if (refreshDropdownTimer) window.clearTimeout(refreshDropdownTimer);
      refreshDropdownTimer = window.setTimeout(() => {
        refreshDropdownTimer = null;
        refreshDropdown();
      }, 0);
    }

    function shouldUseMixed() {
      return isMixedType({ id: readBinding('currentType', '') });
    }

    function defaultMixedPracticeCount() {
      const configured = Number(document.documentElement.dataset.kaizenPracticeCount);
      if (Number.isInteger(configured) && configured >= 1 && configured <= 10) return configured;
      const source = String(originalGenerateNewSet || '');
      const match = source.match(/i\s*<\s*(\d+)/);
      const count = Number(match?.[1]);
      return Number.isFinite(count) && count >= 1 && count <= 10 ? count : 5;
    }

    function generateMixedSet(count = defaultMixedPracticeCount()) {
      const generator = getGenerator();
      const level = currentLevelValue();
      const requestedMixedType = readBinding('currentType', MIXED_TYPE_ID);
      let mixedProblems = generateMixedRawProblems(generator, level, count, requestedMixedType);
      const diagramCount = Number(document.documentElement.dataset.kaizenDiagramCount);
      if (Number.isInteger(diagramCount) && diagramCount > 0 && mixedProblems.some(p => /<svg\b/i.test(p.question || p.equation || p.diagram || ''))) mixedProblems = mixedProblems.slice(0, diagramCount);
      if (!mixedProblems.length) return false;

      writeBinding('currentType', requestedMixedType);
      writeBinding('problems', mixedProblems);
      writeBinding('answersVisible', false);
      writeBinding('stepsVisible', false);

      try {
        window.eval('if (typeof updateProblemSetHeader === "function") updateProblemSetHeader(); if (typeof renderProblems === "function") renderProblems();');
      } catch (_) {
        return false;
      }

      requestMathRender();
      window.KaizenQuestionPersistence?.saveSoon?.();
      return true;
    }

    const originalGenerateNewSet = readBinding('generateNewSet', null);
    const originalSwitchLevel = readBinding('switchLevel', null);
    const originalTypeChanged = readBinding('typeChanged', null);

    window.KaizenMixedPractice = {
      id: MIXED_TYPE_ID,
      label: MIXED_TYPE_LABEL,
      refreshDropdown,
      refreshDropdownSoon,
      shouldUseMixed,
      generateMixedSet,
      _originalGenerateNewSet: originalGenerateNewSet,
      _originalSwitchLevel: originalSwitchLevel,
      _originalTypeChanged: originalTypeChanged
    };

    if (typeof originalGenerateNewSet === 'function') {
      try {
        window.eval('generateNewSet = function(){ if (window.KaizenMixedPractice?.shouldUseMixed?.()) return window.KaizenMixedPractice.generateMixedSet() || window.KaizenMixedPractice._originalGenerateNewSet(); return window.KaizenMixedPractice._originalGenerateNewSet(); }');
      } catch (_) {
        // Keep the original tool behaviour if the page does not allow reassignment.
      }
    }

    if (typeof originalSwitchLevel === 'function') {
      try {
        window.eval('switchLevel = function(level){ const result = window.KaizenMixedPractice._originalSwitchLevel(level); window.KaizenMixedPractice.refreshDropdownSoon(); return result; }');
      } catch (_) {
        // Level switching still works through the tool's original handler.
      }
    }

    if (typeof originalTypeChanged === 'function') {
      try {
        window.eval('typeChanged = function(){ const result = window.KaizenMixedPractice._originalTypeChanged(); window.KaizenMixedPractice.refreshDropdownSoon(); return result; }');
      } catch (_) {
        // Type changing still works through the tool's original handler.
      }
    }

    refreshDropdown();
    const observer = new MutationObserver((mutations) => {
      if (refreshingDropdown) return;
      if (mutations.some((mutation) => mutation.target?.id === 'type-dropdown' || [...mutation.addedNodes].some((node) => node.nodeType === Node.ELEMENT_NODE && (node.id === 'type-dropdown' || node.querySelector?.('#type-dropdown'))))) {
        refreshDropdownSoon();
      }
    });
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    document.documentElement.dataset.kaizenMixedPracticeReady = 'true';
  }

  function installTeacherExampleMode() {
    if (document.documentElement.dataset.teacherExampleReady === 'true') return;
    if (!document.querySelector('.action-buttons')) return;
    if (typeof readBinding('generateProblem', null) !== 'function') return;
    if (typeof readBinding('renderProblems', null) !== 'function') return;

    const originalGenerateNewSet = readBinding('generateNewSet', null);
    const originalShowBlankPage = readBinding('showBlankPage', null);
    if (typeof originalGenerateNewSet !== 'function') return;

    let exampleMode = false;

    const style = document.createElement('style');
    style.textContent = `
      .teacher-mode-switch{display:inline-flex;align-items:center;gap:3px;padding:3px;border:1px solid #cbd5e0;border-radius:7px;background:#fff;box-shadow:0 1px 3px rgba(26,54,93,.08)}
      .teacher-mode-switch .btn{min-width:auto;padding:7px 11px;border-radius:5px;font-size:.86em;color:#1a365d;background:#edf2f7}
      .teacher-mode-switch .btn.active{background:#17b8b3;color:#fff;box-shadow:0 0 0 2px rgba(23,184,179,.18)}
      .teacher-mode-switch .btn:not(.active):hover{background:#e2e8f0}
      html.teacher-example-mode .problem-list{display:grid;grid-template-columns:minmax(320px,760px) minmax(120px,1fr);gap:12px;align-items:start}
      html.teacher-example-mode .problem-item{grid-column:1;min-height:260px}
      html.teacher-example-mode .shape-row{grid-template-columns:minmax(240px,320px) minmax(140px,1fr)}
      html.teacher-example-mode .shape-diagram{width:min(320px,100%);height:auto;min-height:190px}
      html.teacher-example-mode .equation{font-size:1.15em}
      html.teacher-example-mode .problem-number{min-width:34px;height:34px;font-size:1.08em}
      html.teacher-example-mode .set-instruction::after{content:" Teacher Example mode: one question is shown for modelling.";display:block;font-weight:700;color:#6f4cc3;margin-top:3px}
      @media (max-width:760px){html.teacher-example-mode .problem-list{grid-template-columns:1fr}html.teacher-example-mode .problem-item{grid-column:auto}}
    `;
    document.head.appendChild(style);

    const switchControl = document.createElement('div');
    switchControl.className = 'teacher-mode-switch';
    switchControl.setAttribute('role', 'group');
    switchControl.setAttribute('aria-label', 'Question display mode');

    const practiceButton = document.createElement('button');
    practiceButton.type = 'button';
    practiceButton.className = 'btn';
    practiceButton.textContent = 'Practice Set';
    practiceButton.title = 'Show the normal full practice set';

    const exampleButton = document.createElement('button');
    exampleButton.type = 'button';
    exampleButton.className = 'btn';
    exampleButton.textContent = 'One Example';
    exampleButton.title = 'Show one teacher example question';

    switchControl.append(practiceButton, exampleButton);

    function setButtonState() {
      practiceButton.classList.toggle('active', !exampleMode);
      exampleButton.classList.toggle('active', exampleMode);
      practiceButton.setAttribute('aria-pressed', String(!exampleMode));
      exampleButton.setAttribute('aria-pressed', String(exampleMode));
      document.documentElement.classList.toggle('teacher-example-mode', exampleMode);
    }

    function generateExample() {
      const currentType = readBinding('currentType', 'select');
      if (currentType === 'select') {
        if (typeof originalShowBlankPage === 'function') originalShowBlankPage();
        return;
      }

      writeBinding('problems', []);
      writeBinding('answersVisible', false);
      writeBinding('stepsVisible', false);

      if (isMixedType({ id: currentType })) {
        const mixedProblem = generateMixedRawProblems(getGenerator(), readBinding('currentLevel', null), 1, currentType)[0];
        if (mixedProblem) {
          writeBinding('problems', [mixedProblem]);
          try {
            window.eval('if (typeof updateProblemSetHeader === "function") updateProblemSetHeader(); if (typeof renderProblems === "function") renderProblems();');
          } catch (_) {
            originalGenerateNewSet();
          }
        } else {
          originalGenerateNewSet();
        }
      } else {
        try {
          window.eval('problems.push(generateProblem()); renderProblems();');
        } catch (_) {
          originalGenerateNewSet();
        }
      }
      requestMathRender();
      window.KaizenQuestionPersistence?.saveSoon?.();
      document.documentElement.classList.add('teacher-example-mode');
    }

    window.KaizenTeacherExample = {
      isActive: () => exampleMode,
      generate: () => (exampleMode ? generateExample() : originalGenerateNewSet()),
      setActive(value, options = {}) {
        exampleMode = Boolean(value);
        setButtonState();
        if (options.regenerate === false) return;
        if (exampleMode) generateExample();
        else originalGenerateNewSet();
      }
    };

    try {
      window.eval('generateNewSet = function(){ return window.KaizenTeacherExample.generate(); }');
    } catch (_) {
      return;
    }

    practiceButton.addEventListener('click', () => window.KaizenTeacherExample.setActive(false));
    exampleButton.addEventListener('click', () => window.KaizenTeacherExample.setActive(true));

    const actionGroups = Array.from(document.querySelectorAll('.action-buttons'));
    const targetGroup = actionGroups.find((group) => group.querySelector('[onclick*="generateNewSet"]')) || actionGroups[actionGroups.length - 1];
    targetGroup?.appendChild(switchControl);

    setButtonState();
    document.documentElement.dataset.teacherExampleReady = 'true';
  }

  function toolStateKey() {
    const cleanPath = location.pathname.replace(/\/index\.html$/i, '').replace(/\/$/, '') || location.pathname;
    return `kaizen:tool-board:${cleanPath}`;
  }

  function isClassroomSession() {
    try {
      if (window.self !== window.top) {
        const parentHash = window.parent?.location?.hash || '';
        return parentHash.replace(/^#\/?/, '').startsWith('classroom/');
      }
    } catch (_) {
      // If the frame cannot read the parent, keep the tool in normal fresh-start mode.
    }
    try {
      return new URLSearchParams(location.search).get('kaizenClassroom') === '1';
    } catch (_) {
      return false;
    }
  }

  function readStoredBoard() {
    try {
      return JSON.parse(sessionStorage.getItem(toolStateKey()) || 'null');
    } catch (_) {
      return null;
    }
  }

  function serialiseProblems(problems) {
    try {
      return JSON.parse(JSON.stringify(problems || []));
    } catch (_) {
      return [];
    }
  }

  function visibleState() {
    const answerCount = document.querySelectorAll('.problem-answer.visible, .answer-section.visible').length;
    const stepCount = document.querySelectorAll('.steps-section.visible, .solution-section.visible').length;
    return {
      answersVisible: Boolean(answerCount || readBinding('answersVisible', false)),
      stepsVisible: Boolean(stepCount || readBinding('stepsVisible', false))
    };
  }

  function currentBoardSnapshot() {
    const problems = serialiseProblems(readBinding('problems', []));
    const currentType = readBinding('currentType', 'select');
    if (!Array.isArray(problems) || !problems.length || !currentType || currentType === 'select') return null;
    const visibility = visibleState();
    return {
      version: VERSION,
      savedAt: new Date().toISOString(),
      path: location.pathname,
      title: getToolTitle(),
      level: readBinding('currentLevel', null),
      type: currentType,
      problems,
      answersVisible: visibility.answersVisible,
      stepsVisible: visibility.stepsVisible,
      teacherExampleMode: Boolean(window.KaizenTeacherExample?.isActive?.())
    };
  }

  let boardPersistenceSuppressed = false;

  function writeStoredBoard(snapshot) {
    if (boardPersistenceSuppressed) return false;
    try {
      if (!snapshot) {
        sessionStorage.removeItem(toolStateKey());
        return false;
      }
      sessionStorage.setItem(toolStateKey(), JSON.stringify(snapshot));
      return true;
    } catch (_) {
      return false;
    }
  }

  function clearStoredBoard() {
    boardPersistenceSuppressed = true;
    try {
      sessionStorage.removeItem(toolStateKey());
      localStorage.removeItem(toolStateKey());
    } catch (_) {
      // Storage is optional; clearing should never block the tool.
    }
  }

  function syncLevelDisplay(level) {
    if (level == null) return;
    const levelConfigs = readBinding('levelConfigs', {});
    const config = levelConfigs?.[level];
    document.querySelectorAll('.tab').forEach((tab, index) => {
      const action = tab.getAttribute('onclick') || '';
      const matchesAction = action.includes(`switchLevel(${JSON.stringify(level)}`) || action.includes(`switchLevel(${level}`);
      tab.classList.toggle('active', matchesAction || index + 1 === Number(level));
    });
    const title = document.getElementById('level-title');
    const description = document.getElementById('level-description');
    if (title && config?.title) title.textContent = config.title;
    if (description && config?.description) description.textContent = config.description;
  }

  function syncTypeDropdown(type, level) {
    const dropdown = document.getElementById('type-dropdown');
    if (!dropdown || !type) return;
    const levelConfigs = readBinding('levelConfigs', {});
    const typeDisplayNames = readBinding('typeDisplayNames', {});
    const typeNames = readBinding('typeNames', {});
    const typeMeta = readBinding('typeMeta', {});
    const config = levelConfigs?.[level];
    const types = normalizeTypes(config, typeDisplayNames, typeMeta);
    if (types.length) {
      dropdown.innerHTML = '';
      const placeholder = document.createElement('option');
      placeholder.value = 'select';
      placeholder.textContent = 'Select Question Type';
      dropdown.appendChild(placeholder);
      types.forEach((item) => {
        const label = typeNames?.[item.id] || item.label || prettifyType(item.id);
        const option = document.createElement('option');
        option.value = String(item.id);
        option.textContent = label;
        dropdown.appendChild(option);
      });
    }
    if (type && !Array.from(dropdown.options).some((option) => option.value === type)) {
      const option = document.createElement('option');
      option.value = type;
      option.textContent = typeNames?.[type] || typeDisplayNames?.[type] || prettifyType(type);
      dropdown.appendChild(option);
    }
    if (Array.from(dropdown.options).some((option) => option.value === type)) {
      dropdown.value = type;
    }
  }

  function syncVisiblePanels(snapshot) {
    writeBinding('answersVisible', Boolean(snapshot.answersVisible));
    writeBinding('stepsVisible', Boolean(snapshot.stepsVisible));
    const answerSelectors = '.problem-answer, .answer-section';
    const stepSelectors = '.steps-section, .solution-section';
    document.querySelectorAll(answerSelectors).forEach((element) => {
      element.classList.toggle('visible', Boolean(snapshot.answersVisible));
    });
    document.querySelectorAll(stepSelectors).forEach((element) => {
      element.classList.toggle('visible', Boolean(snapshot.stepsVisible));
    });
  }

  function restoreStoredBoard() {
    if (!isClassroomSession()) return false;
    const snapshot = readStoredBoard();
    if (!snapshot || snapshot.path !== location.pathname || !Array.isArray(snapshot.problems) || !snapshot.problems.length) return false;

    writeBinding('currentLevel', snapshot.level);
    writeBinding('currentType', snapshot.type);
    writeBinding('problems', serialiseProblems(snapshot.problems));
    writeBinding('answersVisible', false);
    writeBinding('stepsVisible', false);

    syncLevelDisplay(snapshot.level);
    syncTypeDropdown(snapshot.type, snapshot.level);

    try {
      window.eval('if (typeof renderProblems === "function") renderProblems();');
    } catch (_) {
      return false;
    }

    syncVisiblePanels(snapshot);
    if (snapshot.teacherExampleMode && window.KaizenTeacherExample?.setActive) {
      window.KaizenTeacherExample.setActive(true, { regenerate: false });
    }
    requestMathRender();
    document.dispatchEvent(new CustomEvent('kaizen:classroom-board-restored', { detail: snapshot }));
    return true;
  }

  function installQuestionPersistence() {
    if (document.documentElement.dataset.kaizenQuestionPersistence === 'true') return;
    document.documentElement.dataset.kaizenQuestionPersistence = 'true';

    if (!isClassroomSession()) {
      clearStoredBoard();
      window.KaizenQuestionPersistence = {
        saveNow: () => false,
        saveSoon: () => false,
        restoreBoard: () => false,
        clear: clearStoredBoard,
        key: toolStateKey(),
        disabled: true
      };
      return;
    }

    let saveTimer = null;
    const saveNow = () => writeStoredBoard(currentBoardSnapshot());
    const saveSoon = () => {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveNow, 120);
      return true;
    };

    window.KaizenQuestionPersistence = {
      saveNow,
      saveSoon,
      restoreBoard: restoreStoredBoard,
      clear: clearStoredBoard,
      key: toolStateKey(),
      disabled: false
    };

    restoreStoredBoard();
    ['click', 'change', 'input'].forEach((eventName) => {
      document.addEventListener(eventName, saveSoon, true);
    });
    if (document.body) {
      const observer = new MutationObserver(saveSoon);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveNow();
    });
    window.addEventListener('pagehide', saveNow);
    window.addEventListener('beforeunload', saveNow);
    window.setTimeout(saveNow, 250);
  }

  function safeFileName(value) {
    return String(value || 'kaizen-board')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'kaizen-board';
  }

  function collectPageCss() {
    return Array.from(document.styleSheets).map((sheet) => {
      try {
        return Array.from(sheet.cssRules || []).map((rule) => rule.cssText).join('\n');
      } catch (_) {
        return '';
      }
    }).join('\n');
  }

  function openPrintableSnapshot(target, css) {
    const snapshot = window.open('', '_blank');
    if (!snapshot) {
      window.alert('The browser blocked the snapshot window. Allow pop-ups for this site or use your browser screenshot tool.');
      return;
    }
    const clone = target.cloneNode(true);
    snapshot.document.write(`<!doctype html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${textFromHtml(getToolTitle())} snapshot</title>
        <style>${css}</style>
        <style>
          body{margin:0;background:#fff;padding:18px}
          .teacher-tab,.sidebar,.sidebar-overlay,.timer-modal{display:none!important}
          .container{max-width:none!important;box-shadow:none!important}
          .problem-answer,.steps-section{break-inside:avoid}
        </style>
      </head>
      <body>${clone.outerHTML}</body>
      </html>`);
    snapshot.document.close();
    snapshot.focus();
  }

  async function downloadBoardImage() {
    const target = document.querySelector('.container') || document.querySelector('.problems-section') || document.body;
    const css = collectPageCss() + `
      body{margin:0;background:#fff}
      .teacher-tab,.sidebar,.sidebar-overlay,.timer-modal{display:none!important}
      .container{box-shadow:none!important}
    `;

    const width = Math.ceil(Math.max(target.scrollWidth, target.getBoundingClientRect().width, 900));
    const height = Math.ceil(Math.max(target.scrollHeight, target.getBoundingClientRect().height, 500));
    const clone = target.cloneNode(true);
    const xhtml = `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;background:#fff">${clone.outerHTML}</div>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <foreignObject width="100%" height="100%">
        <html xmlns="http://www.w3.org/1999/xhtml">
          <head><style>${css}</style></head>
          <body>${xhtml}</body>
        </html>
      </foreignObject>
    </svg>`;

    try {
      const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const image = new Image();
      image.decoding = 'sync';
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0);
      URL.revokeObjectURL(url);
      const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
      if (!pngBlob) throw new Error('Could not create image.');
      const downloadUrl = URL.createObjectURL(pngBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${safeFileName(getToolTitle())}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (_) {
      openPrintableSnapshot(target, css);
    }
  }

  function installBoardCapture() {
    if (document.documentElement.dataset.kaizenBoardCapture === 'true') return;
    const actionGroups = Array.from(document.querySelectorAll('.action-buttons'));
    const targetGroup = actionGroups.find((group) => group.querySelector('[onclick*="generateNewSet"]')) || actionGroups[actionGroups.length - 1];
    if (!targetGroup) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-primary kaizen-capture-board';
    button.textContent = 'Capture';
    button.title = 'Download this exact board as an image. If image capture is blocked, a printable snapshot opens instead.';
    button.addEventListener('click', downloadBoardImage);
    targetGroup.appendChild(button);
    document.documentElement.dataset.kaizenBoardCapture = 'true';
  }

  function installToolEnhancements() {
    installMixedPracticeType();
    installTeacherExampleMode();
    installQuestionPersistence();
    installBoardCapture();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installToolEnhancements);
  } else {
    installToolEnhancements();
  }

  document.documentElement.dataset.worksheetStandard = 'ready';
  document.documentElement.dataset.worksheetCanGenerate = String(canGenerate());
  document.dispatchEvent(new CustomEvent('kaizen:worksheet-standard-ready', {
    detail: { version: VERSION }
  }));
})();
