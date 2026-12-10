window.registerQuestions([
  {
    id: "NJC-2026-P1-Q1",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q1",
    category: "pure",
    topics: ["Complex Numbers"],
    stem: "The complex numbers $z$ and $w$ satisfy the following equations.<br>$$zw^* = 5 - 5\\mathrm{i}$$ $$z - 2w = 1 - 3\\mathrm{i}$$",
    parts: [
      {
        label: "(Full)",
        marks: 5,
        prompt: "Solve the simultaneous equations, giving your answers in the form $x + \\mathrm{i}y$ where $x$ and $y$ are real numbers.",
        type: "self",
        solution: "From the second equation, $z = 2w + 1 - 3\\mathrm{i}$.<br>Substituting into $zw^* = 5 - 5\\mathrm{i}$:<br>$$(2w + 1 - 3\\mathrm{i})w^* = 5 - 5\\mathrm{i} \\implies 2|w|^2 + (1 - 3\\mathrm{i})w^* = 5 - 5\\mathrm{i}.$$<br>Let $w = a + \\mathrm{i}b$, where $a$ and $b$ are real:<br>$$2(a^2 + b^2) + (1 - 3\\mathrm{i})(a - \\mathrm{i}b) = 5 - 5\\mathrm{i}$$ $$(2a^2 + 2b^2 + a - 3b) + \\mathrm{i}(-b - 3a) = 5 - 5\\mathrm{i}.$$<br>Comparing real and imaginary parts:<br>$2a^2 + 2b^2 + a - 3b = 5$ &nbsp;(1)<br>$-b - 3a = -5 \\implies b = 5 - 3a$ &nbsp;(2)<br><br>Substituting (2) into (1):<br>$$2a^2 + 2(5 - 3a)^2 + a - 3(5 - 3a) = 5$$ $$2a^2 + 2(25 - 30a + 9a^2) + a - 15 + 9a = 5$$ $$20a^2 - 50a + 30 = 0 \\implies 2a^2 - 5a + 3 = 0 \\implies (2a - 3)(a - 1) = 0.$$<br>Thus $a = 1$ or $a = \\frac{3}{2}$.<br>• When $a = 1$: $b = 2$, so $w = 1 + 2\\mathrm{i}$ and $z = 2(1 + 2\\mathrm{i}) + 1 - 3\\mathrm{i} = 3 + \\mathrm{i}$.<br>• When $a = \\frac{3}{2}$: $b = \\frac{1}{2}$, so $w = \\frac{3}{2} + \\frac{1}{2}\\mathrm{i}$ and $z = 2\\left(\\frac{3}{2} + \\frac{1}{2}\\mathrm{i}\\right) + 1 - 3\\mathrm{i} = 4 - 2\\mathrm{i}$."
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q2",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q2",
    category: "pure",
    topics: ["Integration", "Graphs & Transformations", "Equations & Inequalities"],
    stem: "The function $y = \\mathrm{f}(x)$ is such that $\\mathrm{f}'(x) = -\\frac{ax}{(x^2 - b)^2}$, where $a$ and $b$ are positive constants and $x \\ne \\pm\\sqrt{b}$.",
    parts: [
      {
        label: "(a)",
        marks: 1,
        prompt: "Show that $\\mathrm{f}(x) = \\frac{a}{2(x^2 - b)} + c$, where $c$ is an arbitrary constant.",
        type: "self",
        solution: "$$\\mathrm{f}(x) = \\int -\\frac{ax}{(x^2 - b)^2}\\,\\mathrm{d}x = -\\frac{a}{2}\\int 2x(x^2 - b)^{-2}\\,\\mathrm{d}x = -\\frac{a}{2}\\left(\\frac{-1}{x^2 - b}\\right) + c = \\frac{a}{2(x^2 - b)} + c,$$ where $c$ is an arbitrary constant. (shown)"
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "In the case where the equation $\\mathrm{f}(x) = 0$ has two real and distinct roots and $c$ is positive, sketch the graph of $y = \\mathrm{f}(x)$. Label clearly, in terms of $a$, $b$ and/or $c$, the equations of any asymptotes, and the coordinates of the points where the graph crosses the axes.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 220" width="320" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="15" y1="140" x2="306" y2="140"/><polyline points="300,136.5 306,140 300,143.5" fill="none"/><line x1="160" y1="212" x2="160" y2="12"/><polyline points="156.5,18 160,12 163.5,18" fill="none"/><line x1="104" y1="16" x2="104" y2="210" stroke-dasharray="4,3" opacity="0.6"/><line x1="216" y1="16" x2="216" y2="210" stroke-dasharray="4,3" opacity="0.6"/><line x1="15" y1="92" x2="300" y2="92" stroke-dasharray="4,3" opacity="0.6"/><polyline points="25.6,88.2 48.0,86.0 67.6,81.6 81.6,73.3 90.0,60.0 95.6,36.2 97.6,18.1" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><polyline points="109.7,202.6 111.0,168.8 115.8,139.9 123.6,123.2 134.8,114.6 148.8,110.8 160.0,110.0 171.2,110.8 185.2,114.6 196.4,123.2 204.2,139.9 209.0,168.8 210.3,202.6" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><polyline points="222.4,18.1 224.4,36.2 230.0,60.0 238.4,73.3 252.4,81.6 272.0,86.0 294.4,88.2" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="160.0" cy="110.0" r="2.8" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="115.7" cy="140.0" r="2.8" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="204.3" cy="140.0" r="2.8" fill="#4a8fe7" stroke="#4a8fe7"/><text x="306" y="153" text-anchor="end" stroke="none" font-style="italic">x</text><text x="166" y="18" text-anchor="start" stroke="none" font-style="italic">y</text><text x="154" y="152" text-anchor="end" stroke="none">O</text><text x="100" y="214" text-anchor="end" stroke="none">x = −√b</text><text x="220" y="214" text-anchor="start" stroke="none">x = √b</text><text x="298" y="86" text-anchor="end" stroke="none">y = c</text><text x="165" y="108" text-anchor="start" stroke="none" font-size="9">(0, c − a/(2b))</text><text x="100" y="154" text-anchor="end" stroke="none" font-size="9">(−√(b − a/(2c)), 0)</text><text x="220" y="154" text-anchor="start" stroke="none" font-size="9">(√(b − a/(2c)), 0)</text><text x="242" y="34" text-anchor="start" stroke="none" font-style="italic">y = f(x)</text></svg>`,
        solution: "Asymptotes: vertical asymptotes $x = -\\sqrt{b}$ and $x = \\sqrt{b}$; horizontal asymptote $y = c$.<br>When $x = 0$: $y = c - \\frac{a}{2b}$, giving $y$-intercept $\\left(0, c - \\frac{a}{2b}\\right)$.<br>When $y = 0$: $\\frac{a}{2(x^2 - b)} + c = 0 \\implies x^2 = b - \\frac{a}{2c} \\implies x = \\pm\\sqrt{b - \\frac{a}{2c}}$.<br>Since $\\mathrm{f}(x) = 0$ has two real distinct roots and $c > 0$, $b - \\frac{a}{2c} > 0 \\iff c - \\frac{a}{2b} > 0$, so the local maximum $\\left(0, c - \\frac{a}{2b}\\right)$ lies above the $x$-axis and below $y = c$."
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "State the range of values of $c$ for which the graph of $y = \\mathrm{f}(x)$ does not intersect the $x$-axis, giving your answer in terms of $a$ and/or $b$.",
        type: "self",
        solution: "From the graph in (b), for the middle branch not to cross the $x$-axis we require $c - \\frac{a}{2b} < 0 \\implies c < \\frac{a}{2b}$. Also if $c < 0$, the outer branches (which approach $y = c$ from above as $|x|$ grows) would intersect the $x$-axis, whereas for $c = 0$, $y = \\frac{a}{2(x^2-b)} \\ne 0$.<br>Hence $0 \\le c < \\frac{a}{2b}$."
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q3",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q3",
    category: "pure",
    topics: ["Integration", "Graphs & Transformations"],
    stem: "",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "By writing $\\mathrm{e}^{2x} = \\mathrm{e}^x(\\mathrm{e}^x + 1) - \\mathrm{e}^x$ or otherwise, find $$\\int \\frac{\\mathrm{e}^{2x}}{(\\mathrm{e}^x + 1)^2}\\,\\mathrm{d}x.$$",
        type: "auto",
        mode: "antiderivative",
        answer: "ln(e^x+1) + 1/(e^x+1)",
        domainPoints: [0, 1, 2],
        placeholder: "Expression in x (include + c)",
        solution: "$$\\int \\frac{\\mathrm{e}^{2x}}{(\\mathrm{e}^x + 1)^2}\\,\\mathrm{d}x = \\int \\frac{\\mathrm{e}^x(\\mathrm{e}^x + 1) - \\mathrm{e}^x}{(\\mathrm{e}^x + 1)^2}\\,\\mathrm{d}x = \\int \\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1}\\,\\mathrm{d}x - \\int \\mathrm{e}^x(\\mathrm{e}^x + 1)^{-2}\\,\\mathrm{d}x$$ $$= \\ln(\\mathrm{e}^x + 1) - \\frac{(\\mathrm{e}^x + 1)^{-1}}{-1} + c = \\ln(\\mathrm{e}^x + 1) + \\frac{1}{\\mathrm{e}^x + 1} + c.$$"
      },
      {
        label: "(b)(i)",
        marks: 1,
        prompt: "The curve $C$ has equation $y = \\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1}$, for $x \\in$ ℝ.<br>The curve is translated $\\frac{3}{4}$ units in the negative $y$-direction. Write down its corresponding equation.",
        type: "self",
        solution: "$$y = \\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1} - \\frac{3}{4}$$"
      },
      {
        label: "(b)(ii)",
        marks: 4,
        prompt: "The region $R$ is bounded by $C$, the $y$-axis, and the line $y = \\frac{3}{4}$.<br>Hence, show that the exact volume of the solid formed when $R$ is rotated through $2\\pi$ radians about the line $y = \\frac{3}{4}$ can be expressed as $\\pi(a + b\\ln 2 + c\\ln 3)$, where $a$, $b$ and $c$ are rational constants to be determined.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "a =", answer: "-1/4", exactRequired: true, placeholder: "Exact rational value" },
          { label: "b =", answer: "-1/2", exactRequired: true, placeholder: "Exact rational value" },
          { label: "c =", answer: "9/16", exactRequired: true, placeholder: "Exact rational value" }
        ],
        solutionSvg: `<svg viewBox="0 0 280 190" width="280" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="109,68.8 109,102.5 120,95.8 131,89.2 142,82.8 153,76.9 169.4,68.8" fill="rgba(91,155,213,0.22)" stroke="none"/><line x1="18" y1="170" x2="268" y2="170"/><polyline points="262,166.5 268,170 262,173.5" fill="none"/><line x1="109" y1="182" x2="109" y2="14"/><polyline points="105.5,20 109,14 112.5,20" fill="none"/><line x1="20" y1="35" x2="260" y2="35" stroke-dasharray="4,3" opacity="0.6"/><line x1="20" y1="68.8" x2="235" y2="68.8" stroke="#cf5652" stroke-width="1.5"/><line x1="169.4" y1="68.8" x2="169.4" y2="170" stroke-dasharray="4,3" opacity="0.5"/><polyline points="26.5,145.4 43.0,138.8 59.5,131.0 76.0,122.2 92.5,112.5 109.0,102.5 125.5,92.5 142.0,82.8 158.5,74.0 169.4,68.8 186.0,61.7 208.0,54.1 230.0,48.5 252.0,44.3" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="109" cy="102.5" r="2.8" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="169.4" cy="68.8" r="2.8" fill="#cf5652" stroke="#cf5652"/><text x="267" y="182" text-anchor="end" stroke="none" font-style="italic">x</text><text x="115" y="19" text-anchor="start" stroke="none" font-style="italic">y</text><text x="103" y="182" text-anchor="end" stroke="none">O</text><text x="103" y="106" text-anchor="end" stroke="none">0.5</text><text x="103" y="65" text-anchor="end" stroke="none">3/4</text><text x="103" y="33" text-anchor="end" stroke="none">1</text><text x="169.4" y="182" text-anchor="middle" stroke="none">ln 3</text><text x="132" y="81" text-anchor="middle" stroke="none" font-style="italic">R</text><text x="238" y="72" text-anchor="start" stroke="none" font-size="9">y = 3/4</text><text x="252" y="56" text-anchor="end" stroke="none" font-style="italic">C</text></svg>`,
        solution: "Where $C$ meets $y = \\frac{3}{4}$: $\\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1} = \\frac{3}{4} \\implies 4\\mathrm{e}^x = 3\\mathrm{e}^x + 3 \\implies \\mathrm{e}^x = 3 \\implies x = \\ln 3$.<br>Using the translated curve $y = \\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1} - \\frac{3}{4}$ rotated about the $x$-axis:<br>$$V = \\pi\\int_0^{\\ln 3} \\left(\\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1} - \\frac{3}{4}\\right)^2\\mathrm{d}x = \\pi\\int_0^{\\ln 3} \\left(\\frac{\\mathrm{e}^{2x}}{(\\mathrm{e}^x + 1)^2} - \\frac{3}{2}\\cdot\\frac{\\mathrm{e}^x}{\\mathrm{e}^x + 1} + \\frac{9}{16}\\right)\\mathrm{d}x$$ $$= \\pi\\left[\\ln(\\mathrm{e}^x + 1) + \\frac{1}{\\mathrm{e}^x + 1} - \\frac{3}{2}\\ln(\\mathrm{e}^x + 1) + \\frac{9}{16}x\\right]_0^{\\ln 3} = \\pi\\left[\\frac{1}{\\mathrm{e}^x + 1} - \\frac{1}{2}\\ln(\\mathrm{e}^x + 1) + \\frac{9}{16}x\\right]_0^{\\ln 3}$$ $$= \\pi\\left(\\frac{1}{4} - \\frac{1}{2}\\ln 4 + \\frac{9}{16}\\ln 3\\right) - \\pi\\left(\\frac{1}{2} - \\frac{1}{2}\\ln 2\\right) = \\pi\\left(-\\frac{1}{4} - \\frac{1}{2}\\ln 2 + \\frac{9}{16}\\ln 3\\right).$$<br>Hence $a = -\\frac{1}{4}$, $b = -\\frac{1}{2}$, $c = \\frac{9}{16}$."
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q4",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q4",
    category: "pure",
    topics: ["Vectors"],
    stem: "With reference to the origin $O$, the points $A$ and $B$ have position vector $\\mathbf{a}$ and $\\mathbf{b}$ respectively. It is given that $\\mathbf{a}$ is a unit vector, $|\\mathbf{b}| = 4$ and $|\\mathbf{a} - \\mathbf{b}| = \\sqrt{13}$.",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "By considering $(\\mathbf{a} - \\mathbf{b}) \\cdot (\\mathbf{a} - \\mathbf{b})$, find the exact value of ∠$AOB$.",
        type: "auto",
        mode: "number",
        answers: ["pi/3", "60"],
        exactRequired: true,
        placeholder: "Exact angle (rad or deg)",
        solution: "$$(\\mathbf{a} - \\mathbf{b}) \\cdot (\\mathbf{a} - \\mathbf{b}) = |\\mathbf{a} - \\mathbf{b}|^2$$ $$|\\mathbf{a}|^2 - 2\\mathbf{a}\\cdot\\mathbf{b} + |\\mathbf{b}|^2 = 13 \\implies 1 - 2\\mathbf{a}\\cdot\\mathbf{b} + 16 = 13 \\implies \\mathbf{a}\\cdot\\mathbf{b} = 2.$$<br>Since $\\mathbf{a}\\cdot\\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos(\\text{∠}AOB)$:<br>$$(1)(4)\\cos(\\text{∠}AOB) = 2 \\implies \\cos(\\text{∠}AOB) = \\frac{1}{2} \\implies \\text{∠}AOB = 60° \\text{ (or } \\frac{\\pi}{3}\\text{ rad)}.$$"
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "Hence, find the exact value of $|(\\mathbf{a} + \\mathbf{b}) \\times (\\mathbf{a} - 2\\mathbf{b})|$.",
        type: "auto",
        mode: "number",
        answer: "6*sqrt(3)",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "$$(\\mathbf{a} + \\mathbf{b}) \\times (\\mathbf{a} - 2\\mathbf{b}) = \\mathbf{a}\\times\\mathbf{a} - 2\\mathbf{a}\\times\\mathbf{b} + \\mathbf{b}\\times\\mathbf{a} - 2\\mathbf{b}\\times\\mathbf{b} = \\mathbf{0} - 2\\mathbf{a}\\times\\mathbf{b} - \\mathbf{a}\\times\\mathbf{b} - \\mathbf{0} = -3(\\mathbf{a}\\times\\mathbf{b}).$$<br>Therefore,<br>$$|(\\mathbf{a} + \\mathbf{b}) \\times (\\mathbf{a} - 2\\mathbf{b})| = 3|\\mathbf{a}\\times\\mathbf{b}| = 3|\\mathbf{a}||\\mathbf{b}|\\sin 60° = 3(1)(4)\\left(\\frac{\\sqrt{3}}{2}\\right) = 6\\sqrt{3}.$$"
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q5",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q5",
    category: "pure",
    topics: ["Complex Numbers"],
    stem: "Three complex numbers $z_1$, $z_2$ and $z_3$ are the roots of the equation<br>$$\\mathrm{f}(z) = z^3 + az^2 + bz + c = 0,$$<br>where $a$, $b$ and $c$ are real constants. It is given that the product of all three roots is $-5\\sqrt{5}$.",
    parts: [
      {
        label: "(a)",
        marks: 1,
        prompt: "By considering the product of the linear factors of $\\mathrm{f}(z)$, show that $c = 5\\sqrt{5}$.",
        type: "self",
        solution: "$$z^3 + az^2 + bz + c = (z - z_1)(z - z_2)(z - z_3).$$<br>Comparing constant terms:<br>$$c = -z_1 z_2 z_3 = -(-5\\sqrt{5}) = 5\\sqrt{5}. \\text{ (shown)}$$"
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "Given further that $z_1 = 1 + 2\\mathrm{i}$, find the other roots of the equation.",
        type: "auto",
        mode: "complex-list",
        answer: ["1-2*i", "-sqrt(5)"],
        placeholder: "Both roots separated by a comma",
        solution: "Since the coefficients of $\\mathrm{f}(z)$ are all real, by the Conjugate Root Theorem, $1 - 2\\mathrm{i}$ is also a root.<br>Since $z_1 z_2 z_3 = -5\\sqrt{5}$:<br>$$(1 + 2\\mathrm{i})(1 - 2\\mathrm{i})z_3 = -5\\sqrt{5} \\implies (1 + 4)z_3 = -5\\sqrt{5} \\implies z_3 = -\\sqrt{5}.$$<br>The other roots are $1 - 2\\mathrm{i}$ and $-\\sqrt{5}$."
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "The points representing $z_1$, $z_2$ and $z_3$ are denoted by $Z_1$, $Z_2$ and $Z_3$ on an Argand diagram such that $Z_1$, $Z_2$ and $Z_3$ are in a clockwise order about the origin.<br>State the radius of the circle passing through $Z_1$, $Z_2$ and $Z_3$.",
        type: "auto",
        mode: "number",
        answer: "sqrt(5)",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "$|z_1| = |1 + 2\\mathrm{i}| = \\sqrt{1^2 + 2^2} = \\sqrt{5}$, $|z_2| = |1 - 2\\mathrm{i}| = \\sqrt{5}$, and $|z_3| = |-\\sqrt{5}| = \\sqrt{5}$.<br>Hence $Z_1$, $Z_2$ and $Z_3$ lie on the circle centred at the origin $O$ with radius $\\sqrt{5}$ units."
      },
      {
        label: "(d)",
        marks: 2,
        prompt: "Hence state the exact values of $p$ and $q$ such that<br>$$\\mathrm{arg}(z_1) - \\mathrm{arg}(z_2) = 2\\tan^{-1} p = 4\\tan^{-1} q.$$",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "p =", answer: "2", exactRequired: true, placeholder: "Exact value" },
          { label: "q =", answer: "2/(1+sqrt(5))", exactRequired: true, placeholder: "Exact value" }
        ],
        solutionSvg: `<svg viewBox="0 0 260 200" width="260" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="25" y1="100" x2="235" y2="100"/><polyline points="229,96.5 235,100 229,103.5" fill="none"/><line x1="120" y1="188" x2="120" y2="12"/><polyline points="116.5,18 120,12 123.5,18" fill="none"/><circle cx="120" cy="100" r="62.6" fill="none" stroke="#4a8fe7" stroke-width="1.6"/><polygon points="148,44 148,156 57.4,100" fill="rgba(91,155,213,0.12)" stroke="#2c2925" stroke-width="1.2"/><line x1="120" y1="100" x2="148" y2="44" stroke="#cf5652" stroke-width="1.4"/><line x1="120" y1="100" x2="148" y2="156" stroke="#cf5652" stroke-width="1.4"/><path d="M 136 100 A 16 16 0 0 0 127.2 85.7" fill="none" stroke="#cf5652" stroke-width="1.4"/><path d="M 134 100 A 14 14 0 0 1 126.3 112.5" fill="none" stroke="#4a8fe7" stroke-width="1.4"/><circle cx="148" cy="44" r="3" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="148" cy="156" r="3" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="57.4" cy="100" r="3" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="120" cy="100" r="2.5" fill="#2c2925"/><text x="234" y="114" text-anchor="end" stroke="none">Re</text><text x="126" y="18" text-anchor="start" stroke="none">Im</text><text x="114" y="112" text-anchor="end" stroke="none">O</text><text x="153" y="40" text-anchor="start" stroke="none">Z₁(1, 2)</text><text x="153" y="166" text-anchor="start" stroke="none">Z₂(1, −2)</text><text x="53" y="92" text-anchor="end" stroke="none">Z₃(−√5, 0)</text><text x="138" y="88" text-anchor="start" stroke="none" font-size="9" fill="#cf5652">arg(z₁)</text><text x="137" y="116" text-anchor="start" stroke="none" font-size="9" fill="#4a8fe7">arg(z₂)</text></svg>`,
        solution: "Since $Z_1, Z_2, Z_3$ are in clockwise order about $O$, $Z_1$ represents $1 + 2\\mathrm{i}$, $Z_2$ represents $1 - 2\\mathrm{i}$, and $Z_3$ represents $-\\sqrt{5}$.<br>$\\mathrm{arg}(z_1) = \\tan^{-1} 2$ and $\\mathrm{arg}(z_2) = -\\tan^{-1} 2$, so<br>$$\\mathrm{arg}(z_1) - \\mathrm{arg}(z_2) = 2\\tan^{-1} 2 \\implies p = 2.$$<br>Also, since the circle is centred at $O$, angle at centre $= 2 \\times$ angle at circumference:<br>$$\\mathrm{arg}(z_1) - \\mathrm{arg}(z_2) = \\text{∠}Z_1 O Z_2 = 2\\text{∠}Z_1 Z_3 Z_2 = 2(2\\text{∠}Z_1 Z_3 O) = 4\\tan^{-1}\\left(\\frac{2}{1 + \\sqrt{5}}\\right).$$<br>Hence $q = \\frac{2}{1 + \\sqrt{5}}$ (or $\\frac{\\sqrt{5} - 1}{2}$)."
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q6",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q6",
    category: "pure",
    topics: ["Sequences & Series", "Maclaurin Series"],
    stem: "A convergent geometric progression $G$ has first term $a$ and common ratio $r$, where $a$ and $r$ are non-zero. It is given that the first and third terms of $G$ are equal to the first and third terms of an arithmetic progression $A$ respectively. The second term of $A$ is $\\frac{5}{4}$ times the second term of $G$.",
    parts: [
      {
        label: "(a)",
        marks: 4,
        prompt: "Show that $2r^2 - 5r + 2 = 0$ and hence find the common ratio of $G$.",
        type: "self",
        solution: "Let $d$ be the common difference of $A$.<br>Comparing the 3rd terms: $a + 2d = ar^2$.<br>Comparing the 2nd terms: $a + d = \\frac{5}{4}ar \\implies d = \\frac{5}{4}ar - a$.<br>Substituting into $a + 2d = ar^2$:<br>$$a + 2\\left(\\frac{5}{4}ar - a\\right) = ar^2 \\implies -a + \\frac{5}{2}ar = ar^2.$$<br>Since $a \\ne 0$, $-1 + \\frac{5}{2}r = r^2 \\implies 2r^2 - 5r + 2 = 0$. (shown)<br>$$(2r - 1)(r - 2) = 0 \\implies r = \\frac{1}{2} \\text{ or } r = 2.$$<br>Since $G$ is convergent, $|r| < 1$, so $r = 2$ is rejected. Thus $r = \\frac{1}{2}$."
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "Given that the sum of the first three terms of $A$ is $15$, find the sum to infinity of $G$.",
        type: "auto",
        mode: "number",
        answer: "16",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "The first three terms of $A$ are $a$, $\\frac{5}{4}ar$, and $ar^2$:<br>$$a + \\frac{5}{4}a\\left(\\frac{1}{2}\\right) + a\\left(\\frac{1}{2}\\right)^2 = 15 \\implies \\frac{15}{8}a = 15 \\implies a = 8.$$<br>Sum to infinity of $G$ $= \\frac{8}{1 - \\frac{1}{2}} = 16$."
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "Let $G_n$ denote the $n$th term of $G$. Find the exact value of $\\sum_{n=1}^{\\infty} \\frac{G_n}{(n - 1)!}$.",
        type: "auto",
        mode: "number",
        answer: "8*sqrt(e)",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "$G_n = 8(0.5)^{n-1}$. Letting $k = n - 1$:<br>$$\\sum_{n=1}^{\\infty} \\frac{G_n}{(n - 1)!} = \\sum_{n=1}^{\\infty} \\frac{8(0.5)^{n-1}}{(n - 1)!} = 8\\left(1 + \\frac{0.5^1}{1!} + \\frac{0.5^2}{2!} + \\cdots\\right) = 8\\mathrm{e}^{0.5} = 8\\sqrt{\\mathrm{e}}.$$"
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q7",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q7",
    category: "pure",
    topics: ["Differentiation", "Graphs & Transformations"],
    stem: "The curve $C$ is defined parametrically by equations<br>$$x = 2\\tan\\theta, \\quad y = \\cos^2\\theta, \\quad \\text{where } -\\frac{\\pi}{2} < \\theta < \\frac{\\pi}{2}.$$",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "Without the use of a calculator, find the set of values of $\\theta$ for which the curve has positive gradient.",
        type: "self",
        solution: "$\\frac{\\mathrm{d}x}{\\mathrm{d}\\theta} = 2\\sec^2\\theta$ and $\\frac{\\mathrm{d}y}{\\mathrm{d}\\theta} = -2\\cos\\theta\\sin\\theta$.<br>$$\\frac{\\mathrm{d}y}{\\mathrm{d}x} = \\frac{-2\\cos\\theta\\sin\\theta}{2\\sec^2\\theta} = -\\cos^3\\theta\\sin\\theta.$$<br>For positive gradient, $-\\cos^3\\theta\\sin\\theta > 0$.<br>Since $\\cos\\theta > 0$ for $-\\frac{\\pi}{2} < \\theta < \\frac{\\pi}{2}$, we need $-\\sin\\theta > 0 \\implies \\sin\\theta < 0$, so $-\\frac{\\pi}{2} < \\theta < 0$.<br>Set of values: $\\{\\theta \\in \\text{real} : -\\frac{\\pi}{2} < \\theta < 0\\}$."
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "A point $P(2\\tan p, \\cos^2 p)$ moves on $C$ such that $p$ increases at a constant rate of $6$ units per second.<br>Let $g = \\frac{\\mathrm{d}y}{\\mathrm{d}x}$. Find exactly the rate at which $g$ is increasing at the instant when $p = \\frac{\\pi}{4}$.",
        type: "auto",
        mode: "number",
        answer: "3",
        exactRequired: true,
        signHint: true,
        placeholder: "Exact value",
        solution: "$g = -\\cos^3 p \\sin p$.<br>$$\\frac{\\mathrm{d}g}{\\mathrm{d}p} = -(-3\\cos^2 p\\sin p)\\sin p - \\cos^3 p\\cos p = 3\\cos^2 p\\sin^2 p - \\cos^4 p.$$<br>$$\\frac{\\mathrm{d}g}{\\mathrm{d}t} = \\frac{\\mathrm{d}g}{\\mathrm{d}p} \\times \\frac{\\mathrm{d}p}{\\mathrm{d}t} = (3\\cos^2 p\\sin^2 p - \\cos^4 p)(6).$$<br>At $p = \\frac{\\pi}{4}$:<br>$$\\frac{\\mathrm{d}g}{\\mathrm{d}t} = \\left[3\\left(\\frac{1}{\\sqrt{2}}\\right)^2\\left(\\frac{1}{\\sqrt{2}}\\right)^2 - \\left(\\frac{1}{\\sqrt{2}}\\right)^4\\right](6) = \\left(\\frac{3}{4} - \\frac{1}{4}\\right)(6) = 3.$$<br>Hence $g$ is increasing at a rate of $3$ units per second."
      },
      {
        label: "(c)",
        marks: 4,
        prompt: "The normal to the curve at $P$ meets the $x$-axis at point $N$.<br>Find an expression for the area of triangle $OPN$ in terms of $p$, where $p \\ne 0$. What can be said about the area of triangle $OPN$ as $p$ → $\\frac{\\pi}{2}$? Justify your answer.",
        type: "self",
        solution: "Equation of normal at $P$:<br>$$y - \\cos^2 p = \\frac{1}{\\cos^3 p \\sin p}(x - 2\\tan p).$$<br>Setting $y = 0$ to find $x_N$:<br>$$-\\cos^2 p = \\frac{1}{\\cos^3 p \\sin p}(x_N - 2\\tan p) \\implies x_N = 2\\tan p - \\cos^5 p \\sin p.$$<br>Area of △$OPN$:<br>$$\\text{Area} = \\frac{1}{2}|x_N| \\cdot \\cos^2 p = \\frac{1}{2}\\cos^2 p\\left|2\\tan p - \\cos^5 p \\sin p\\right| = \\frac{1}{2}\\left|2\\sin p\\cos p - \\cos^7 p\\sin p\\right|.$$<br>As $p$ → $\\frac{\\pi}{2}$, $\\cos p$ → $0$ and $\\sin p$ → $1$, so the area of △$OPN$ → $\\frac{1}{2}|2(1)(0) - 0(1)| = 0$."
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q8",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q8",
    category: "pure",
    topics: ["Integration"],
    stem: "",
    parts: [
      {
        label: "(Show)",
        marks: 4,
        prompt: "Use the substitution $x = a\\sin\\theta$, where $-\\frac{\\pi}{2} \\le \\theta \\le \\frac{\\pi}{2}$, to show that<br>$$\\int \\sqrt{a^2 - x^2}\\,\\mathrm{d}x = \\frac{1}{2}x\\sqrt{a^2 - x^2} + \\frac{a^2}{2}\\sin^{-1}\\frac{x}{a} + c$$<br>where $a$ is a positive constant.",
        type: "self",
        solution: "Let $x = a\\sin\\theta$, so $\\frac{\\mathrm{d}x}{\\mathrm{d}\\theta} = a\\cos\\theta$ (and $\\cos\\theta \\ge 0$ for $-\\frac{\\pi}{2} \\le \\theta \\le \\frac{\\pi}{2}$).<br>$$\\int \\sqrt{a^2 - x^2}\\,\\mathrm{d}x = \\int \\sqrt{a^2 - a^2\\sin^2\\theta}\\,(a\\cos\\theta)\\,\\mathrm{d}\\theta = a^2\\int \\cos^2\\theta\\,\\mathrm{d}\\theta$$ $$= a^2\\int \\frac{\\cos 2\\theta + 1}{2}\\,\\mathrm{d}\\theta = \\frac{a^2}{2}\\left(\\frac{\\sin 2\\theta}{2} + \\theta\\right) + c = \\frac{a^2}{2}(\\sin\\theta\\cos\\theta + \\theta) + c$$ $$= \\frac{a^2}{2}\\left(\\frac{x}{a}\\cdot\\frac{\\sqrt{a^2 - x^2}}{a} + \\sin^{-1}\\frac{x}{a}\\right) + c = \\frac{1}{2}x\\sqrt{a^2 - x^2} + \\frac{a^2}{2}\\sin^{-1}\\frac{x}{a} + c. \\text{ (shown)}$$"
      },
      {
        label: "(a)",
        marks: 4,
        prompt: "Hence, find the exact value of $$\\int_0^1 \\left|\\sqrt{1 - x^2} - \\frac{1}{2}\\right|\\,\\mathrm{d}x.$$",
        type: "auto",
        mode: "number",
        answer: "1/2 - sqrt(3)/4 + pi/12",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "$\\sqrt{1 - x^2} - \\frac{1}{2} = 0 \\implies 1 - x^2 = \\frac{1}{4} \\implies x = \\frac{\\sqrt{3}}{2}$ (since $0 \\le x \\le 1$).<br>$$\\int_0^1 \\left|\\sqrt{1 - x^2} - \\frac{1}{2}\\right|\\,\\mathrm{d}x = \\int_0^{\\frac{\\sqrt{3}}{2}} \\left(\\sqrt{1 - x^2} - \\frac{1}{2}\\right)\\mathrm{d}x - \\int_{\\frac{\\sqrt{3}}{2}}^1 \\left(\\sqrt{1 - x^2} - \\frac{1}{2}\\right)\\mathrm{d}x$$ $$= \\left[\\frac{1}{2}x\\sqrt{1 - x^2} + \\frac{1}{2}\\sin^{-1}x - \\frac{1}{2}x\\right]_0^{\\frac{\\sqrt{3}}{2}} - \\left[\\frac{1}{2}x\\sqrt{1 - x^2} + \\frac{1}{2}\\sin^{-1}x - \\frac{1}{2}x\\right]_{\\frac{\\sqrt{3}}{2}}^1$$ $$= 2\\left(\\frac{\\sqrt{3}}{8} + \\frac{\\pi}{6} - \\frac{\\sqrt{3}}{4}\\right) - \\left(\\frac{\\pi}{4} - \\frac{1}{2}\\right) = \\frac{1}{2} - \\frac{\\sqrt{3}}{4} + \\frac{\\pi}{12}.$$"
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Hence, find $$\\int x\\sin^{-1}x\\,\\mathrm{d}x.$$",
        type: "auto",
        mode: "antiderivative",
        answer: "x^2*asin(x)/2 - asin(x)/4 + x*sqrt(1-x^2)/4",
        domainPoints: [-0.5, 0, 0.5],
        placeholder: "Expression in x (include + c)",
        solution: "Using integration by parts with $u = \\sin^{-1}x$ and $\\frac{\\mathrm{d}v}{\\mathrm{d}x} = x$:<br>$$\\int x\\sin^{-1}x\\,\\mathrm{d}x = \\frac{x^2}{2}\\sin^{-1}x - \\frac{1}{2}\\int \\frac{x^2}{\\sqrt{1 - x^2}}\\,\\mathrm{d}x = \\frac{x^2}{2}\\sin^{-1}x + \\frac{1}{2}\\int \\frac{1 - x^2 - 1}{\\sqrt{1 - x^2}}\\,\\mathrm{d}x$$ $$= \\frac{x^2}{2}\\sin^{-1}x + \\frac{1}{2}\\left[\\int \\sqrt{1 - x^2}\\,\\mathrm{d}x - \\int \\frac{1}{\\sqrt{1 - x^2}}\\,\\mathrm{d}x\\right]$$ $$= \\frac{x^2}{2}\\sin^{-1}x + \\frac{1}{2}\\left(\\frac{1}{2}x\\sqrt{1 - x^2} + \\frac{1}{2}\\sin^{-1}x - \\sin^{-1}x\\right) + c$$ $$= \\frac{1}{2}x^2\\sin^{-1}x - \\frac{1}{4}\\sin^{-1}x + \\frac{1}{4}x\\sqrt{1 - x^2} + c.$$"
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q9",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q9",
    category: "pure",
    topics: ["Functions", "Graphs & Transformations", "Integration"],
    stem: "The function $\\mathrm{g}$ is defined by<br>$$\\mathrm{g}(x) = -\\sqrt{4 - x^2}, \\quad \\text{for } -2 \\le x \\le 2,$$ $$\\mathrm{g}(x) = \\frac{5}{3}x - \\frac{10}{3}, \\quad \\text{for } 2 < x < 5,$$<br>and that $\\mathrm{g}(x) = \\mathrm{g}(x + 7)$ for all real values of $x$.",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "Sketch the graph of $y = \\mathrm{g}(x)$ for $-7 \\le x \\le 11$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 305 182" width="305" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="15" y1="117" x2="296" y2="117"/><polyline points="290,113.5 296,117 290,120.5" fill="none"/><line x1="128" y1="174" x2="128" y2="10"/><polyline points="124.5,16 128,10 131.5,16" fill="none"/><line x1="30" y1="117" x2="30" y2="155" stroke-dasharray="4,3" opacity="0.5"/><line x1="100" y1="22" x2="100" y2="117" stroke-dasharray="4,3" opacity="0.5"/><line x1="198" y1="22" x2="198" y2="117" stroke-dasharray="4,3" opacity="0.5"/><line x1="282" y1="53.7" x2="282" y2="117" stroke-dasharray="4,3" opacity="0.5"/><path d="M 30 155 A 28 38 0 0 0 58 117" fill="none" stroke="#cf5652" stroke-width="2"/><line x1="58" y1="117" x2="100" y2="22" stroke="#4a8fe7" stroke-width="2"/><path d="M 100 117 A 28 38 0 0 0 156 117" fill="none" stroke="#cf5652" stroke-width="2"/><line x1="156" y1="117" x2="198" y2="22" stroke="#4a8fe7" stroke-width="2"/><path d="M 198 117 A 28 38 0 0 0 254 117" fill="none" stroke="#cf5652" stroke-width="2"/><line x1="254" y1="117" x2="282" y2="53.7" stroke="#4a8fe7" stroke-width="2"/><circle cx="30" cy="155" r="2.8" fill="#cf5652" stroke="#cf5652"/><circle cx="100" cy="117" r="2.8" fill="#cf5652" stroke="#cf5652"/><circle cx="198" cy="117" r="2.8" fill="#cf5652" stroke="#cf5652"/><circle cx="282" cy="53.7" r="2.8" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="100" cy="22" r="2.8" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><circle cx="198" cy="22" r="2.8" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><text x="296" y="130" text-anchor="end" stroke="none" font-style="italic">x</text><text x="134" y="16" text-anchor="start" stroke="none" font-style="italic">y</text><text x="122" y="130" text-anchor="end" stroke="none">O</text><text x="24" y="113" text-anchor="end" stroke="none">−7</text><text x="58" y="130" text-anchor="middle" stroke="none">−5</text><text x="95" y="130" text-anchor="end" stroke="none">−2</text><text x="156" y="130" text-anchor="middle" stroke="none">2</text><text x="198" y="130" text-anchor="middle" stroke="none">5</text><text x="254" y="130" text-anchor="middle" stroke="none">9</text><text x="282" y="130" text-anchor="middle" stroke="none">11</text><text x="123" y="164" text-anchor="end" stroke="none">−2</text><text x="123" y="26" text-anchor="end" stroke="none">5</text><text x="280" y="45" text-anchor="end" stroke="none" font-size="9">(11, 10/3)</text></svg>`,
        solution: "The graph has period $7$.<br>• On $[-2, 2]$: lower semicircle of radius $2$ from $(-2, 0)$ through $(0, -2)$ to $(2, 0)$.<br>• On $(2, 5)$: line segment from $(2, 0)$ to $(5, 5)$ (open circle at $(5, 5)$).<br>• Translating left by $7$ gives $[-7, -5]$ (quarter-circle from $(-7, -2)$ to $(-5, 0)$) and $(-5, -2)$ (line from $(-5, 0)$ to open circle $(-2, 5)$).<br>• Translating right by $7$ gives $[5, 9]$ (semicircle from $(5, 0)$ to $(9, 0)$) and $(9, 11]$ (line from $(9, 0)$ to closed dot $(11, \\frac{10}{3})$)."
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "Find the total area of the regions between the graph of $y = \\mathrm{g}(x)$ and the $x$-axis from $x = -7$ to $x = -2$.",
        type: "auto",
        mode: "number",
        answer: "pi + 15/2",
        placeholder: "Exact or 3 s.f.",
        solution: "From $x = -7$ to $x = -5$, the region is a quarter-circle of radius $2$: area $= \\frac{1}{4}\\pi(2)^2 = \\pi$.<br>From $x = -5$ to $x = -2$, the region is a triangle of base $3$ and height $5$: area $= \\frac{1}{2}(3)(5) = \\frac{15}{2}$.<br>Total area $= \\pi + \\frac{15}{2} \\approx 10.6$ (3 s.f.)."
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "Suppose the domain of $\\mathrm{g}$ is further restricted to $-5 < x \\le k$, where $k$ is a constant.<br>State the greatest value of $k$ such that the function $\\mathrm{g}^{-1}$ exists.",
        type: "auto",
        mode: "number",
        answer: "0",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "On $(-5, -2)$, $\\mathrm{g}(x)$ increases from $0$ to $5$ (excluding $0$ and $5$). At $x = -2$, $\\mathrm{g}(-2) = 0$, and on $[-2, 0]$, $\\mathrm{g}(x)$ decreases from $0$ to $-2$. Beyond $x = 0$, $\\mathrm{g}(x)$ increases back towards $0$ and fails the horizontal line test. Hence the greatest value of $k$ is $0$."
      },
      {
        label: "(d)",
        marks: 4,
        prompt: "Using the greatest value of $k$ from part (c), find $\\mathrm{g}^{-1}(x)$ and state its domain.",
        type: "self",
        solution: "For $-2 \\le x \\le 0$: $y = -\\sqrt{4 - x^2} \\in [-2, 0] \\implies x^2 = 4 - y^2 \\implies x = -\\sqrt{4 - y^2}$ (since $x \\le 0$).<br>For $-5 < x < -2$: replacing $x$ with $x + 7$ gives $y = \\frac{5}{3}(x + 7) - \\frac{10}{3} = \\frac{5}{3}x + \\frac{25}{3} \\in (0, 5) \\implies x = \\frac{3}{5}y - 5$.<br>Hence:<br>$$\\mathrm{g}^{-1}(x) = -\\sqrt{4 - x^2}, \\quad \\text{for } -2 \\le x \\le 0,$$ $$\\mathrm{g}^{-1}(x) = \\frac{3}{5}x - 5, \\quad \\text{for } 0 < x < 5.$$<br>Domain of $\\mathrm{g}^{-1}$ is $[-2, 5)$."
      },
      {
        label: "(e)",
        marks: 2,
        prompt: "The function $\\mathrm{f}$ is given by $\\mathrm{f}(x) = \\sin x$, $0 \\le x \\le 2\\pi$.<br>Solve the equation $\\mathrm{g}^{-1}\\mathrm{f}(x) = -\\frac{\\sqrt{13}}{2}$ exactly.",
        type: "auto",
        mode: "number-list",
        answer: ["4*pi/3", "5*pi/3"],
        exactRequired: true,
        placeholder: "Exact values separated by a comma",
        solution: "$$\\mathrm{g}^{-1}\\mathrm{f}(x) = -\\frac{\\sqrt{13}}{2} \\implies \\mathrm{f}(x) = \\mathrm{g}\\left(-\\frac{\\sqrt{13}}{2}\\right).$$<br>Since $-2 < -\\frac{\\sqrt{13}}{2} < 0$, $\\mathrm{g}\\left(-\\frac{\\sqrt{13}}{2}\\right) = -\\sqrt{4 - \\frac{13}{4}} = -\\frac{\\sqrt{3}}{2}$.<br>Thus $\\sin x = -\\frac{\\sqrt{3}}{2}$ for $0 \\le x \\le 2\\pi$, giving $$x = \\frac{4\\pi}{3} \\quad \\text{or} \\quad x = \\frac{5\\pi}{3}.$$"
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q10",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q10",
    category: "pure",
    topics: ["Differential Equations", "Graphs & Transformations"],
    stem: "An autocatalytic reaction is a type of a chemical reaction where an autocatalyst speeds up its own production from a substrate. In such a reaction, the total combined amount of autocatalyst and substrate remains constant throughout the reaction.<br>In a first order autocatalytic reaction, the rate at which the autocatalyst is produced is directly proportional to the product of the amount of the autocatalyst present and the amount of the substrate present with a positive constant of proportionality $k$.<br>Let $A$ denote the amount of autocatalyst present at time $t$ seconds after the start of the reaction and the constant $C$ denote the total combined amount of autocatalyst and substrate present.<br>Initially, the amount of autocatalyst present is $\\frac{C}{5}$ and the rate at which the autocatalyst is produced is $\\frac{2C^2}{25}$.",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "Show that $\\frac{\\mathrm{d}A}{\\mathrm{d}t} = \\frac{A}{2}(C - A)$.",
        type: "self",
        solution: "The amount of substrate present is $C - A$, so<br>$$\\frac{\\mathrm{d}A}{\\mathrm{d}t} = kA(C - A).$$<br>At $t = 0$, $A = \\frac{C}{5}$ and $\\frac{\\mathrm{d}A}{\\mathrm{d}t} = \\frac{2C^2}{25}$:<br>$$\\frac{2C^2}{25} = k\\left(\\frac{C}{5}\\right)\\left(C - \\frac{C}{5}\\right) = \\frac{4kC^2}{25} \\implies k = \\frac{1}{2}.$$<br>Therefore, $\\frac{\\mathrm{d}A}{\\mathrm{d}t} = \\frac{A}{2}(C - A)$. (shown)"
      },
      {
        label: "(b)",
        marks: 5,
        prompt: "Hence, solve the differential equation to find $A$ in terms of $t$ and $C$.",
        type: "self",
        solution: "Separating variables:<br>$$\\int \\frac{1}{A(C - A)}\\,\\mathrm{d}A = \\int \\frac{1}{2}\\,\\mathrm{d}t \\implies \\frac{1}{C}\\int \\left(\\frac{1}{A} + \\frac{1}{C - A}\\right)\\mathrm{d}A = \\int \\frac{1}{2}\\,\\mathrm{d}t$$ $$\\ln A - \\ln(C - A) = \\frac{Ct}{2} + B \\quad (\\text{since } 0 < A < C)$$ $$\\frac{A}{C - A} = D\\mathrm{e}^{\\frac{Ct}{2}}, \\quad \\text{where } D = \\mathrm{e}^B.$$<br>At $t = 0$, $A = \\frac{C}{5}$: $\\frac{C/5}{4C/5} = D \\implies D = \\frac{1}{4}$.<br>Thus $\\frac{A}{C - A} = \\frac{1}{4}\\mathrm{e}^{\\frac{Ct}{2}} \\implies 4A = (C - A)\\mathrm{e}^{\\frac{Ct}{2}} \\implies A\\left(4 + \\mathrm{e}^{\\frac{Ct}{2}}\\right) = C\\mathrm{e}^{\\frac{Ct}{2}}$:<br>$$A = \\frac{C}{1 + 4\\mathrm{e}^{-\\frac{Ct}{2}}}.$$"
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "Sketch the graph of $A$ against $t$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 280 175" width="280" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="25" y1="155" x2="268" y2="155"/><polyline points="262,151.5 268,155 262,158.5" fill="none"/><line x1="38" y1="166" x2="38" y2="14"/><polyline points="34.5,20 38,14 41.5,20" fill="none"/><line x1="38" y1="45" x2="262" y2="45" stroke-dasharray="4,3" opacity="0.65"/><polyline points="38.0,133.0 49.0,128.3 60.0,122.9 71.0,116.9 82.0,110.5 93.0,103.7 104.0,96.9 115.0,90.1 126.0,83.6 137.0,77.6 148.0,72.2 170.0,63.3 192.0,56.9 214.0,52.5 236.0,49.7 258.0,47.9" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="38.0" cy="133.0" r="3" fill="#4a8fe7" stroke="#4a8fe7"/><text x="268" y="167" text-anchor="end" stroke="none" font-style="italic">t</text><text x="44" y="19" text-anchor="start" stroke="none" font-style="italic">A</text><text x="32" y="167" text-anchor="end" stroke="none">O</text><text x="33" y="48" text-anchor="end" stroke="none">A = C</text><text x="33" y="136" text-anchor="end" stroke="none">(0, C/5)</text><text x="192" y="88" text-anchor="middle" stroke="none" font-style="italic">A = C / (1 + 4e^(−Ct/2))</text></svg>`,
        solution: "At $t = 0$, $A = \\frac{C}{5}$. As $t$ → $∞$, $\\mathrm{e}^{-\\frac{Ct}{2}}$ → $0$, so $A$ → $C$ from below.<br>The curve starts at $\\left(0, \\frac{C}{5}\\right)$, has an inflection point (maximum gradient) at $A = \\frac{C}{2}$, and approaches the horizontal asymptote $A = C$."
      },
      {
        label: "(d)",
        marks: 2,
        prompt: "Given that the maximum rate at which the autocatalyst is produced occurs $10$ seconds after the start of the reaction, find the value of $C$.",
        type: "auto",
        mode: "number",
        answer: "ln(4)/5",
        placeholder: "Exact or 3 s.f.",
        solution: "$$\\frac{\\mathrm{d}A}{\\mathrm{d}t} = \\frac{A}{2}(C - A) = -\\frac{1}{2}\\left(A - \\frac{C}{2}\\right)^2 + \\frac{C^2}{8}.$$<br>Thus the maximum rate occurs when $A = \\frac{C}{2}$.<br>Substituting $t = 10$ and $A = \\frac{C}{2}$ into $A = \\frac{C}{1 + 4\\mathrm{e}^{-\\frac{Ct}{2}}}$:<br>$$\\frac{C}{2} = \\frac{C}{1 + 4\\mathrm{e}^{-5C}} \\implies 1 + 4\\mathrm{e}^{-5C} = 2 \\implies \\mathrm{e}^{-5C} = \\frac{1}{4} \\implies C = \\frac{\\ln 4}{5} \\approx 0.277\\text{ (3 s.f.)}.$$"
      }
    ]
  },
  {
    id: "NJC-2026-P1-Q11",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 1",
    qNum: "Q11",
    category: "pure",
    topics: ["Vectors"],
    diagramSvg: `<svg viewBox="0 0 430 185" width="430" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="30,140 120,162 225,52 140,38" fill="none" stroke-width="1.2"/><line x1="78" y1="98" x2="180" y2="108" stroke-width="1.2"/><line x1="78" y1="98" x2="78" y2="76" stroke-width="1.2"/><line x1="180" y1="108" x2="180" y2="86" stroke-width="1.2"/><line x1="78" y1="76" x2="180" y2="86" stroke-width="1.4"/><line x1="129" y1="90" x2="129" y2="103" stroke-width="0.9"/><line x1="102" y1="138" x2="155" y2="95"/><polyline points="148.5,95.7 155,95 153,101.2" fill="none"/><line x1="102" y1="138" x2="62" y2="128"/><polyline points="68.5,126 62,128 66.8,132.8" fill="none"/><line x1="102" y1="138" x2="102" y2="80"/><polyline points="98.5,86 102,80 105.5,86" fill="none"/><circle cx="102" cy="138" r="2.2" fill="#2c2925"/><circle cx="102" cy="108" r="3" fill="none" stroke-width="1.3"/><line x1="102" y1="111" x2="102" y2="126" stroke-width="1.3"/><line x1="102" y1="126" x2="97" y2="136" stroke-width="1.2"/><line x1="102" y1="126" x2="107" y2="136" stroke-width="1.2"/><line x1="102" y1="114" x2="90" y2="112" stroke-width="1.2"/><ellipse cx="87" cy="106" rx="4" ry="7" fill="none" stroke-width="1.2"/><text x="102" y="150" text-anchor="middle" stroke="none">O</text><text x="158" y="92" text-anchor="start" stroke="none" font-style="italic">x</text><text x="54" y="131" text-anchor="end" stroke="none" font-style="italic">y</text><text x="107" y="80" text-anchor="start" stroke="none" font-style="italic">z</text><text x="122" y="176" text-anchor="middle" stroke="none" font-weight="bold">Fig. 1</text><polygon points="242,150 322,126 355,34 275,58" fill="rgba(91,155,213,0.22)" stroke="#4a8fe7" stroke-width="1.5"/><ellipse cx="295" cy="95" rx="18" ry="28" transform="rotate(14 295 95)" fill="none" stroke="#2c2925" stroke-width="1.8"/><line x1="291" y1="123" x2="285" y2="152" stroke-width="3"/><circle cx="315" cy="52" r="2.5" fill="#2c2925"/><line x1="296" y1="95" x2="365" y2="82" stroke-dasharray="4,3" opacity="0.6"/><line x1="365" y1="82" x2="405" y2="74" stroke="#2c2925" stroke-width="1.5"/><polyline points="398.5,71.7 405,74 399.9,78.6" fill="none"/><polyline points="301,94 300,88 294,89" fill="none" stroke-width="1"/><circle cx="365" cy="82" r="4.5" fill="#4a8fe7" stroke="#2c2925" stroke-width="1.2"/><text x="234" y="148" text-anchor="end" stroke="none">π₁</text><text x="318" y="45" text-anchor="start" stroke="none">A(0.05, −0.30, 2.7)</text><text x="366" y="71" text-anchor="start" stroke="none">P(3, 0.5, 2.2)</text><text x="388" y="96" text-anchor="middle" stroke="none" font-weight="bold">6i + j − k</text><text x="325" y="176" text-anchor="middle" stroke="none" font-weight="bold">Fig. 2</text></svg>`,
    stem: "Roger and Rafael are playing tennis. The origin $O$ is taken to be a point on the ground below Roger. The $x$-axis points down the court, the $y$-axis points across the court to Roger's left, and the $z$-axis points vertically upwards, as shown in Fig 1. The ball is modelled as a point.<br>In this question, the ball moves sufficiently fast such that it may be assumed that the ball only travels in straight lines.<br>At the instant of contact, Roger's racket face is modelled by a plane $\\pi_1$ which contains the point $A(0.05, -0.30, 2.7)$. The ball leaves the racket in a direction $6\\mathbf{i} + \\mathbf{j} - \\mathbf{k}$ perpendicular to the racket face, as shown in Fig. 2. Shortly after contact, the ball is at point $P(3, 0.5, 2.2)$.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Find an equation of $\\pi_1$ in scalar product form.",
        type: "self",
        solution: "$$\\mathbf{r} \\cdot \\begin{pmatrix} 6 \\\\ 1 \\\\ -1 \\end{pmatrix} = \\begin{pmatrix} 0.05 \\\\ -0.30 \\\\ 2.7 \\end{pmatrix} \\cdot \\begin{pmatrix} 6 \\\\ 1 \\\\ -1 \\end{pmatrix} = 6(0.05) + 1(-0.30) - 1(2.7) = -2.7.$$<br>Equation of $\\pi_1$: $$\\mathbf{r} \\cdot \\begin{pmatrix} 6 \\\\ 1 \\\\ -1 \\end{pmatrix} = -2.7.$$"
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "Find the coordinates of the point of contact of the ball with Roger's racket face.",
        type: "auto",
        mode: "tuple",
        answer: [0, 0, 2.7],
        placeholder: "Coordinates (x, y, z)",
        solution: "The line through $P(3, 0.5, 2.2)$ perpendicular to $\\pi_1$ is<br>$$\\mathbf{r} = \\begin{pmatrix} 3 \\\\ 0.5 \\\\ 2.2 \\end{pmatrix} + \\lambda\\begin{pmatrix} 6 \\\\ 1 \\\\ -1 \\end{pmatrix}, \\quad \\lambda \\in \\text{ℝ}.$$<br>Intersecting with $\\pi_1$:<br>$$\\begin{pmatrix} 3 + 6\\lambda \\\\ 0.5 + \\lambda \\\\ 2.2 - \\lambda \\end{pmatrix} \\cdot \\begin{pmatrix} 6 \\\\ 1 \\\\ -1 \\end{pmatrix} = -2.7 \\implies 18 + 36\\lambda + 0.5 + \\lambda - 2.2 + \\lambda = -2.7$$ $$38\\lambda + 16.3 = -2.7 \\implies 38\\lambda = -19 \\implies \\lambda = -\\frac{1}{2}.$$<br>Coordinates of the point of contact: $(0, 0, 2.7)$."
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "The ball hits the ground and bounces towards Rafael's racket along the line $m$ which contains the point $B(16.2, 2.7, 0)$ and is parallel to $18\\mathbf{i} + 3\\mathbf{j} + 2\\mathbf{k}$. The ball then hits Rafael's racket face, modelled by the plane $\\pi_2$, and rebounds along the line $m'$ which is the reflection of the line $m$ in $\\pi_2$. The point where the ball hits Rafael's racket face is denoted by $Q$. It may be assumed that the lines $m$, $m'$ and the normal to $\\pi_2$ at $Q$ all lie in the same plane.<br>Suppose $\\pi_2$ has equation $36x + 5y - z = D$.<br>Given that the $z$-coordinate of $Q$ is $0.9$, find the value of $D$.",
        type: "auto",
        mode: "number",
        answer: "894.15",
        placeholder: "Exact or 3 s.f.",
        solution: "Equation of $m$: $\\mathbf{r} = \\begin{pmatrix} 16.2 \\\\ 2.7 \\\\ 0 \\end{pmatrix} + \\mu\\begin{pmatrix} 18 \\\\ 3 \\\\ 2 \\end{pmatrix}$.<br>Since the $z$-coordinate of $Q$ is $0.9$: $2\\mu = 0.9 \\implies \\mu = 0.45$.<br>Hence $OQ = \\begin{pmatrix} 16.2 \\\\ 2.7 \\\\ 0 \\end{pmatrix} + 0.45\\begin{pmatrix} 18 \\\\ 3 \\\\ 2 \\end{pmatrix} = \\begin{pmatrix} 24.3 \\\\ 4.05 \\\\ 0.9 \\end{pmatrix}$.<br>Substituting $Q$ into $\\pi_2$: $$D = 36(24.3) + 5(4.05) - 0.9 = 894.15.$$"
      },
      {
        label: "(d)",
        marks: 3,
        prompt: "Find the projection vector of $BQ$ onto the normal of $\\pi_2$.",
        type: "auto",
        mode: "tuple",
        answer: [8.1, 1.125, -0.225],
        placeholder: "Vector (x, y, z)",
        solutionSvg: `<svg viewBox="0 0 260 155" width="260" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="25,135 190,135 235,85 70,85" fill="rgba(91,155,213,0.14)" stroke="#2c2925" stroke-width="1.3"/><line x1="95" y1="25" x2="95" y2="112" stroke-dasharray="4,3" opacity="0.7"/><line x1="95" y1="25" x2="165" y2="112" stroke="#4a8fe7" stroke-width="1.8"/><polyline points="95,104 103,104 103,112" fill="none"/><line x1="87" y1="112" x2="108" y2="112" stroke-width="0.9"/><circle cx="95" cy="25" r="2.8" fill="#2c2925"/><circle cx="165" cy="112" r="2.8" fill="#2c2925"/><text x="103" y="25" text-anchor="start" stroke="none">B(16.2, 2.7, 0)</text><text x="84" y="28" text-anchor="end" stroke="none" font-style="italic" fill="#4a8fe7">m</text><text x="86" y="109" text-anchor="end" stroke="none" font-style="italic">F</text><text x="171" y="114" text-anchor="start" stroke="none" font-style="italic">Q</text><text x="206" y="128" text-anchor="start" stroke="none">π₂</text></svg>`,
        solution: "Let $F$ be the foot of perpendicular from $B$ to $\\pi_2$.<br>$$BQ = OQ - OB = \\begin{pmatrix} 24.3 \\\\ 4.05 \\\\ 0.9 \\end{pmatrix} - \\begin{pmatrix} 16.2 \\\\ 2.7 \\\\ 0 \\end{pmatrix} = \\begin{pmatrix} 8.1 \\\\ 1.35 \\\\ 0.9 \\end{pmatrix}.$$<br>Projection vector of $BQ$ onto $\\mathbf{n} = \\begin{pmatrix} 36 \\\\ 5 \\\\ -1 \\end{pmatrix}$:<br>$$BF = \\left(\\frac{\\begin{pmatrix} 8.1 \\\\ 1.35 \\\\ 0.9 \\end{pmatrix} \\cdot \\begin{pmatrix} 36 \\\\ 5 \\\\ -1 \\end{pmatrix}}{36^2 + 5^2 + 1^2}\\right)\\begin{pmatrix} 36 \\\\ 5 \\\\ -1 \\end{pmatrix} = \\frac{297.45}{1322}\\begin{pmatrix} 36 \\\\ 5 \\\\ -1 \\end{pmatrix} = 0.225\\begin{pmatrix} 36 \\\\ 5 \\\\ -1 \\end{pmatrix} = \\begin{pmatrix} 8.1 \\\\ 1.125 \\\\ -0.225 \\end{pmatrix}.$$"
      },
      {
        label: "(e)",
        marks: 2,
        prompt: "Hence, find a vector equation of the line $m'$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 260 190" width="260" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="10" fill="#2c2925" stroke="#2c2925"><polygon points="25,105 185,105 225,65 65,65" fill="rgba(91,155,213,0.14)" stroke="#2c2925" stroke-width="1.3"/><line x1="88" y1="22" x2="88" y2="154" stroke-dasharray="4,3" opacity="0.7"/><line x1="88" y1="22" x2="145" y2="88" stroke="#4a8fe7" stroke-width="1.8"/><line x1="88" y1="154" x2="145" y2="88" stroke="#cf5652" stroke-width="1.6" stroke-dasharray="4,3"/><line x1="145" y1="88" x2="202" y2="22" stroke="#cf5652" stroke-width="1.8"/><polyline points="88,80 96,80 96,88" fill="none"/><line x1="80" y1="88" x2="100" y2="88" stroke-width="0.9"/><circle cx="88" cy="22" r="2.8" fill="#2c2925"/><circle cx="88" cy="154" r="2.8" fill="#2c2925"/><circle cx="145" cy="88" r="2.8" fill="#2c2925"/><text x="95" y="23" text-anchor="start" stroke="none" font-style="italic">B</text><text x="76" y="26" text-anchor="end" stroke="none" font-style="italic" fill="#4a8fe7">m</text><text x="78" y="86" text-anchor="end" stroke="none" font-style="italic">F</text><text x="152" y="92" text-anchor="start" stroke="none" font-style="italic">Q</text><text x="95" y="162" text-anchor="start" stroke="none" font-style="italic">B′</text><text x="208" y="26" text-anchor="start" stroke="none" font-style="italic" fill="#cf5652">m′</text><text x="195" y="100" text-anchor="start" stroke="none">π₂</text></svg>`,
        solution: "Let $B'$ be the reflection of $B$ in $\\pi_2$. Then $BB' = 2BF$, so<br>$$QB' = QB + BB' = -BQ + 2BF = -\\begin{pmatrix} 8.1 \\\\ 1.35 \\\\ 0.9 \\end{pmatrix} + 2(0.225)\\begin{pmatrix} 36 \\\\ 5 \\\\ -1 \\end{pmatrix} = \\begin{pmatrix} 8.1 \\\\ 0.9 \\\\ -1.35 \\end{pmatrix}.$$<br>Thus a vector equation of $m'$ is<br>$$\\mathbf{r} = \\begin{pmatrix} 24.3 \\\\ 4.05 \\\\ 0.9 \\end{pmatrix} + t\\begin{pmatrix} 8.1 \\\\ 0.9 \\\\ -1.35 \\end{pmatrix}, \\quad t \\in \\text{ℝ}$$ (or with direction vector $\\begin{pmatrix} 18 \\\\ 2 \\\\ -3 \\end{pmatrix}$)."
      },
      {
        label: "(f)",
        marks: 2,
        prompt: "Suppose instead that $\\pi_2$ has equation $ax + by + cz = d$.<br>Given that the ball hits Rafael's racket perpendicular to the racket face, express each of $a$ and $b$ in terms of $c$.",
        type: "self",
        solution: "For the ball to hit perpendicular to $\\pi_2$, the direction vector of $m$ is parallel to the normal of $\\pi_2$:<br>$$\\begin{pmatrix} 18 \\\\ 3 \\\\ 2 \\end{pmatrix} = k\\begin{pmatrix} a \\\\ b \\\\ c \\end{pmatrix} \\quad \\text{for some } k \\ne 0.$$<br>So $18 = ka$, $3 = kb$, $2 = kc$.<br>Hence $a = 9c$ and $b = \\frac{3}{2}c$."
      }
    ]
  }
]);
