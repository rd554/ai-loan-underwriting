/* ============================================================
   AI Loan Underwriting Demo — Script
   ============================================================ */

(function () {
  'use strict';

  /* ── Architecture Node Definitions ──
     cx, cy = center position as fraction (0–1) of container
     large  = true for the oversized orchestration hub             */
  var NODES = [
    {
      id: 'data-sources', icon: '🗂️', title: 'Data Sources',
      tooltip: 'Credit bureaus, bank statements, tax returns, employment verification, financial statements.',
      status: 'Fetching credit report…',
      cx: 0.14, cy: 0.04
    },
    {
      id: 'data-pipeline', icon: '🔄', title: 'Data Pipeline',
      tooltip: 'Cleans, normalizes, and transforms raw financial data for downstream processing.',
      status: 'Cleaning financial data…',
      cx: 0.14, cy: 0.20

    },
    {
      id: 'embedding-model', icon: '🧬', title: 'Embedding Model',
      sub: '(OpenAI, Cohere)',
      tooltip: 'Converts financial documents into vector embeddings for semantic search.',
      status: 'Generating embeddings…',
      cx: 0.50, cy: 0.20
    },
    {
      id: 'vector-db', icon: '📐', title: 'Vector Database',
      sub: '(Pinecone, Chroma)',
      tooltip: 'Stores and retrieves embeddings for high-speed similarity search.',
      status: 'Searching vector database…',
      cx: 0.88, cy: 0.20
    },
    {
      id: 'orchestration', icon: '🎛️', title: 'Orchestration',
      tooltip: 'Central coordination layer that routes data between all system components.',
      status: 'Orchestrating pipeline…',
      cx: 0.50, cy: 0.40, large: true
    },
    {
      id: 'ai-agent', icon: '🤖', title: 'AI Agent',
      tooltip: 'Autonomous agent that decides which tools and APIs to invoke for underwriting.',
      status: 'Agent reasoning…',
      cx: 0.12, cy: 0.40
    },
    {
      id: 'apis-plugins', icon: '🔌', title: 'APIs / Plugins',
      sub: '(Serp, Wolfram, Zapier)',
      tooltip: 'External APIs for additional data enrichment and verification.',
      status: 'Calling external APIs…',
      cx: 0.88, cy: 0.40
    },
    {
      id: 'llm-cache', icon: '⚡', title: 'LLM Cache',
      sub: '(Redis, SQLite)',
      tooltip: 'Caches repeated LLM calls to reduce latency and cost.',
      status: 'Checking LLM cache…',
      cx: 0.88, cy: 0.56
    },
    // {
    //   id: 'llm', icon: '🧠', title: 'LLM Processing',
    //   sub: '(OpenAI, Anthropic)',
    //   tooltip: 'Proprietary and open-source LLMs perform credit risk reasoning and scoring.',
    //   status: 'Running LLM reasoning…',
    //   cx: 0.88, cy: 0.52
    // },
    {
      id: 'llmops', icon: '📊', title: 'LLMOps',
      sub: '(W&B, MLflow)',
      tooltip: 'Tracks model performance, drift, and operational metrics.',
      status: 'Logging metrics…',
      cx: 0.88, cy: 0.70
    },
    {
      id: 'validation', icon: '🛡️', title: 'Guardrails',
      sub: '(Rebuff, LMQL)',
      tooltip: 'Enforces output constraints, fairness checks, and compliance rules.',
      status: 'Validating output…',
      cx: 0.88, cy: 0.84
    },
    {
      id: 'underwriting-app', icon: '🏦', title: 'Underwriting App',
      tooltip: 'Core loan underwriting application that assembles the final decision.',
      status: 'Preparing decision…',
      cx: 0.14, cy: 0.62
    },
    {
      id: 'decision', icon: '✅', title: 'Decision Output',
      tooltip: 'Final loan approval decision with risk score, rate, and reasoning.',
      status: 'Rendering decision…',
      cx: 0.58, cy: 0.90
    },
    // {
    //   id: 'feedback', icon: '🔁', title: 'Feedback Loop',
    //   tooltip: 'Captures user and reviewer feedback to continuously improve the model.',
    //   status: 'Recording feedback…',
    //   cx: 0.14, cy: 0.62
    // }
  ];

  /* Directed edges [from, to] */
  var EDGES = [
    ['data-sources',    'data-pipeline'],
    ['data-pipeline',    'embedding-model'],
    ['data-pipeline',   'orchestration'],
    ['embedding-model', 'vector-db'],
    ['vector-db',       'orchestration'],
    ['orchestration',   'ai-agent'],
    ['ai-agent',        'orchestration'],
    ['orchestration',   'apis-plugins'],
    ['orchestration',   'llm-cache'],
    ['llm-cache',       'llmops'],
    // ['apis-plugins',    'llm'],
    // ['llm',             'llmops'],
    ['llmops',             'validation'],
    ['validation',      'underwriting-app'],
    ['underwriting-app','decision'],
    ['underwriting-app','feedback'],
    ['feedback',        'orchestration']
  ];

  /* Sequential activation order */
  var PIPELINE = [
    'data-sources', 'data-pipeline', 'embedding-model', 'vector-db',
    'orchestration', 'ai-agent', 'apis-plugins',
    'llm-cache', 'llm', 'llmops', 'validation',
    'underwriting-app', 'feedback', 'decision'
  ];

  /* ── DOM ── */
  var form            = document.getElementById('loan-form');
  var runBtn          = document.getElementById('run-btn');
  var btnText         = runBtn.querySelector('.btn-text');
  var btnLoader       = runBtn.querySelector('.btn-loader');
  var archContainer   = document.getElementById('arch-container');
  var archNodesEl     = document.getElementById('arch-nodes');
  var archSvg         = document.getElementById('arch-svg');
  var placeholder     = document.getElementById('output-placeholder');
  var outputResults   = document.getElementById('output-results');

  var isRunning = false;
  var nodeEls   = {};
  var edgeEls   = [];

  /* ============================================================
     Build Architecture Diagram
     ============================================================ */
  function buildArchitecture() {
    archNodesEl.innerHTML = '';
    archSvg.innerHTML = '';
    nodeEls = {};
    edgeEls = [];

    var cW = archContainer.clientWidth;
    var cH = archContainer.clientHeight;
    if (!cW || !cH) return;

    var baseNodeW  = Math.max(100, Math.min(132, cW * 0.16));
    var orchW      = Math.max(160, Math.min(220, cW * 0.30));
    var nodeH      = 74;
    var orchH      = 88;

    var positions = {};

    NODES.forEach(function (n) {
      var w = n.large ? orchW : baseNodeW;
      var h = n.large ? orchH : nodeH;
      var x = Math.max(2, Math.min(cW - w - 2, n.cx * cW - w / 2));
      var y = Math.max(2, Math.min(cH - h - 2, n.cy * cH - h / 2));

      var el = document.createElement('div');
      el.className = 'arch-node' + (n.large ? ' orch-node' : '');
      el.id = 'node-' + n.id;
      el.dataset.tooltip = n.tooltip;
      el.style.left   = x + 'px';
      el.style.top    = y + 'px';
      el.style.width  = w + 'px';
      el.style.height = h + 'px';

      var inner = '<span class="node-icon">' + n.icon + '</span>' +
                  '<span class="node-title">' + n.title + '</span>';
      if (n.sub) inner += '<span class="node-sub">' + n.sub + '</span>';
      inner += '<span class="node-status" id="status-' + n.id + '"></span>';
      el.innerHTML = inner;

      archNodesEl.appendChild(el);
      nodeEls[n.id] = el;

      positions[n.id] = { cx: x + w / 2, cy: y + h / 2 };
    });

    /* SVG sizing */
    archSvg.setAttribute('viewBox', '0 0 ' + cW + ' ' + cH);
    archSvg.style.width  = cW + 'px';
    archSvg.style.height = cH + 'px';

    /* Arrowhead marker */
    var defs = svgEl('defs');
    var marker = svgEl('marker');
    marker.setAttribute('id', 'ah');
    marker.setAttribute('markerWidth', '7');
    marker.setAttribute('markerHeight', '5');
    marker.setAttribute('refX', '7');
    marker.setAttribute('refY', '2.5');
    marker.setAttribute('orient', 'auto');
    var poly = svgEl('polygon');
    poly.setAttribute('points', '0 0, 7 2.5, 0 5');
    poly.setAttribute('class', 'arrow-marker');
    marker.appendChild(poly);
    defs.appendChild(marker);
    archSvg.appendChild(defs);

    /* Draw edges */
    EDGES.forEach(function (e) {
      var f = positions[e[0]], t = positions[e[1]];
      if (!f || !t) return;

      var d = curvePath(f, t);

      var line = svgEl('path');
      line.setAttribute('d', d);
      line.setAttribute('class', 'edge-line');
      line.setAttribute('marker-end', 'url(#ah)');
      archSvg.appendChild(line);

      var circle = svgEl('circle');
      circle.setAttribute('class', 'edge-particle');
      circle.setAttribute('r', '3');
      archSvg.appendChild(circle);

      edgeEls.push({ line: line, particle: circle, from: e[0], to: e[1] });
    });
  }

  function svgEl(tag) {
    return document.createElementNS('http://www.w3.org/2000/svg', tag);
  }

  function curvePath(f, t) {
    var dx = t.cx - f.cx, dy = t.cy - f.cy;
    if (Math.abs(dy) < 15 && Math.abs(dx) < 15) {
      return 'M' + f.cx + ',' + f.cy + ' L' + t.cx + ',' + t.cy;
    }
    var cx1 = f.cx + dx * 0.35, cy1 = f.cy;
    var cx2 = t.cx - dx * 0.35, cy2 = t.cy;
    return 'M' + f.cx + ',' + f.cy + ' C' + cx1 + ',' + cy1 + ' ' + cx2 + ',' + cy2 + ' ' + t.cx + ',' + t.cy;
  }

  /* ── Particle Animation ── */
  function animateParticle(edgeObj, duration) {
    var pathEl = edgeObj.line;
    var len = pathEl.getTotalLength();
    if (!len) return;
    var c = edgeObj.particle;
    c.classList.add('moving');
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / duration, 1);
      var pt = pathEl.getPointAtLength(p * len);
      c.setAttribute('cx', pt.x);
      c.setAttribute('cy', pt.y);
      if (p < 1) requestAnimationFrame(step);
      else c.classList.remove('moving');
    }
    requestAnimationFrame(step);
  }

  /* ============================================================
     Pipeline Simulation
     ============================================================ */
  function resetPipeline() {
    NODES.forEach(function (n) {
      var el = nodeEls[n.id];
      if (el) {
        el.classList.remove('active', 'done');
        var st = document.getElementById('status-' + n.id);
        if (st) { st.textContent = ''; st.classList.remove('visible'); }
      }
    });
    edgeEls.forEach(function (e) {
      e.line.classList.remove('active', 'done');
      e.particle.classList.remove('moving');
    });
    placeholder.style.display = '';
    outputResults.classList.add('hidden');
    outputResults.classList.remove('reveal');
    var gf = document.getElementById('gauge-fill');
    if (gf) gf.style.strokeDashoffset = 157;
  }

  function activateNode(id) {
    return new Promise(function (resolve) {
      var def = NODES.find(function (n) { return n.id === id; });
      var el  = nodeEls[id];
      if (!el || !def) { resolve(); return; }

      el.classList.add('active');
      var st = document.getElementById('status-' + id);
      if (st) { st.textContent = def.status; st.classList.add('visible'); }

      edgeEls.forEach(function (e) {
        if (e.to === id) { e.line.classList.add('active'); animateParticle(e, 550); }
      });

      var delay = def.large ? 1200 : (750 + Math.random() * 350);
      setTimeout(function () {
        el.classList.remove('active');
        el.classList.add('done');
        edgeEls.forEach(function (e) {
          if (e.to === id) { e.line.classList.remove('active'); e.line.classList.add('done'); }
        });
        resolve();
      }, delay);
    });
  }

  async function runPipeline(inputs) {
    resetPipeline();
    isRunning = true;
    toggleBtn(true);

    for (var i = 0; i < PIPELINE.length; i++) {
      await activateNode(PIPELINE[i]);
    }

    showOutput(inputs);
    isRunning = false;
    toggleBtn(false);
  }

  function toggleBtn(loading) {
    runBtn.disabled = loading;
    btnText.hidden  = loading;
    btnLoader.hidden = !loading;
  }

  /* ============================================================
     Simulated Decision Output
     ============================================================ */
  function showOutput(inp) {
    placeholder.style.display = 'none';
    outputResults.classList.remove('hidden');
    outputResults.classList.add('reveal');

    var credit  = parseInt(inp.creditScore)  || 650;
    var income  = parseInt(inp.annualIncome)  || 600000;
    var loan    = parseInt(inp.loanAmount)    || 3000000;
    var emp     = inp.employmentStatus;

    /* Scoring without DTI — 100 pts total */
    var creditPts = clamp((credit - 300) / 600 * 55, 0, 55);
    var empPts    = emp === 'Full-Time' ? 20 : (emp === 'Self-Employed' || emp === 'Retired') ? 13 : emp === 'Part-Time' ? 10 : 3;
    var ltiRatio  = loan / Math.max(income, 1);
    var ltiPts    = clamp((1 - ltiRatio / 10) * 25, 0, 25);

    var total = Math.round(clamp(creditPts + empPts + ltiPts, 5, 98));

    var riskLevel, riskColor;
    if (total >= 72)      { riskLevel = 'Low';    riskColor = '#10b981'; }
    else if (total >= 45) { riskLevel = 'Medium'; riskColor = '#f59e0b'; }
    else                  { riskLevel = 'High';   riskColor = '#ef4444'; }

    var rate = 8.0 + (100 - total) * 0.06;
    rate = Math.round(rate * 10) / 10;

    var monthly = calcEMI(loan, rate, 20);

    /* Animate KPIs */
    animateVal('kpi-approval', 0, total, 900, '%');
    animateVal('kpi-rate', 0, rate, 900, '%', 1);
    animateVal('kpi-monthly', 0, monthly, 900, '', 0, '₹');

    document.getElementById('risk-label').textContent = riskLevel;
    document.getElementById('risk-label').style.color = riskColor;

    var gc = document.querySelector('.gauge-card');
    gc.className = 'result-card gauge-card';
    gc.classList.add(total >= 72 ? 'risk-low' : total >= 45 ? 'risk-med' : 'risk-high');

    var gf = document.getElementById('gauge-fill');
    gf.style.stroke = riskColor;
    setTimeout(function () { gf.style.strokeDashoffset = 157 - (total / 100) * 157; }, 60);

    /* Reasoning */
    var reasons = buildReasons(credit, income, loan, emp, ltiRatio);
    var list = document.getElementById('reasoning-list');
    list.innerHTML = '';
    reasons.forEach(function (r, i) {
      var li = document.createElement('li');
      li.textContent = r;
      li.style.animationDelay = (i * 100) + 'ms';
      li.classList.add('fade-in');
      list.appendChild(li);
    });
  }

  function buildReasons(credit, income, loan, emp, lti) {
    var r = [];
    if (credit >= 750)      r.push('Excellent CIBIL score (' + credit + ') — strong repayment history.');
    else if (credit >= 700) r.push('Good CIBIL score (' + credit + ') with positive credit history.');
    else if (credit >= 600) r.push('Fair CIBIL score (' + credit + ') — some risk factors present.');
    else                    r.push('Low CIBIL score (' + credit + ') — significant credit risk.');

    if (emp === 'Full-Time')       r.push('Full-time employment provides stable income verification.');
    else if (emp === 'Self-Employed') r.push('Self-employed income may require additional documentation.');
    else if (emp === 'Part-Time')  r.push('Part-time employment may indicate income volatility.');
    else if (emp === 'Retired')    r.push('Retirement income is stable but fixed in nature.');
    else                           r.push('Unemployed status significantly increases risk profile.');

    if (lti <= 4)      r.push('Loan-to-income ratio (' + lti.toFixed(1) + 'x) is conservative.');
    else if (lti <= 6) r.push('Loan-to-income ratio (' + lti.toFixed(1) + 'x) is moderate — standard risk.');
    else               r.push('High loan-to-income ratio (' + lti.toFixed(1) + 'x) increases default likelihood.');

    r.push('AI guardrails confirmed compliance with RBI fair-lending norms.');
    return r;
  }

  /* ── Helpers ── */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function calcEMI(principal, annualRate, years) {
    var r = annualRate / 100 / 12, n = years * 12;
    if (r === 0) return Math.round(principal / n);
    return Math.round(principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  }

  function animateVal(id, from, to, dur, suffix, dec, prefix) {
    var el = document.getElementById(id);
    if (!el) return;
    dec = dec || 0;
    prefix = prefix || '';
    var t0 = null;
    function tick(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var v = from + (to - from) * easeOut(p);
      var s = v.toFixed(dec);
      if (dec === 0 && prefix === '₹') s = Number(s).toLocaleString('en-IN');
      el.textContent = prefix + s + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* ============================================================
     Events
     ============================================================ */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (isRunning) return;
    runPipeline({
      borrowerName:     document.getElementById('borrowerName').value,
      creditScore:      document.getElementById('creditScore').value,
      annualIncome:     document.getElementById('annualIncome').value,
      loanAmount:       document.getElementById('loanAmount').value,
      employmentStatus: document.getElementById('employmentStatus').value
    });
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { if (!isRunning) buildArchitecture(); }, 200);
  });

  /* ── Init ── */
  buildArchitecture();

})();
