window.registerQuestions([
  // ==================== HCI 2026 PAPER 2: PURE MATH (Q1 - Q4) ====================
  {
    id: "HCI-2026-P2-Q1",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q1",
    category: "pure",
    topics: ["Graphs & Transformations", "Equations & Inequalities"],
    stem: "Answer the following parts on graphs and transformations.",
    parts: [
      {
        label: "(a)(i)",
        marks: 1,
        prompt: "The curve $C$ has equation $y = \\frac{kx^2 - kx + 68}{x - 2}$, where $k$ is a constant. If the equation of the oblique asymptote of $C$ is $y = 2x + 2$, state the value of $k$.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "2",
        placeholder: "Integer value",
        solution: "By long division, $y = \\frac{kx^2 - kx + 68}{x - 2} = kx + k + \\frac{2k + 68}{x - 2}$.<br>Comparing the oblique asymptote $y = kx + k$ with $y = 2x + 2$ gives $k = 2$."
      },
      {
        label: "(a)(ii)",
        marks: 3,
        prompt: "Using the value of $k$ found in part (a)(i), sketch $C$, showing clearly the coordinates of any axial intercepts and stationary points, and the equations of any asymptotes.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 260 280" width="250" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="25" y1="150" x2="245" y2="150" stroke-width="1.3"/><polyline points="239,146 245,150 239,154" fill="none" stroke-width="1.3"/><text x="249" y="153" stroke="none" font-style="italic">x</text><line x1="125" y1="272" x2="125" y2="12" stroke-width="1.3"/><polyline points="121,18 125,12 129,18" fill="none" stroke-width="1.3"/><text x="131" y="18" stroke="none" font-style="italic">y</text><text x="115" y="161" stroke="none" font-style="italic">O</text><line x1="130" y1="272" x2="130" y2="18" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="133" y="34" stroke="none" font-size="9">x = 2</text><line x1="65" y1="265" x2="187.5" y2="20" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="188" y="29" stroke="none" font-size="9">y = 2x + 2</text><polyline points="133.6,6 134.5,26.0 135.5,42.2 137.0,56.7 138.8,66.1 141.2,72.5 145.0,75.0 150.0,72.5 157.5,63.6 167.5,48.0 177.5,30.5 185.0,16.8" fill="none" stroke="#4a8fe7" stroke-width="2"/><polyline points="70.0,262.5 80.0,244.0 90.0,226.2 100.0,210.0 107.5,200.0 115.0,195.0 120.0,200.0 122.5,210.0 125.0,235.0 126.0,255.5 126.7,274" fill="none" stroke="#4a8fe7" stroke-width="2"/><circle cx="145" cy="75" r="2.6" fill="#4a8fe7" stroke="none"/><text x="148" y="86" stroke="none" font-size="9">(8, 30)</text><circle cx="115" cy="195" r="2.6" fill="#4a8fe7" stroke="none"/><text x="72" y="191" stroke="none" font-size="9">(−4, −18)</text><circle cx="125" cy="235" r="2.6" fill="#4a8fe7" stroke="none"/><text x="133" y="238" stroke="none" font-size="9">(0, −34)</text></svg>`,
        solution: "With $k = 2$, $y = \\frac{2x^2 - 2x + 68}{x - 2} = 2x + 2 + \\frac{72}{x - 2}$.<br>Asymptotes: $x = 2$ and $y = 2x + 2$.<br>$y$-intercept: when $x = 0$, $y = -34 \\implies (0, -34)$. There are no $x$-intercepts since $2x^2 - 2x + 68 = 0$ has discriminant $(-2)^2 - 4(2)(68) < 0$.<br>Stationary points: $\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2 - \\frac{72}{(x - 2)^2} = 0 \\implies x - 2 = \\pm 6$, giving local maximum $(-4, -18)$ and local minimum $(8, 30)$."
      },
      {
        label: "(a)(iii)",
        marks: 2,
        prompt: "Find the range of values of $r$, where $r > 0$, such that the equation $(x - 8)^2 + \\left(\\frac{kx^2 - kx + 68}{x - 2} - 10\\right)^2 = r^2$ has no real solutions for $x$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 260 280" width="250" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="25" y1="150" x2="245" y2="150" stroke-width="1.3"/><polyline points="239,146 245,150 239,154" fill="none" stroke-width="1.3"/><text x="249" y="153" stroke="none" font-style="italic">x</text><line x1="125" y1="272" x2="125" y2="12" stroke-width="1.3"/><polyline points="121,18 125,12 129,18" fill="none" stroke-width="1.3"/><text x="131" y="18" stroke="none" font-style="italic">y</text><line x1="130" y1="272" x2="130" y2="18" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.6"/><line x1="65" y1="265" x2="187.5" y2="20" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.6"/><polyline points="133.6,6 134.5,26.0 135.5,42.2 137.0,56.7 138.8,66.1 141.2,72.5 145.0,75.0 150.0,72.5 157.5,63.6 167.5,48.0 177.5,30.5 185.0,16.8" fill="none" stroke="#4a8fe7" stroke-width="2"/><polyline points="70.0,262.5 80.0,244.0 90.0,226.2 100.0,210.0 107.5,200.0 115.0,195.0 120.0,200.0 122.5,210.0 125.0,235.0 126.0,255.5 126.7,274" fill="none" stroke="#4a8fe7" stroke-width="2"/><circle cx="145" cy="125" r="50" fill="rgba(207,86,82,0.08)" stroke="#cf5652" stroke-width="1.6"/><circle cx="145" cy="125" r="2.3" fill="#cf5652" stroke="none"/><text x="149" y="128" stroke="none" font-size="9" fill="#cf5652">(8, 10)</text><circle cx="145" cy="75" r="2.6" fill="#4a8fe7" stroke="none"/><text x="149" y="72" stroke="none" font-size="9">(8, 30)</text><text x="149" y="186" stroke="none" font-size="9" fill="#cf5652">(8, −10)</text></svg>`,
        solution: "Substituting $y = \\frac{2x^2 - 2x + 68}{x - 2}$ gives the circle $(x - 8)^2 + (y - 10)^2 = r^2$ with centre $(8, 10)$ and radius $r$.<br>For $x > 2$, $y \\ge 30$ (minimum at $(8, 30)$), and for $x < 2$, $y \\le -18$ (maximum at $(-4, -18)$). Thus the minimum distance from $(8, 10)$ to $C$ is $30 - 10 = 20$ at $(8, 30)$.<br>Hence the circle does not intersect $C$ (no real solutions for $x$) when $0 < r < 20$."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "The graph of $y = \\mathrm{f}(x)$ is transformed onto the graph of $y = \\mathrm{g}(x)$ in a sequence of three transformations. The graph of $y = \\mathrm{f}(x)$ is first transformed onto the graph of $y = \\mathrm{f}(x) + 1$, followed by a reflection in the $x$-axis and is finally transformed onto the graph of $y = \\mathrm{g}(x)$ by transformation $T$. A point $P$ with coordinates $(a, b)$ lies on the graph of $y = \\mathrm{f}(x)$. $P$ is mapped onto a point $Q$ with coordinates $(a - 1, m)$, where $Q$ lies on the graph of $y = \\mathrm{g}(x)$. Find $m$ in terms of $b$ and describe $T$.",
        type: "self",
        solution: "Tracking the point $P(a, b)$:<br>$(a, b)$ → $(a, b + 1)$ (translation of $1$ unit in the $+y$-direction)<br>$(a, b + 1)$ → $(a, -b - 1)$ (reflection in the $x$-axis)<br>$(a, -b - 1)$ → $(a - 1, m)$ under $T$.<br>Hence $m = -b - 1$, and transformation $T$ is a translation of $1$ unit in the negative $x$-direction."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q2",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q2",
    category: "pure",
    topics: ["Vectors"],
    stem: "Relative to the origin $O$, the fixed points $A$ and $B$ have position vectors $\\mathbf{a}$ and $\\mathbf{b}$ respectively. It is given that $\\mathbf{a}$ and $\\mathbf{b}$ are non-zero and non-parallel vectors.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "The variable point $R$ has position vector $\\mathbf{r}$. Given that $(\\mathbf{r} - \\mathbf{a}) \\times (\\mathbf{a} - \\mathbf{b}) = \\mathbf{0}$, describe geometrically the set of all possible positions of $R$.",
        type: "self",
        solution: "$(\\mathbf{r} - \\mathbf{a}) \\times (\\mathbf{a} - \\mathbf{b}) = \\mathbf{0} \\implies \\mathbf{r} - \\mathbf{a}$ is parallel to $\\mathbf{a} - \\mathbf{b}$, so $\\mathbf{r} = \\mathbf{a} + \\lambda(\\mathbf{a} - \\mathbf{b})$ for $\\lambda \\in \\mathbb{R}$.<br>Thus $R$ is the set of points lying on the line that passes through $A$ and is parallel to vector $AB$ (i.e., the line passing through $A$ and $B$)."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "The variable point $P$ has position vector $\\mathbf{p}$. Given that $(\\mathbf{p} - \\mathbf{a}) \\cdot (\\mathbf{a} \\times \\mathbf{b}) = 0$, describe geometrically the set of all possible positions of $P$.",
        type: "self",
        solution: "$(\\mathbf{p} - \\mathbf{a}) \\cdot (\\mathbf{a} \\times \\mathbf{b}) = 0 \\implies \\mathbf{p} \\cdot (\\mathbf{a} \\times \\mathbf{b}) = \\mathbf{a} \\cdot (\\mathbf{a} \\times \\mathbf{b})$. Since $\\mathbf{a}$ is perpendicular to $\\mathbf{a} \\times \\mathbf{b}$, $\\mathbf{a} \\cdot (\\mathbf{a} \\times \\mathbf{b}) = 0$, so $\\mathbf{p} \\cdot (\\mathbf{a} \\times \\mathbf{b}) = 0$.<br>Thus $P$ is the set of points lying on the plane perpendicular to $\\mathbf{a} \\times \\mathbf{b}$ that passes through the origin $O$ (and contains $A$ and $B$)."
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "The variable point $Q$ with position vector $\\mathbf{q}$ lies on a plane $\\Pi$ with the equation $\\mathbf{q} \\cdot (\\mathbf{a} \\times \\mathbf{b}) = |\\mathbf{a} \\times \\mathbf{b}|$. Describe geometrically the relationship between $\\Pi$ and the set of all possible positions of $P$ found in part (b).",
        type: "self",
        solution: "Dividing by $|\\mathbf{a} \\times \\mathbf{b}|$ gives $\\mathbf{q} \\cdot \\frac{\\mathbf{a} \\times \\mathbf{b}}{|\\mathbf{a} \\times \\mathbf{b}|} = 1$.<br>Thus $\\Pi$ is a plane with normal $\\mathbf{a} \\times \\mathbf{b}$ at a perpendicular distance of $1$ unit from the origin.<br>Hence $\\Pi$ is parallel to the plane found in part (b), and the two planes are $1$ unit apart."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q3",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q3",
    category: "pure",
    topics: ["Differentiation", "Graphs & Transformations"],
    stem: "The curve $C$ has parametric equations $$x = 2\\mathrm{e}^t - 1, \\quad y = 3\\mathrm{e}^{2t}, \\quad t \\ge -1.$$",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Sketch $C$, showing clearly the exact coordinates of any end points and axial intercepts.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 260 190" width="245" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="20" y1="160" x2="245" y2="160" stroke-width="1.3"/><polyline points="239,156 245,160 239,164" fill="none" stroke-width="1.3"/><text x="249" y="163" stroke="none" font-style="italic">x</text><line x1="90" y1="180" x2="90" y2="14" stroke-width="1.3"/><polyline points="86,20 90,14 94,20" fill="none" stroke-width="1.3"/><text x="96" y="19" stroke="none" font-style="italic">y</text><text x="79" y="172" stroke="none" font-style="italic">O</text><polyline points="64.9,142.9 75.8,137.2 90,128.5 109.0,114.6 128.0,98.3 137.5,89.1 156.5,69.0 175.5,46.3 189.8,27.6" fill="none" stroke="#4a8fe7" stroke-width="2"/><circle cx="64.9" cy="142.9" r="3" fill="#4a8fe7" stroke="none"/><text x="8" y="138" stroke="none" font-size="9">(2/e − 1, 3/e²)</text><circle cx="90" cy="128.5" r="2.6" fill="#4a8fe7" stroke="none"/><text x="97" y="135" stroke="none" font-size="9">(0, 3/4)</text></svg>`,
        solution: "When $t = -1$, $x = \\frac{2}{\\mathrm{e}} - 1 \\approx -0.264$ and $y = \\frac{3}{\\mathrm{e}^2} \\approx 0.406$, giving the closed end point $\\left(\\frac{2}{\\mathrm{e}} - 1, \\frac{3}{\\mathrm{e}^2}\\right)$.<br>When $x = 0$, $2\\mathrm{e}^t - 1 = 0 \\implies \\mathrm{e}^t = \\frac{1}{2}$, so $y = 3\\left(\\frac{1}{2}\\right)^2 = \\frac{3}{4}$, giving $y$-intercept $\\left(0, \\frac{3}{4}\\right)$.<br>Since $y = 3\\mathrm{e}^{2t} > 0$, there is no $x$-intercept. As $t$ increases without bound, both $x$ and $y$ increase without bound."
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "$P$ is a point on $C$ with parameter $p$. Show that the equation of the tangent at $P$ is $y = k\\mathrm{e}^p(x - \\mathrm{e}^p + 1)$, where $k$ is a constant to be determined.",
        type: "self",
        solution: "$\\frac{\\mathrm{d}x}{\\mathrm{d}t} = 2\\mathrm{e}^t$ and $\\frac{\\mathrm{d}y}{\\mathrm{d}t} = 6\\mathrm{e}^{2t}$, so $\\frac{\\mathrm{d}y}{\\mathrm{d}x} = \\frac{6\\mathrm{e}^{2t}}{2\\mathrm{e}^t} = 3\\mathrm{e}^t$.<br>At $t = p$, $P$ has coordinates $(2\\mathrm{e}^p - 1, 3\\mathrm{e}^{2p})$ and gradient $3\\mathrm{e}^p$.<br>Equation of tangent at $P$:<br>$y - 3\\mathrm{e}^{2p} = 3\\mathrm{e}^p(x - (2\\mathrm{e}^p - 1))$<br>$y = 3\\mathrm{e}^p x - 6\\mathrm{e}^{2p} + 3\\mathrm{e}^p + 3\\mathrm{e}^{2p} = 3\\mathrm{e}^p(x - \\mathrm{e}^p + 1)$.<br>Hence $k = 3$ (shown)."
      },
      {
        label: "(c)",
        marks: 5,
        prompt: "The tangent to the curve at $P\\left(\\frac{1}{2}, \\frac{27}{16}\\right)$ meets the $x$-axis at point $A$. Find the area of the triangle $OAP$ where $O$ is the origin. Give your answer in exact form.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "27/128",
        placeholder: "Exact fraction",
        solutionSvg: `<svg viewBox="0 0 260 190" width="245" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="90,160 66.2,160 137.5,89.1" fill="rgba(91,155,213,0.22)" stroke="none"/><line x1="20" y1="160" x2="245" y2="160" stroke-width="1.3"/><polyline points="239,156 245,160 239,164" fill="none" stroke-width="1.3"/><text x="249" y="163" stroke="none" font-style="italic">x</text><line x1="90" y1="180" x2="90" y2="14" stroke-width="1.3"/><polyline points="86,20 90,14 94,20" fill="none" stroke-width="1.3"/><text x="96" y="19" stroke="none" font-style="italic">y</text><text x="93" y="172" stroke="none" font-style="italic">O</text><polyline points="64.9,142.9 75.8,137.2 90,128.5 109.0,114.6 128.0,98.3 137.5,89.1 156.5,69.0 175.5,46.3 189.8,27.6" fill="none" stroke="#4a8fe7" stroke-width="2"/><line x1="56" y1="170.2" x2="175.5" y2="51.3" stroke="#cf5652" stroke-width="1.5"/><line x1="90" y1="160" x2="137.5" y2="89.1" stroke="#2c2925" stroke-width="1.1"/><circle cx="137.5" cy="89.1" r="2.8" fill="#4a8fe7" stroke="none"/><text x="143" y="96" stroke="none" font-size="9">P(1/2, 27/16)</text><circle cx="66.2" cy="160" r="2.6" fill="#cf5652" stroke="none"/><text x="36" y="173" stroke="none" font-size="9">A(−1/4, 0)</text></svg>`,
        solution: "At $P\\left(\\frac{1}{2}, \\frac{27}{16}\\right)$, $2\\mathrm{e}^p - 1 = \\frac{1}{2} \\implies \\mathrm{e}^p = \\frac{3}{4}$.<br>Substituting into $y = 3\\mathrm{e}^p(x - \\mathrm{e}^p + 1)$ gives tangent $y = \\frac{9}{4}\\left(x + \\frac{1}{4}\\right) = \\frac{9}{4}x + \\frac{9}{16}$.<br>When $y = 0$, $x = -\\frac{1}{4}$, so $A\\left(-\\frac{1}{4}, 0\\right)$.<br>Area of △$OAP$ $= \\frac{1}{2} \\times OA \\times y_P = \\frac{1}{2} \\times \\frac{1}{4} \\times \\frac{27}{16} = \\frac{27}{128}$."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q4",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q4",
    category: "pure",
    topics: ["Integration"],
    stem: "Evaluate and apply the following integrals.",
    parts: [
      {
        label: "(a)(i)",
        marks: 3,
        prompt: "By expressing $\\frac{2x}{\\sqrt{-x^2 + 2x}} = \\frac{(ax - a) + a}{\\sqrt{-x^2 + 2x}}$, where $a \\in \\mathbb{Z}^+$, find $\\int \\frac{2x}{\\sqrt{-x^2 + 2x}}\\,\\mathrm{d}x$.",
        type: "auto",
        mode: "antiderivative",
        domainPoints: [0.3, 0.8, 1.4],
        answer: "-2*sqrt(2*x - x^2) + 2*asin(x - 1)",
        placeholder: "Expression in x + c",
        solution: "Taking $a = 2$, $\\frac{2x}{\\sqrt{-x^2 + 2x}} = \\frac{(2x - 2) + 2}{\\sqrt{-x^2 + 2x}}$.<br>$$\\int \\frac{2x}{\\sqrt{-x^2 + 2x}}\\,\\mathrm{d}x = -\\int (-x^2 + 2x)^{-1/2}(-2x + 2)\\,\\mathrm{d}x + \\int \\frac{2}{\\sqrt{1 - (x - 1)^2}}\\,\\mathrm{d}x$$<br>$$= -2\\sqrt{2x - x^2} + 2\\sin^{-1}(x - 1) + C.$$"
      },
      {
        label: "(a)(ii)",
        marks: 3,
        prompt: "Show by integration that $\\int 2\\sin^{-1}(x - 1)\\,\\mathrm{d}x$ can be expressed as $a(x - 1)\\sin^{-1}(x - 1) + a\\sqrt{2x - x^2} + C$.",
        type: "self",
        solution: "Integrating by parts with $u = 2\\sin^{-1}(x - 1)$ and $\\frac{\\mathrm{d}v}{\\mathrm{d}x} = 1$:<br>$$\\int 2\\sin^{-1}(x - 1)\\,\\mathrm{d}x = 2x\\sin^{-1}(x - 1) - \\int \\frac{2x}{\\sqrt{1 - (x - 1)^2}}\\,\\mathrm{d}x$$<br>$$= 2x\\sin^{-1}(x - 1) - \\left[-2\\sqrt{2x - x^2} + 2\\sin^{-1}(x - 1)\\right] + C$$<br>$$= 2(x - 1)\\sin^{-1}(x - 1) + 2\\sqrt{2x - x^2} + C$$ (with $a = 2$, shown)."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "Use the substitution $u = \\ln x$ to find $\\int \\frac{\\tan(\\ln x)}{x}\\,\\mathrm{d}x$.",
        type: "auto",
        mode: "antiderivative",
        domainPoints: [1, 2, 3],
        answer: "-ln(abs(cos(ln(x))))",
        placeholder: "Expression in x + c",
        solution: "Let $u = \\ln x \\implies \\frac{\\mathrm{d}u}{\\mathrm{d}x} = \\frac{1}{x} \\implies \\mathrm{d}u = \\frac{1}{x}\\,\\mathrm{d}x$.<br>$$\\int \\frac{\\tan(\\ln x)}{x}\\,\\mathrm{d}x = \\int \\tan u\\,\\mathrm{d}u = \\ln|\\sec u| + C = \\ln|\\sec(\\ln x)| + C = -\\ln|\\cos(\\ln x)| + C.$$"
      },
      {
        label: "(c)",
        marks: 4,
        prompt: "Hence find the exact area bounded by the graphs of $y = 2\\sin^{-1}(x - 1)$, $y = \\frac{\\tan(\\ln x)}{x}$, and the line $x = 1 + \\frac{1}{\\sqrt{2}}$.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "pi/(2*sqrt(2)) + sqrt(2) - 2 + ln(cos(ln(1 + 1/sqrt(2))))",
        placeholder: "Exact value",
        solutionSvg: `<svg viewBox="0 0 280 200" width="265" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="98.0,155.0 123.5,138.4 149.0,121.5 174.5,103.7 200.0,84.2 218.2,68.6 218.2,135.9 200.0,137.5 174.5,140.2 149.0,143.6 123.5,148.3 98.0,155.0" fill="rgba(91,155,213,0.22)" stroke="none"/><line x1="20" y1="155" x2="265" y2="155" stroke-width="1.3"/><polyline points="259,151 265,155 259,159" fill="none" stroke-width="1.3"/><text x="268" y="158" stroke="none" font-style="italic">x</text><polyline points="55.5,182.8 72.5,171.6 98.0,155.0 123.5,138.4 149.0,121.5 174.5,103.7 200.0,84.2 218.2,68.6 242.5,43.2" fill="none" stroke="#4a8fe7" stroke-width="2"/><polyline points="55.5,176.7 72.5,165.6 98.0,155.0 123.5,148.3 149.0,143.6 174.5,140.2 200.0,137.5 218.2,135.9 242.5,134.0 259.5,132.8" fill="none" stroke="#cf5652" stroke-width="1.8"/><line x1="218.2" y1="30" x2="218.2" y2="165" stroke="#4ca885" stroke-width="1.6"/><circle cx="98" cy="155" r="2.6" fill="#2c2925" stroke="none"/><text x="76" y="170" stroke="none" font-size="9">(1, 0)</text><text x="195" y="175" stroke="none" font-size="9" fill="#4ca885">x = 1 + 1/√2</text><text x="128" y="64" stroke="none" font-size="9" fill="#4a8fe7">y = 2 sin⁻¹(x − 1)</text><text x="200" y="126" stroke="none" font-size="9" fill="#cf5652">y = tan(ln x)/x</text></svg>`,
        solution: "The two curves intersect at $(1, 0)$, and on $\\left[1, 1 + \\frac{1}{\\sqrt{2}}\\right]$, $2\\sin^{-1}(x - 1) \\ge \\frac{\\tan(\\ln x)}{x}$.<br>$$\\text{Area} = \\int_1^{1 + \\frac{1}{\\sqrt{2}}} \\left[2\\sin^{-1}(x - 1) - \\frac{\\tan(\\ln x)}{x}\\right]\\,\\mathrm{d}x$$<br>$$= \\left[2(x - 1)\\sin^{-1}(x - 1) + 2\\sqrt{2x - x^2} - \\ln|\\sec(\\ln x)|\\right]_1^{1 + \\frac{1}{\\sqrt{2}}}$$<br>$$= \\left[2\\left(\\frac{1}{\\sqrt{2}}\\right)\\left(\\frac{\\pi}{4}\\right) + 2\\sqrt{1 - \\frac{1}{2}} - \\ln\\left(\\sec\\left(\\ln\\left(1 + \\frac{1}{\\sqrt{2}}\\right)\\right)\\right)\\right] - [0 + 2 - 0]$$<br>$$= \\frac{\\pi}{2\\sqrt{2}} + \\frac{2}{\\sqrt{2}} - 2 - \\ln\\left(\\sec\\left(\\ln\\left(1 + \\frac{1}{\\sqrt{2}}\\right)\\right)\\right).$$"
      }
    ]
  },

  // ==================== HCI 2026 PAPER 2: STATISTICS (Q5 - Q10) ====================
  {
    id: "HCI-2026-P2-Q5",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q5",
    category: "stats",
    topics: ["Permutations & Combinations", "Probability"],
    stem: "A product development company requires $12$ of its employees, consisting of $3$ employees from the Engineering department, $4$ employees from the Marketing department and $5$ employees from the Programming department, to do a presentation at a new product launch.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Before the launch starts, the employees are seated in a row such that the $3$ employees from the Engineering department must be separated and the $4$ employees from the Marketing department must be together. Find the number of ways in which the $12$ employees can be seated.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "3628800",
        placeholder: "Integer value",
        solution: "Treat the $4$ Marketing employees as $1$ unit ($4!$ internal arrangements), and arrange this unit with the $5$ Programming employees in $6!$ ways.<br>Insert the $3$ Engineering employees into $3$ of the $7$ gaps in ${}^7C_3 \\times 3!$ ways.<br>Total $= 4! \\times 6! \\times {}^7C_3 \\times 3! = 3\\,628\\,800$."
      },
      {
        label: "(b)",
        marks: 1,
        prompt: "After their presentations, $4$ employees are selected for a Q&amp;A session. Find the number of ways to select the $4$ employees for the Q&amp;A session without any restrictions.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "495",
        placeholder: "Integer value",
        solution: "Number of ways $= {}^{12}C_4 = 495$."
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "Find the probability that the Q&amp;A session consists of at least one employee from each of the three departments.",
        type: "auto",
        mode: "number",
        answer: "6/11",
        placeholder: "Exact or 3 s.f.",
        solution: "The department counts (E, M, Pr) must be a permutation of $(2, 1, 1)$:<br>$(2, 1, 1): {}^3C_2 \\times {}^4C_1 \\times {}^5C_1 = 60$<br>$(1, 2, 1): {}^3C_1 \\times {}^4C_2 \\times {}^5C_1 = 90$<br>$(1, 1, 2): {}^3C_1 \\times {}^4C_1 \\times {}^5C_2 = 120$<br>Required probability $= \\frac{60 + 90 + 120}{495} = \\frac{270}{495} = \\frac{6}{11} \\approx 0.545$ (3 s.f.)."
      },
      {
        label: "(d)",
        marks: 2,
        prompt: "After the launch and Q&amp;A session, all the $12$ employees proceed to a celebratory dinner. They are seated at a round table. Find the probability that there are exactly $2$ employees between two particular employees from the Marketing department.",
        type: "auto",
        mode: "number",
        answer: "2/11",
        placeholder: "Exact or 3 s.f.",
        solution: "Fix one of the two particular Marketing employees at a seat. There are $11$ remaining seats for the other Marketing employee, of which $2$ seats ($3$ places clockwise or $3$ places anticlockwise) leave exactly $2$ employees between them.<br>Required probability $= \\frac{2}{11}$."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q6",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q6",
    category: "stats",
    topics: ["Discrete Random Variables", "Sampling & CLT"],
    stem: "A game involves drawing two cards without replacement from a deck containing a total of $6$ cards where three of the cards are marked '1', two of the cards are marked '2', and one of the cards is marked '3'. The score, $X$, obtained is the sum of the two numbers of the two cards drawn.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Show that $\\mathrm{P}(X = 4) = \\frac{4}{15}$.",
        type: "self",
        solution: "Sum $4$ occurs from $(1, 3)$, $(3, 1)$, or $(2, 2)$:<br>$$\\mathrm{P}(X = 4) = \\frac{3}{6} \\times \\frac{1}{5} \\times 2 + \\frac{2}{6} \\times \\frac{1}{5} = \\frac{1}{5} + \\frac{1}{15} = \\frac{4}{15}\\text{ (shown).}$$"
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "Find the probability distribution of $X$.",
        type: "self",
        solution: "$\\mathrm{P}(X = 2) = \\frac{3}{6} \\times \\frac{2}{5} = \\frac{1}{5}$,<br>$\\mathrm{P}(X = 3) = \\frac{3}{6} \\times \\frac{2}{5} \\times 2 = \\frac{2}{5}$,<br>$\\mathrm{P}(X = 4) = \\frac{4}{15}$,<br>$\\mathrm{P}(X = 5) = \\frac{2}{6} \\times \\frac{1}{5} \\times 2 = \\frac{2}{15}$.<div class='q-table-wrap'><table class='q-table'><tr><th>$x$</th><td>$2$</td><td>$3$</td><td>$4$</td><td>$5$</td></tr><tr><th>$\\mathrm{P}(X=x)$</th><td>$\\frac{1}{5}$</td><td>$\\frac{2}{5}$</td><td>$\\frac{4}{15}$</td><td>$\\frac{2}{15}$</td></tr></table></div>"
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "Find the values of $\\mathrm{E}(X)$ and $\\mathrm{Var}(X)$.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "E(X) =", answer: "10/3", placeholder: "Exact or 3 s.f." },
          { label: "Var(X) =", answer: "8/9", placeholder: "Exact or 3 s.f." }
        ],
        solution: "$\\mathrm{E}(X) = 2\\left(\\frac{1}{5}\\right) + 3\\left(\\frac{2}{5}\\right) + 4\\left(\\frac{4}{15}\\right) + 5\\left(\\frac{2}{15}\\right) = \\frac{10}{3}$.<br>$\\mathrm{E}(X^2) = 4\\left(\\frac{1}{5}\\right) + 9\\left(\\frac{2}{5}\\right) + 16\\left(\\frac{4}{15}\\right) + 25\\left(\\frac{2}{15}\\right) = 12$.<br>$\\mathrm{Var}(X) = 12 - \\left(\\frac{10}{3}\\right)^2 = \\frac{8}{9}$."
      },
      {
        label: "(d)",
        marks: 2,
        prompt: "Given that now the game is repeated $100$ times and the score for each round is recorded, find the probability that the mean score of the $100$ rounds is more than $3.4$.",
        type: "auto",
        mode: "number",
        answer: "0.23975006",
        placeholder: "3 s.f.",
        solution: "Since $n = 100$ is large, by the Central Limit Theorem, $\\bar{X} \\sim \\mathrm{N}\\left(\\frac{10}{3}, \\frac{8/9}{100}\\right) = \\mathrm{N}\\left(\\frac{10}{3}, \\frac{2}{225}\\right)$ approximately.<br>$$\\mathrm{P}(\\bar{X} > 3.4) = 0.240\\text{ (3 s.f.).}$$"
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q7",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q7",
    category: "stats",
    topics: ["Hypothesis Testing", "Sampling & CLT"],
    stem: "A lighting manufacturer claims that their fluorescent lamps have a population mean lifetime of $9000$ hours under standard operating conditions. The quality control team took a random sample of $50$ fluorescent lamps and recorded the lifetime. The lifetime, $x$ hours, of the $50$ fluorescent lamps are summarised as follows:$$\\sum(x - 9000) = -250, \\quad \\sum(x - 9000)^2 = 36530$$",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Find the unbiased estimates of the population mean and variance.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "Mean =", answer: "8995", exactRequired: true, placeholder: "Exact value" },
          { label: "Variance =", answer: "720", exactRequired: true, placeholder: "Exact value" }
        ],
        solution: "$\\bar{x} = 9000 + \\frac{-250}{50} = 8995$.<br>$s^2 = \\frac{1}{49}\\left[36530 - \\frac{(-250)^2}{50}\\right] = \\frac{35280}{49} = 720$."
      },
      {
        label: "(b)",
        marks: 5,
        prompt: "Test at $5\\%$ level of significance if the manufacturer has overstated his claim.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 300 150" width="285" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="28.4,122.0 28.4,121.5 43.6,120.3 58.8,117.1 74.0,110.1 87.5,99.3 87.5,122.0" fill="rgba(207,86,82,0.28)" stroke="none"/><polyline points="28.4,121.5 36.0,121.0 43.6,120.3 51.2,119.0 58.8,117.1 66.4,114.2 74.0,110.1 81.6,104.6 89.2,97.6 96.8,89.1 104.4,79.3 112.0,68.8 119.6,58.3 127.2,48.7 134.8,41.0 142.4,36.0 150.0,34.2 157.6,36.0 165.2,41.0 172.8,48.7 180.4,58.3 188.0,68.8 195.6,79.3 203.2,89.1 210.8,97.6 218.4,104.6 226.0,110.1 233.6,114.2 241.2,117.1 248.8,119.0 256.4,120.3 264.0,121.0 271.6,121.5" fill="none" stroke="#4ca885" stroke-width="1.8"/><line x1="20" y1="122" x2="282" y2="122" stroke-width="1.3"/><line x1="150" y1="22" x2="150" y2="122" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.6"/><text x="150" y="136" text-anchor="middle" stroke="none">0</text><line x1="87.5" y1="99.3" x2="87.5" y2="122" stroke="#cf5652" stroke-width="1.4"/><text x="72" y="136" text-anchor="middle" stroke="none" font-size="9" fill="#cf5652">−1.645</text><line x1="99.9" y1="85.2" x2="99.9" y2="122" stroke="#4a8fe7" stroke-dasharray="3,2" stroke-width="1.4"/><text x="114" y="136" text-anchor="middle" stroke="none" font-size="9" fill="#4a8fe7">z = −1.32</text><text x="66" y="116" text-anchor="middle" stroke="none" font-size="9" fill="#cf5652">0.05</text><text x="255" y="136" stroke="none" font-style="italic">z</text></svg>`,
        solution: "Let $\\mu$ and $\\sigma^2$ be the population mean and variance of $X$.<br>$\\mathrm{H}_0: \\mu = 9000$, $\\mathrm{H}_1: \\mu < 9000$.<br>Since $n = 50$ is large, by the Central Limit Theorem, $\\bar{X} \\sim \\mathrm{N}\\left(\\mu, \\frac{\\sigma^2}{50}\\right)$ approximately.<br>Test statistic: $Z = \\frac{\\bar{X} - \\mu}{S / \\sqrt{50}} \\sim \\mathrm{N}(0, 1)$ approximately.<br>Observed $z = \\frac{8995 - 9000}{\\sqrt{720 / 50}} = -1.318$ (or $p$-value $= 0.0938$ (3 s.f.)).<br>Since $p$-value $= 0.0938 > 0.05$ (or $z = -1.32 > -1.6449$), we do not reject $\\mathrm{H}_0$ at the $5\\%$ level of significance.<br>There is insufficient evidence to conclude that the population mean lifetime of the fluorescent lamps is less than $9000$ hours."
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "Explain what $p$-value means in the context of the question.",
        type: "self",
        solution: "The $p$-value of $0.0938$ is the probability of observing a sample mean lifetime of $8995$ hours or less in a random sample of $50$ fluorescent lamps, assuming the population mean lifetime is $9000$ hours."
      },
      {
        label: "(d)",
        marks: 1,
        prompt: "Explain whether using a sample of $15$ would have been sufficient for the quality control team to carry out the hypothesis test.",
        type: "self",
        solution: "No. Since the distribution of the lifetime of fluorescent lamps is unknown, a large sample size is needed to apply the Central Limit Theorem to approximate the distribution of the sample mean as normal. A sample size of $15$ is not sufficiently large."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q8",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q8",
    category: "stats",
    topics: ["Correlation & Regression"],
    stem: "A biologist is investigating the relationship between the light intensity level, $x$ (in arbitrary units), and the growth rate, $y$ (in mm/month), of a coral species. Samples of this coral species are placed in a controlled environment and exposed to $10$ different light intensity levels for a fixed period. The growth rates of the samples are measured. The results are shown in the table below.<div class='q-table-wrap'><table class='q-table'><tr><th>$x$</th><td>$1$</td><td>$2$</td><td>$3$</td><td>$4$</td><td>$5$</td><td>$6$</td><td>$7$</td><td>$8$</td><td>$9$</td><td>$10$</td></tr><tr><th>$y$</th><td>$4.0$</td><td>$6.2$</td><td>$9.4$</td><td>$13.2$</td><td>$7.8$</td><td>$15.0$</td><td>$18.0$</td><td>$21.1$</td><td>$23.0$</td><td>$28.0$</td></tr></table></div>The product moment correlation coefficient between $x$ and $y$ is $0.922$, correct to $3$ significant figures.",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "Draw the scatter diagram for these values, labelling the axes clearly. What do the scatter diagram and product moment correlation coefficient suggest about the relationship between the light intensity level and growth rate? Justify your answer.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 200" width="305" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="40" y1="175" x2="310" y2="175" stroke-width="1.3"/><polyline points="304,171 310,175 304,179" fill="none" stroke-width="1.3"/><line x1="45" y1="182" x2="45" y2="16" stroke-width="1.3"/><polyline points="41,22 45,16 49,22" fill="none" stroke-width="1.3"/><text x="306" y="191" stroke="none" font-style="italic">x</text><text x="51" y="21" stroke="none" font-style="italic">y (mm/month)</text><line x1="70" y1="175" x2="70" y2="155" stroke-dasharray="3,2" stroke-width="0.9" opacity="0.5"/><line x1="45" y1="155" x2="70" y2="155" stroke-dasharray="3,2" stroke-width="0.9" opacity="0.5"/><line x1="295" y1="175" x2="295" y2="35" stroke-dasharray="3,2" stroke-width="0.9" opacity="0.5"/><line x1="45" y1="35" x2="295" y2="35" stroke-dasharray="3,2" stroke-width="0.9" opacity="0.5"/><text x="70" y="188" text-anchor="middle" stroke="none" font-size="9">1</text><text x="295" y="188" text-anchor="middle" stroke="none" font-size="9">10</text><text x="40" y="158" text-anchor="end" stroke="none" font-size="9">4.0</text><text x="40" y="38" text-anchor="end" stroke="none" font-size="9">28.0</text><g fill="#4ca885" stroke="none"><circle cx="70" cy="155" r="2.6"/><circle cx="95" cy="144" r="2.6"/><circle cx="120" cy="128" r="2.6"/><circle cx="145" cy="109" r="2.6"/><circle cx="170" cy="136" r="2.6"/><circle cx="195" cy="100" r="2.6"/><circle cx="220" cy="85" r="2.6"/><circle cx="245" cy="69.5" r="2.6"/><circle cx="270" cy="60" r="2.6"/><circle cx="295" cy="35" r="2.6"/></g></svg>`,
        solution: "From the scatter diagram, $x$ and $y$ follow a linear trend (with one outlier). Together with $r = 0.922$ (close to $1$), this suggests a strong positive linear relationship between the light intensity level and growth rate."
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "The biologist wishes to find the light intensity level required to achieve a target coral growth rate of $25\\text{ mm/month}$. State, with justification, the appropriate regression line that the biologist should use.",
        type: "self",
        solution: "The regression line of $y$ on $x$ should be used, because the light intensity level $x$ is the independent (controlled) variable and the growth rate $y$ is the dependent variable."
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "The biologist checks the results and one of the values of $y$ appears to be an outlier. Indicate the corresponding point on your diagram in part (a) by labelling it $P$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 200" width="305" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="40" y1="175" x2="310" y2="175" stroke-width="1.3"/><polyline points="304,171 310,175 304,179" fill="none" stroke-width="1.3"/><line x1="45" y1="182" x2="45" y2="16" stroke-width="1.3"/><polyline points="41,22 45,16 49,22" fill="none" stroke-width="1.3"/><text x="306" y="191" stroke="none" font-style="italic">x</text><text x="51" y="21" stroke="none" font-style="italic">y (mm/month)</text><text x="70" y="188" text-anchor="middle" stroke="none" font-size="9">1</text><text x="295" y="188" text-anchor="middle" stroke="none" font-size="9">10</text><text x="40" y="158" text-anchor="end" stroke="none" font-size="9">4.0</text><text x="40" y="38" text-anchor="end" stroke="none" font-size="9">28.0</text><g fill="#4ca885" stroke="none"><circle cx="70" cy="155" r="2.6"/><circle cx="95" cy="144" r="2.6"/><circle cx="120" cy="128" r="2.6"/><circle cx="145" cy="109" r="2.6"/><circle cx="195" cy="100" r="2.6"/><circle cx="220" cy="85" r="2.6"/><circle cx="245" cy="69.5" r="2.6"/><circle cx="270" cy="60" r="2.6"/><circle cx="295" cy="35" r="2.6"/></g><circle cx="170" cy="136" r="2.6" fill="#cf5652" stroke="none"/><circle cx="170" cy="136" r="6" fill="none" stroke="#cf5652" stroke-width="1.5"/><text x="179" y="140" stroke="none" font-style="italic" fill="#cf5652">P(5, 7.8)</text></svg>`,
        solution: "The outlier $P$ is at $(5, 7.8)$."
      },
      {
        label: "(d)",
        marks: 3,
        prompt: "Omit $P$ for the rest of the question. Use your calculator to find the equation of the least squares regression line suggested in part (b). State the value of the product moment correlation coefficient.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 200" width="305" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="40" y1="175" x2="310" y2="175" stroke-width="1.3"/><polyline points="304,171 310,175 304,179" fill="none" stroke-width="1.3"/><line x1="45" y1="182" x2="45" y2="16" stroke-width="1.3"/><polyline points="41,22 45,16 49,22" fill="none" stroke-width="1.3"/><text x="306" y="191" stroke="none" font-style="italic">x</text><text x="51" y="21" stroke="none" font-style="italic">y (mm/month)</text><text x="70" y="188" text-anchor="middle" stroke="none" font-size="9">1</text><text x="295" y="188" text-anchor="middle" stroke="none" font-size="9">10</text><text x="40" y="158" text-anchor="end" stroke="none" font-size="9">4.0</text><text x="40" y="38" text-anchor="end" stroke="none" font-size="9">28.0</text><line x1="57.5" y1="160.8" x2="307.5" y2="37.3" stroke="#4a8fe7" stroke-width="1.6"/><g fill="#4ca885" stroke="none"><circle cx="70" cy="155" r="2.6"/><circle cx="95" cy="144" r="2.6"/><circle cx="120" cy="128" r="2.6"/><circle cx="145" cy="109" r="2.6"/><circle cx="195" cy="100" r="2.6"/><circle cx="220" cy="85" r="2.6"/><circle cx="245" cy="69.5" r="2.6"/><circle cx="270" cy="60" r="2.6"/><circle cx="295" cy="35" r="2.6"/></g></svg>`,
        solution: "Omitting $(5, 7.8)$, the least squares regression line of $y$ on $x$ is:<br>$$y = 2.47x + 1.6$$<br>The product moment correlation coefficient is $r = 0.990$ (3 s.f.)."
      },
      {
        label: "(e) Estimate",
        marks: 1,
        prompt: "Use the equation of the least squares regression line to estimate the growth rate of the coral species (in mm/month) when the light intensity level is $12$.",
        type: "auto",
        mode: "number",
        answer: "31.24",
        placeholder: "Exact or 3 s.f.",
        solution: "When $x = 12$, $y = 2.47(12) + 1.6 = 31.24\\text{ mm/month}$ (or $31.2$ to 3 s.f.)."
      },
      {
        label: "(e) Reliability",
        marks: 1,
        prompt: "Explain whether you would expect this estimate to be reliable.",
        type: "self",
        solution: "It is not reliable because $x = 12$ lies outside the given data range of $[1, 10]$ (extrapolation)."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q9",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q9",
    category: "stats",
    topics: ["Binomial Distribution", "Probability"],
    stem: "A football academy uses a penalty-taking test to scout new male players. For a typical candidate, the probability of scoring a goal in a single penalty is $p$. The number of goals scored in a set of $n$ penalties is denoted by $X$.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "State, in context, two assumptions required for $X$ to be well-modelled by a binomial distribution.",
        type: "self",
        solution: "1. The probability of a candidate scoring a goal is constant for every penalty kick.<br>2. The outcome of each penalty kick is independent of the outcome of any other penalty kick."
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "Assume now that $X$ follows a binomial distribution. The probability of a candidate, Albert, scoring a goal in a single penalty is $0.65$. Albert takes a set of $15$ penalties. Find the most likely number of goals scored by Albert.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "10",
        placeholder: "Integer value",
        solution: "$X \\sim \\mathrm{B}(15, 0.65)$.<br>From GC: $\\mathrm{P}(X = 9) = 0.1906$, $\\mathrm{P}(X = 10) = 0.2123$, $\\mathrm{P}(X = 11) = 0.1792$.<br>Hence the most likely number of goals scored is $10$."
      },
      {
        label: "(c)",
        marks: 3,
        prompt: "The probability of another candidate, Bob, scoring a goal in a single penalty is $p$. It is known that in a set of $10$ penalties, the most likely number of goals scored by Bob is $3$. Find the range of values of $p$.",
        type: "self",
        solution: "Let $Y \\sim \\mathrm{B}(10, p)$. Since the mode is $3$:<br>$\\mathrm{P}(Y = 3) > \\mathrm{P}(Y = 2) \\implies {}^{10}C_3 p^3 (1-p)^7 > {}^{10}C_2 p^2 (1-p)^8 \\implies 120p > 45(1-p) \\implies p > \\frac{3}{11}$.<br>$\\mathrm{P}(Y = 3) > \\mathrm{P}(Y = 4) \\implies {}^{10}C_3 p^3 (1-p)^7 > {}^{10}C_4 p^4 (1-p)^6 \\implies 120(1-p) > 210p \\implies p < \\frac{4}{11}$.<br>Hence $\\frac{3}{11} < p < \\frac{4}{11}$."
      },
      {
        label: "(d)",
        marks: 4,
        prompt: "To be recruited, a candidate must pass a Two-Stage Trial:<br>• Stage 1: A candidate takes a set of $10$ penalties. If he scores more than $7$ goals, he is recruited immediately.<br>• Stage 2: If a candidate scores $5$ to $7$ goals in a set of $10$ penalties in Stage 1, he takes another set of $10$ penalties. If he scores more than $5$ goals in the second set of penalties, he is recruited.<br>• Otherwise, he is not recruited.<br>A candidate is known to have been recruited. If $p = 0.6$, calculate the probability that he was recruited only after Stage 2.",
        type: "auto",
        mode: "number",
        answer: "0.71609",
        placeholder: "3 s.f.",
        solution: "Let $A \\sim \\mathrm{B}(10, 0.6)$.<br>$\\mathrm{P}(\\text{recruited in Stage 1}) = \\mathrm{P}(A \\ge 8) = 1 - \\mathrm{P}(A \\le 7) = 0.16729$.<br>$\\mathrm{P}(\\text{go to Stage 2}) = \\mathrm{P}(5 \\le A \\le 7) = 0.66647$.<br>$\\mathrm{P}(\\text{pass Stage 2}) = \\mathrm{P}(A \\ge 6) = 1 - \\mathrm{P}(A \\le 5) = 0.63310$.<br>$$\\mathrm{P}(\\text{Stage 2} \\mid \\text{Recruited}) = \\frac{0.66647 \\times 0.63310}{0.16729 + 0.66647 \\times 0.63310} = 0.71609 \\approx 0.716\\text{ (3 s.f.).}$$"
      },
      {
        label: "(e)",
        marks: 1,
        prompt: "After $100$ candidates completed Stage 1 of their trial, the academy analysed the distribution of the number of goals scored out of a set of $10$ penalties. It was found that this distribution has two modes — one at $3$ goals and one at $8$ goals. Discuss whether this observation is consistent with the population following a single binomial distribution.",
        type: "self",
        solution: "No. For a single binomial distribution, if there are two modes, they must be adjacent integers. Since $3$ and $8$ are not adjacent, the bimodal data does not support the population following a single binomial distribution."
      }
    ]
  },
  {
    id: "HCI-2026-P2-Q10",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 2",
    qNum: "Q10",
    category: "stats",
    topics: ["Normal Distribution", "Binomial Distribution"],
    stem: "<em>In this question, you should state the parameters of any distribution that you use.</em><br>Two machines, A and B, produce bolts. The masses in grams of bolts from machines A and B follow the distributions $A \\sim \\mathrm{N}(\\mu, \\sigma_1^2)$ and $B \\sim \\mathrm{N}(\\mu, \\sigma_2^2)$ respectively. It is also given that $\\sigma_1 < \\sigma_2$.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "On the same axes, sketch the distribution curves for the masses of the bolts produced by machines A and B.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 170" width="305" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="25" y1="140" x2="295" y2="140" stroke-width="1.3"/><polyline points="289,136 295,140 289,144" fill="none" stroke-width="1.3"/><line x1="160" y1="22" x2="160" y2="140" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.6"/><polyline points="54.4,140.0 61.0,140.0 67.6,140.0 74.2,139.9 80.8,139.8 87.4,139.6 94.0,138.8 100.6,137.3 107.2,134.2 113.8,128.6 120.4,119.5 127.0,106.3 133.6,89.5 140.2,70.8 146.8,53.4 153.4,40.8 160.0,36.3 166.6,40.8 173.2,53.4 179.8,70.8 186.4,89.5 193.0,106.3 199.6,119.5 206.2,128.6 212.8,134.2 219.4,137.3 226.0,138.8 232.6,139.6 239.2,139.8 245.8,139.9 252.4,140.0 259.0,140.0 265.6,140.0" fill="none" stroke="#cf5652" stroke-width="1.8"/><polyline points="54.4,139.6 61.0,139.2 67.6,138.6 74.2,137.6 80.8,136.1 87.4,133.9 94.0,130.6 100.6,126.3 107.2,120.8 113.8,114.0 120.4,106.3 127.0,98.1 133.6,89.8 140.2,82.2 146.8,76.2 153.4,72.2 160.0,70.9 166.6,72.2 173.2,76.2 179.8,82.2 186.4,89.8 193.0,98.1 199.6,106.3 206.2,114.0 212.8,120.8 219.4,126.3 226.0,130.6 232.6,133.9 239.2,136.1 245.8,137.6 252.4,138.6 259.0,139.2 265.6,139.6" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><text x="172" y="42" stroke="none" fill="#cf5652" font-weight="bold">A</text><text x="200" y="92" stroke="none" fill="#4a8fe7" font-weight="bold">B</text><text x="160" y="155" text-anchor="middle" stroke="none">μ</text><text x="94" y="155" text-anchor="middle" stroke="none" font-size="9" fill="#cf5652">μ−3σ₁</text><text x="226" y="155" text-anchor="middle" stroke="none" font-size="9" fill="#cf5652">μ+3σ₁</text><text x="61" y="155" text-anchor="middle" stroke="none" font-size="9" fill="#4a8fe7">μ−3σ₂</text><text x="259" y="155" text-anchor="middle" stroke="none" font-size="9" fill="#4a8fe7">μ+3σ₂</text></svg>`,
        solution: "Both curves are bell-shaped and symmetrical about $x = \\mu$. Since $\\sigma_1 < \\sigma_2$, curve $A$ is taller and narrower than curve $B$, while curve $B$ is wider and shorter."
      },
      {
        label: "(b) Show",
        marks: 1,
        prompt: "It is given that $1.08\\left[\\mathrm{P}(|B - \\mu| \\le \\sigma_1)\\right] = \\mathrm{P}(|B - \\mu| \\le \\sigma_2)$. Show that $1.08\\left[\\mathrm{P}(|B - \\mu| \\le \\sigma_1)\\right] = \\mathrm{P}(|Z| \\le 1)$.",
        type: "self",
        solution: "Standardising $B \\sim \\mathrm{N}(\\mu, \\sigma_2^2)$ with $Z = \\frac{B - \\mu}{\\sigma_2} \\sim \\mathrm{N}(0, 1)$:<br>$$1.08\\left[\\mathrm{P}(|B - \\mu| \\le \\sigma_1)\\right] = \\mathrm{P}\\left(\\frac{|B - \\mu|}{\\sigma_2} \\le \\frac{\\sigma_2}{\\sigma_2}\\right) = \\mathrm{P}(|Z| \\le 1)\\text{ (shown).}$$"
      },
      {
        label: "(b) Find ratio",
        marks: 2,
        prompt: "Hence find $\\frac{\\sigma_1}{\\sigma_2}$, correct to $4$ decimal places.",
        type: "auto",
        mode: "number",
        dp: 4,
        answer: "0.90045136",
        placeholder: "4 d.p.",
        solution: "$\\mathrm{P}(|Z| \\le 1) = 0.6826895$, so $\\mathrm{P}(|B - \\mu| \\le \\sigma_1) = \\frac{0.6826895}{1.08} = 0.632120$.<br>Standardising: $\\mathrm{P}\\left(|Z| \\le \\frac{\\sigma_1}{\\sigma_2}\\right) = 0.632120 \\implies \\frac{\\sigma_1}{\\sigma_2} = 0.90045 \\approx 0.9005$ (4 d.p.)."
      },
      {
        label: "(c)(i)",
        marks: 1,
        prompt: "It is now given that $A \\sim \\mathrm{N}(50, 2^2)$. A bolt is accepted if its mass is between $47\\text{ g}$ and $53\\text{ g}$. Find the probability that the mass of a randomly chosen bolt from machine A is acceptable.",
        type: "auto",
        mode: "number",
        answer: "0.866386",
        placeholder: "3 s.f.",
        solution: "For $A \\sim \\mathrm{N}(50, 2^2)$, $\\mathrm{P}(47 < A < 53) = 0.86639 \\approx 0.866$ (3 s.f.)."
      },
      {
        label: "(c)(ii)",
        marks: 3,
        prompt: "Find the probability that, out of $15$ randomly chosen bolts from machine A, the last bolt is the third bolt that is rejected.",
        type: "auto",
        mode: "number",
        answer: "0.0388272",
        placeholder: "3 s.f.",
        solution: "Let $p_{\\text{rej}} = 1 - \\mathrm{P}(47 < A < 53) = 0.133614$. Let $X$ be the number of rejected bolts out of the first $14$ bolts, so $X \\sim \\mathrm{B}(14, 0.133614)$.<br>Required probability $= \\mathrm{P}(X = 2) \\times p_{\\text{rej}} = {}^{14}C_2 (0.133614)^2 (0.866386)^{12} \\times 0.133614 = 0.0388$ (3 s.f.)."
      },
      {
        label: "(d)",
        marks: 4,
        prompt: "The mass of an empty box is normally distributed with mean $500\\text{ g}$ and standard deviation $\\sigma\\text{ g}$. $100$ bolts are randomly selected from machine A and placed into a randomly selected empty box. The total mass of the empty box and the $100$ bolts is denoted by $T$. Given that the probability that $T$ differs from its mean by less than $0.25\\text{ kg}$ is at least $0.95$, find the range of values of $\\sigma$.",
        type: "self",
        solution: "Let $E \\sim \\mathrm{N}(500, \\sigma^2)$ be the mass of an empty box and $T = A_1 + A_2 + \\dots + A_{100} + E$.<br>Then $T \\sim \\mathrm{N}(100(50) + 500, 100(2^2) + \\sigma^2)$, i.e. $T \\sim \\mathrm{N}(5500, 400 + \\sigma^2)$.<br>Since $0.25\\text{ kg} = 250\\text{ g}$, we require $\\mathrm{P}(|T - 5500| < 250) \\ge 0.95$.<br>Standardising: $\\mathrm{P}\\left(|Z| < \\frac{250}{\\sqrt{400 + \\sigma^2}}\\right) \\ge 0.95 \\implies \\frac{250}{\\sqrt{400 + \\sigma^2}} \\ge 1.959964$.<br>Thus $400 + \\sigma^2 \\le 16269.86 \\implies \\sigma^2 \\le 15869.86 \\implies \\sigma \\le 125.976$.<br>Since $\\sigma > 0$, the range is $0 < \\sigma \\le 125$ (3 s.f.)."
      }
    ]
  }
]);
