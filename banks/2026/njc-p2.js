window.registerQuestions([
  // ==================== NJC 2026 PAPER 2: PURE MATH (Q1 - Q5) ====================
  {
    id: "NJC-2026-P2-Q1",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q1",
    category: "pure",
    topics: ["Differentiation"],
    stem: "A curve $C$ has equation $ay^2 + bxy + cx^2 + d = 0$, where $a$, $b$, $c$ and $d$ are non-zero constants. The curve $C$ passes through the point $\\left(\\frac{1}{\\sqrt{2}}, \\frac{5}{\\sqrt{2}}\\right)$, and the equation of the normal to $C$ at its positive $y$-intercept is $x + y = \\sqrt{10}$.",
    parts: [
      {
        label: "(Full)",
        marks: 5,
        prompt: "Find one possible set of integer values of $a$, $b$, $c$ and $d$.",
        type: "self",
        solution: "Since $C$ passes through $\\left(\\frac{1}{\\sqrt{2}}, \\frac{5}{\\sqrt{2}}\\right)$:<br>$$a\\left(\\frac{5}{\\sqrt{2}}\\right)^2 + b\\left(\\frac{1}{\\sqrt{2}}\\right)\\left(\\frac{5}{\\sqrt{2}}\\right) + c\\left(\\frac{1}{\\sqrt{2}}\\right)^2 + d = 0 \\implies 25a + 5b + c + 2d = 0 \\quad \\text{--- (1)}$$<br>At the $y$-intercept ($x = 0$), the normal $x + y = \\sqrt{10}$ gives $y = \\sqrt{10}$, so $C$ passes through $(0, \\sqrt{10})$:<br>$$a(\\sqrt{10})^2 + d = 0 \\implies 10a + d = 0 \\quad \\text{--- (2)}$$<br>Differentiating $ay^2 + bxy + cx^2 + d = 0$ implicitly with respect to $x$:<br>$$2ay\\frac{\\mathrm{d}y}{\\mathrm{d}x} + by + bx\\frac{\\mathrm{d}y}{\\mathrm{d}x} + 2cx = 0$$<br>The normal $y = -x + \\sqrt{10}$ has gradient $-1$, so the tangent at $(0, \\sqrt{10})$ has gradient $1$:<br>$$2a(\\sqrt{10})(1) + b(\\sqrt{10}) + 0 + 0 = 0 \\implies 2a + b = 0 \\quad \\text{--- (3)}$$<br>Solving (1), (2) and (3) gives $b = -2a$, $d = -10a$ and $c = 5a$.<br>Taking $a = -1$ (or any non-zero integer multiple, such as $a = 1, b = -2, c = 5, d = -10$), one possible set is $a = -1$, $b = 2$, $c = -5$, $d = 10$."
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q2",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q2",
    category: "pure",
    topics: ["Differentiation"],
    diagramSvg: `<svg viewBox="0 0 220 200" width="210" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><circle cx="110" cy="100" r="80" fill="none" stroke-width="1.4"/><path d="M 44.55 54 L 44.55 146 A 65.45 13 0 0 0 175.45 146 L 175.45 54 Z" fill="rgba(91,155,213,0.14)" stroke="none"/><ellipse cx="110" cy="54" rx="65.45" ry="13" fill="rgba(91,155,213,0.14)" stroke="#4a8fe7" stroke-width="1.5"/><path d="M 44.55 146 A 65.45 13 0 0 0 175.45 146" fill="none" stroke="#4a8fe7" stroke-width="1.5"/><path d="M 44.55 146 A 65.45 13 0 0 1 175.45 146" fill="none" stroke="#4a8fe7" stroke-width="1.2" stroke-dasharray="4,3" opacity="0.65"/><line x1="44.55" y1="54" x2="44.55" y2="146" stroke="#4a8fe7" stroke-width="1.5"/><line x1="175.45" y1="54" x2="175.45" y2="146" stroke="#4a8fe7" stroke-width="1.5"/></svg>`,
    stem: "A cylinder is inscribed in a sphere of fixed radius $R$. The cylinder has radius $r$ and height $h$.",
    parts: [
      {
        label: "(Full)",
        marks: 6,
        prompt: "Find the <strong>exact</strong> maximum possible volume of the cylinder in terms of $R$.",
        type: "auto",
        mode: "expr",
        exactRequired: true,
        vars: { R: [1, 2, 3] },
        answer: "4*sqrt(3)/9*pi*R^3",
        placeholder: "Exact expression in terms of R and pi",
        solutionSvg: `<svg viewBox="0 0 220 200" width="210" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><circle cx="110" cy="100" r="80" fill="none" stroke-width="1.4"/><ellipse cx="110" cy="54" rx="65.45" ry="13" fill="none" stroke-width="1.2"/><path d="M 44.55 146 A 65.45 13 0 0 0 175.45 146" fill="none" stroke-width="1.2"/><path d="M 44.55 146 A 65.45 13 0 0 1 175.45 146" fill="none" stroke-width="1" stroke-dasharray="4,3" opacity="0.6"/><line x1="44.55" y1="54" x2="44.55" y2="146" stroke-width="1.2"/><line x1="175.45" y1="54" x2="175.45" y2="146" stroke-width="1.2"/><polygon points="110,100 110,54 175.45,54" fill="rgba(91,155,213,0.15)" stroke="#4a8fe7" stroke-width="1.6"/><polyline points="110,61 117,61 117,54" fill="none" stroke="#4a8fe7" stroke-width="1.2"/><text x="142" y="49" text-anchor="middle" stroke="none" font-style="italic">r</text><text x="103" y="80" text-anchor="end" stroke="none" font-style="italic">h/2</text><text x="149" y="84" stroke="none" font-style="italic">R</text></svg>`,
        solution: "By Pythagoras&rsquo; theorem on the cross-section:<br>$$r^2 + \\left(\\frac{h}{2}\\right)^2 = R^2 \\implies r^2 = R^2 - \\frac{h^2}{4}$$<br>The volume of the cylinder is:<br>$$V = \\pi r^2 h = \\pi\\left(R^2 h - \\frac{h^3}{4}\\right)$$<br>At stationary values of $V$, $\\frac{\\mathrm{d}V}{\\mathrm{d}h} = 0$:<br>$$\\pi\\left(R^2 - \\frac{3h^2}{4}\\right) = 0 \\implies h^2 = \\frac{4}{3}R^2 \\implies h = \\frac{2}{\\sqrt{3}}R \\quad (\\text{since } h > 0)$$<br>Since $\\frac{\\mathrm{d}^2V}{\\mathrm{d}h^2} = -\\frac{3\\pi h}{2} < 0$ for $h > 0$, $V$ is maximum when $h = \\frac{2}{\\sqrt{3}}R$.<br>Maximum volume:<br>$$V_{\\max} = \\pi\\left(R^2\\left(\\frac{2}{\\sqrt{3}}R\\right) - \\frac{1}{4}\\left(\\frac{2}{\\sqrt{3}}R\\right)^3\\right) = \\pi\\left(\\frac{2}{\\sqrt{3}} - \\frac{2}{3\\sqrt{3}}\\right)R^3 = \\frac{4\\sqrt{3}}{9}\\pi R^3$$"
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q3",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q3",
    category: "pure",
    topics: ["Sequences & Series"],
    stem: "For part (a), it is given that $\\sum_{r=1}^{n} \\frac{1}{r(r+1)(r+2)} = \\frac{n(n+3)}{4(n+1)(n+2)}$, where $n$ is a positive integer.",
    parts: [
      {
        label: "(a)(i)",
        marks: 3,
        prompt: "Prove that $(r+1)^3 > r(r+1)(r+2)$ for all positive integers $r$. Hence, show that $\\sum_{r=1}^{n} \\frac{1}{(r+1)^3} < \\frac{1}{4}$ for any positive integer $n$.",
        type: "self",
        solution: "$(r+1)^3 - r(r+1)(r+2) = (r^3 + 3r^2 + 3r + 1) - (r^3 + 3r^2 + 2r) = r + 1 > 0$ for all positive integers $r$.<br>Hence $(r+1)^3 > r(r+1)(r+2) > 0 \\implies \\frac{1}{(r+1)^3} < \\frac{1}{r(r+1)(r+2)}$.<br>Summing from $r = 1$ to $n$:<br>$$\\sum_{r=1}^{n} \\frac{1}{(r+1)^3} < \\sum_{r=1}^{n} \\frac{1}{r(r+1)(r+2)} = \\frac{n(n+3)}{4(n+1)(n+2)} = \\frac{1}{4}\\left(\\frac{n^2+3n}{n^2+3n+2}\\right) < \\frac{1}{4}\\left(\\frac{n^2+3n+2}{n^2+3n+2}\\right) = \\frac{1}{4}$$ since $n > 0$."
      },
      {
        label: "(a)(ii)",
        marks: 3,
        prompt: "For $n \\ge 5$, find $\\sum_{k=5}^{n} \\frac{1}{k(k^2-1)}$ in terms of $n$.",
        type: "auto",
        mode: "expr",
        exactRequired: true,
        vars: { n: [5, 6, 10] },
        answer: "(n-1)*(n+2)/(4*n*(n+1)) - 9/40",
        placeholder: "Exact expression in terms of n",
        solution: "$$\\sum_{k=5}^{n} \\frac{1}{k(k^2-1)} = \\sum_{k=5}^{n} \\frac{1}{(k-1)k(k+1)}$$<br>Replacing $k$ with $r+1$ (so $k=5 \\implies r=4$ and $k=n \\implies r=n-1$):<br>$$\\sum_{r=4}^{n-1} \\frac{1}{r(r+1)(r+2)} = \\sum_{r=1}^{n-1} \\frac{1}{r(r+1)(r+2)} - \\sum_{r=1}^{3} \\frac{1}{r(r+1)(r+2)}$$<br>$$= \\frac{(n-1)(n+2)}{4n(n+1)} - \\frac{3(6)}{4(4)(5)} = \\frac{(n-1)(n+2)}{4n(n+1)} - \\frac{9}{40}$$"
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "The Root Test states that a series of the form $\\sum_{r=1}^{\\infty} a_r$ converges when the limit of $|a_n|^{\\frac{1}{n}}$ as $n$ &rarr; &infin; is less than $1$, and diverges when the limit is greater than $1$. When the limit equals $1$, the test is inconclusive. Using the test, determine whether the series $\\sum_{r=1}^{\\infty} \\left(\\frac{-3r}{5r+1}\\right)^r$ converges or diverges.",
        type: "self",
        solution: "Here $a_n = \\left(\\frac{-3n}{5n+1}\\right)^n$, so:<br>$$|a_n|^{\\frac{1}{n}} = \\left|\\frac{-3n}{5n+1}\\right| = \\left|\\frac{-3}{5 + \\frac{1}{n}}\\right|$$<br>As $n$ &rarr; &infin;, $\\frac{1}{n}$ &rarr; $0$, so the limit of $|a_n|^{\\frac{1}{n}}$ is $\\left|\\frac{-3}{5+0}\\right| = \\frac{3}{5} < 1$.<br>Hence, by the Root Test, the series $\\sum_{r=1}^{\\infty} \\left(\\frac{-3r}{5r+1}\\right)^r$ converges."
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q4",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q4",
    category: "pure",
    topics: ["Maclaurin Series", "Integration"],
    stem: "It is given that $\\mathrm{f}(x) = \\ln(1 - \\sin 2x)$.",
    parts: [
      {
        label: "(a) Series",
        marks: 3,
        prompt: "Using standard series from the List of Formulae (MF27), find the Maclaurin series for $\\mathrm{f}(x)$ up to and including the term in $x^3$.",
        type: "auto",
        mode: "expr",
        exactRequired: true,
        vars: { x: [0.1, 0.2, 0.3] },
        answer: "-2*x - 2*x^2 - 4/3*x^3",
        placeholder: "Exact polynomial in x",
        solution: "Using $\\sin 2x = 2x - \\frac{(2x)^3}{3!} + \\dots = 2x - \\frac{4}{3}x^3 + \\dots$ and $\\ln(1+u) = u - \\frac{u^2}{2} + \\frac{u^3}{3} - \\dots$:<br>$$\\mathrm{f}(x) = \\ln(1 + (-\\sin 2x)) = (-\\sin 2x) - \\frac{1}{2}(-\\sin 2x)^2 + \\frac{1}{3}(-\\sin 2x)^3 + \\dots$$<br>$$= \\left(-2x + \\frac{4}{3}x^3 + \\dots\\right) - \\frac{1}{2}(4x^2 + \\dots) + \\frac{1}{3}(-8x^3 + \\dots)$$<br>$$= -2x - 2x^2 - \\frac{4}{3}x^3 + \\dots$$"
      },
      {
        label: "(a) Concavity",
        marks: 1,
        prompt: "By referring to the Maclaurin series for $\\mathrm{f}(x)$, explain whether the curve $y = \\mathrm{f}(x)$ is concave upwards or downwards at $x = 0$.",
        type: "self",
        solution: "From the coefficient of $x^2$ in the Maclaurin series of $\\mathrm{f}(x)$, $\\frac{\\mathrm{f}''(0)}{2!} = -2 \\implies \\mathrm{f}''(0) = -4 < 0$.<br>Therefore, the curve $y = \\mathrm{f}(x)$ is concave downwards at $x = 0$."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "It is given that the first three non-zero terms of the series expansion of $\\mathrm{f}'(x)$ are equal to the first three non-zero terms of the series expansion of $\\mathrm{e}^{ax^2}(b+cx)$, where $a$, $b$ and $c$ are constants. Find the values of $a$, $b$ and $c$.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "a =", answer: "2", exactRequired: true, placeholder: "Exact value" },
          { label: "b =", answer: "-2", exactRequired: true, placeholder: "Exact value" },
          { label: "c =", answer: "-4", exactRequired: true, placeholder: "Exact value" }
        ],
        solution: "Differentiating the Maclaurin series of $\\mathrm{f}(x)$ gives $\\mathrm{f}'(x) = -2 - 4x - 4x^2 + \\dots$<br>Meanwhile, $\\mathrm{e}^{ax^2}(b+cx) = (1 + ax^2 + \\dots)(b+cx) = b + cx + abx^2 + \\dots$<br>Comparing coefficients of the first three non-zero terms:<br>$b = -2$, $c = -4$, and $ab = -4 \\implies a(-2) = -4 \\implies a = 2$."
      },
      {
        label: "(c)",
        marks: 3,
        prompt: "Hence, for sufficiently small values of $k$, show that $\\int_0^k -\\mathrm{e}^{ax^2}(bx+cx^2)\\,\\mathrm{d}x \\approx \\alpha k^2 + \\beta k^3 + \\gamma k^4$, where $\\alpha$, $\\beta$ and $\\gamma$ are constants to be determined <strong>exactly</strong>.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "α =", answer: "1", exactRequired: true, placeholder: "Exact value" },
          { label: "β =", answer: "4/3", exactRequired: true, placeholder: "Exact value" },
          { label: "γ =", answer: "1", exactRequired: true, placeholder: "Exact value" }
        ],
        solution: "$$\\int_0^k -\\mathrm{e}^{ax^2}(bx+cx^2)\\,\\mathrm{d}x = \\int_0^k -x\\mathrm{e}^{ax^2}(b+cx)\\,\\mathrm{d}x \\approx \\int_0^k -x\\mathrm{f}'(x)\\,\\mathrm{d}x$$<br>$$\\approx \\int_0^k -x(-2 - 4x - 4x^2)\\,\\mathrm{d}x = \\int_0^k (2x + 4x^2 + 4x^3)\\,\\mathrm{d}x$$<br>$$= \\left[x^2 + \\frac{4}{3}x^3 + x^4\\right]_0^k = k^2 + \\frac{4}{3}k^3 + k^4$$<br>Hence $\\alpha = 1$, $\\beta = \\frac{4}{3}$, $\\gamma = 1$."
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q5",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q5",
    category: "pure",
    topics: ["Graphs & Transformations", "Differentiation"],
    diagramSvg: `<svg viewBox="0 0 320 240" width="300" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="15" y1="135" x2="306" y2="135" stroke-width="1.3"/><polyline points="300,131 306,135 300,139" fill="none" stroke-width="1.3"/><text x="310" y="139" stroke="none" font-style="italic">x</text><line x1="145" y1="222" x2="145" y2="14" stroke-width="1.3"/><polyline points="141,20 145,14 149,20" fill="none" stroke-width="1.3"/><text x="152" y="20" stroke="none" font-style="italic">y</text><text x="134" y="147" stroke="none" font-style="italic">O</text><text x="145" y="235" text-anchor="middle" stroke="none" font-style="italic">x = 0</text><line x1="54" y1="23" x2="218" y2="215" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="220" y="212" stroke="none" font-style="italic">y = -2x</text><line x1="25" y1="155" x2="298" y2="155" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="20" y="168" stroke="none" font-style="italic">y = k</text><path d="M 54 18 C 82 54 105 95 119 95 C 131 95 138 62 141 18" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><path d="M 148 215 C 152 175 155 152 159 135 C 166 100 176 71 187 71 C 198 71 206 75 215 87 C 232 109 252 126 271 135 C 282 141 290 148 300 151" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><circle cx="119" cy="95" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="159" cy="135" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="187" cy="71" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="215" cy="87" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="271" cy="135" r="2.4" fill="#4a8fe7" stroke="none"/><text x="115" y="88" text-anchor="end" stroke="none" font-style="italic">A</text><text x="163" y="131" stroke="none" font-style="italic">B</text><text x="190" y="66" stroke="none" font-style="italic">C</text><text x="220" y="84" stroke="none" font-style="italic">D</text><text x="275" y="131" stroke="none" font-style="italic">E</text><text x="64" y="55" stroke="none" font-style="italic">y = 1/f(x)</text></svg>`,
    stem: "The diagram above shows the curve with equation $y = \\frac{1}{\\mathrm{f}(x)}$. The curve has turning points at $A(-2, 5)$ and $C(3, 8)$, intersects the $x$-axis at $B(1, 0)$ and $E(9, 0)$, and has a point of inflexion at $D(5, 6)$. The gradient of the curve at $D$ is $-4$. The equations of the asymptotes of the curve are $x = 0$, $y = -2x$ and $y = k$ where $k < 0$.",
    parts: [
      {
        label: "(a)",
        marks: 4,
        prompt: "Sketch the graph of $y = \\mathrm{f}(x)$, labelling clearly the coordinates of the points corresponding to $A$, $B$, $C$, $D$ and $E$ where possible, and the equations of any asymptotes.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 230" width="300" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="18" y1="120" x2="306" y2="120" stroke-width="1.3"/><polyline points="300,116 306,120 300,124" fill="none" stroke-width="1.3"/><text x="310" y="124" stroke="none" font-style="italic">x</text><line x1="120" y1="215" x2="120" y2="14" stroke-width="1.3"/><polyline points="116,20 120,14 124,20" fill="none" stroke-width="1.3"/><text x="126" y="20" stroke="none" font-style="italic">y</text><text x="109" y="132" stroke="none" font-style="italic">O</text><line x1="135" y1="18" x2="135" y2="215" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="135" y="226" text-anchor="middle" stroke="none" font-style="italic">x = 1</text><line x1="255" y1="18" x2="255" y2="215" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="255" y="226" text-anchor="middle" stroke="none" font-style="italic">x = 9</text><line x1="22" y1="155" x2="306" y2="155" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="20" y="168" stroke="none" font-style="italic">y = 1/k</text><text x="22" y="113" stroke="none" font-style="italic">y = 0</text><path d="M 24 117 C 62 114 75 65 90 65 C 102 65 112 96 120 120 C 127 142 131 175 132 212" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><path d="M 139 22 C 142 75 152 102 165 102 C 178 102 186 98 195 92 C 218 76 244 52 251 22" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><path d="M 259 212 C 263 176 274 161 305 158" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><circle cx="90" cy="65" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="165" cy="102" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="195" cy="92" r="2.4" fill="#4a8fe7" stroke="none"/><text x="86" y="56" text-anchor="end" stroke="none" font-size="10">A'(-2, 1/5)</text><text x="165" y="115" text-anchor="middle" stroke="none" font-size="10">C'(3, 1/8)</text><text x="200" y="96" stroke="none" font-size="10">D'(5, 1/6)</text><text x="275" y="34" stroke="none" font-style="italic">y = f(x)</text></svg>`,
        solution: "For $y = \\mathrm{f}(x)$:<br>&bull; $x$-intercepts $B(1, 0)$ and $E(9, 0)$ become vertical asymptotes $x = 1$ and $x = 9$.<br>&bull; Vertical asymptote $x = 0$ becomes the point $(0, 0)$.<br>&bull; Oblique asymptote $y = -2x$ as $x$ &rarr; $-\\infty$ gives horizontal asymptote $y = 0$ (approached from above); horizontal asymptote $y = k$ ($k < 0$) gives horizontal asymptote $y = \\frac{1}{k}$ (approached from below).<br>&bull; $A(-2, 5)$ (minimum) becomes local maximum $A'\\left(-2, \\frac{1}{5}\\right)$; $C(3, 8)$ (maximum) becomes local minimum $C'\\left(3, \\frac{1}{8}\\right)$; $D(5, 6)$ becomes $D'\\left(5, \\frac{1}{6}\\right)$."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "On a separate diagram, sketch the graph of $y = \\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(\\frac{1}{\\mathrm{f}(x)}\\right)$, labelling clearly the coordinates of the points corresponding to $A$, $B$, $C$, $D$ and $E$ where possible, and the equations of any asymptotes.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 230" width="300" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="18" y1="100" x2="306" y2="100" stroke-width="1.3"/><polyline points="300,96 306,100 300,104" fill="none" stroke-width="1.3"/><text x="310" y="104" stroke="none" font-style="italic">x</text><line x1="120" y1="215" x2="120" y2="14" stroke-width="1.3"/><polyline points="116,20 120,14 124,20" fill="none" stroke-width="1.3"/><text x="126" y="20" stroke="none" font-style="italic">y</text><text x="109" y="113" stroke="none" font-style="italic">O</text><text x="120" y="226" text-anchor="middle" stroke="none" font-style="italic">x = 0</text><line x1="22" y1="132" x2="306" y2="132" stroke-dasharray="4,3" stroke-width="1.1" opacity="0.65"/><text x="22" y="145" stroke="none" font-style="italic">y = -2</text><text x="22" y="93" stroke="none" font-style="italic">y = 0</text><path d="M 24 134 C 60 132 76 118 90 100 C 103 82 113 55 116 20" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><path d="M 124 20 C 130 58 148 82 165 100 C 178 114 186 164 195 164 C 210 164 232 108 302 103" fill="none" stroke="#4a8fe7" stroke-width="1.8"/><circle cx="90" cy="100" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="165" cy="100" r="2.4" fill="#4a8fe7" stroke="none"/><circle cx="195" cy="164" r="2.4" fill="#4a8fe7" stroke="none"/><text x="84" y="92" text-anchor="end" stroke="none" font-size="10">A'(-2, 0)</text><text x="172" y="94" stroke="none" font-size="10">C'(3, 0)</text><text x="195" y="179" text-anchor="middle" stroke="none" font-size="10">D'(5, -4)</text><text x="235" y="34" stroke="none" font-style="italic">y = d/dx (1/f(x))</text></svg>`,
        solution: "For $y = \\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(\\frac{1}{\\mathrm{f}(x)}\\right)$:<br>&bull; Turning points $A(-2, 5)$ and $C(3, 8)$ become $x$-intercepts $A'(-2, 0)$ and $C'(3, 0)$.<br>&bull; Point of inflexion $D(5, 6)$ with gradient $-4$ becomes a local minimum $D'(5, -4)$.<br>&bull; Vertical asymptote remains $x = 0$ (going to $+\\infty$ on both sides).<br>&bull; As $x$ &rarr; $-\\infty$, gradient approaches $y = -2$ from below; as $x$ &rarr; $+\\infty$, gradient approaches $y = 0$ from below."
      },
      {
        label: "(c)",
        marks: 3,
        prompt: "Hence, find the value of $\\mathrm{f}'(5)$.",
        type: "auto",
        mode: "number",
        answer: "1/9",
        placeholder: "Exact fraction or 3 s.f.",
        solution: "By the Chain Rule, $\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(\\frac{1}{\\mathrm{f}(x)}\\right) = -\\frac{\\mathrm{f}'(x)}{[\\mathrm{f}(x)]^2}$.<br>At $x = 5$, $\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(\\frac{1}{\\mathrm{f}(x)}\\right) = -4$ and $\\mathrm{f}(5) = \\frac{1}{6}$, so:<br>$$-\\frac{\\mathrm{f}'(5)}{[\\mathrm{f}(5)]^2} = -4 \\implies \\mathrm{f}'(5) = 4\\left(\\frac{1}{6}\\right)^2 = \\frac{1}{9}$$"
      }
    ]
  },

  // ==================== NJC 2026 PAPER 2: STATISTICS (Q6 - Q12) ====================
  {
    id: "NJC-2026-P2-Q6",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q6",
    category: "stats",
    topics: ["Discrete Random Variables"],
    stem: "Consider a fair $12$-sided die with faces labelled $1, 2, 3, \\dots, 12$. The die is rolled once, and the number shown on the top face of the die is denoted by the random variable $X$.",
    parts: [
      {
        label: "(a)",
        marks: 1,
        prompt: "State $\\mathrm{E}(X)$.",
        type: "auto",
        mode: "number",
        answer: "13/2",
        placeholder: "Exact value",
        solution: "By symmetry, $\\mathrm{E}(X) = \\frac{1+12}{2} = \\frac{13}{2} = 6.5$."
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Given that $Y = 6(X-1)$, use the result $\\sum_{r=1}^{N} r^2 = \\frac{N}{6}(N+1)(2N+1)$ to find $\\mathrm{Var}(Y)$.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "429",
        placeholder: "Integer",
        solution: "$$\\mathrm{E}(X^2) = \\frac{1}{12}\\sum_{r=1}^{12} r^2 = \\frac{1}{12} \\cdot \\frac{12(13)(25)}{6} = \\frac{325}{6}$$<br>$$\\mathrm{Var}(X) = \\mathrm{E}(X^2) - [\\mathrm{E}(X)]^2 = \\frac{325}{6} - \\left(\\frac{13}{2}\\right)^2 = \\frac{143}{12}$$<br>$$\\mathrm{Var}(Y) = \\mathrm{Var}(6(X-1)) = 6^2\\mathrm{Var}(X) = 36\\left(\\frac{143}{12}\\right) = 429$$"
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q7",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q7",
    category: "stats",
    topics: ["Probability", "Binomial Distribution"],
    stem: "A computer game consists of three levels. A player always starts at Level $1$. The probability that a player clears Level $1$ is $p$. If a player clears a level, the probability of clearing the next level is halved. If a player fails a level, the game ends immediately.<br>A player who clears all three levels is awarded an &ldquo;A&rdquo; rank. A player who clears at least one level but did not obtain an &ldquo;A&rdquo; rank is awarded a &ldquo;B&rdquo; rank.",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "The probability that a player who is awarded a &ldquo;B&rdquo; rank clears exactly two levels is $\\frac{5}{17}$. Find the value of $p$.",
        type: "auto",
        mode: "number",
        answer: "2/3",
        placeholder: "Fraction or 3 s.f.",
        solution: "$$\\mathrm{P}(\\text{clears exactly 2 levels} \\mid \\text{awarded a B rank}) = \\frac{p\\left(\\frac{p}{2}\\right)\\left(1 - \\frac{p}{4}\\right)}{p\\left(1 - \\frac{p}{2}\\right) + p\\left(\\frac{p}{2}\\right)\\left(1 - \\frac{p}{4}\\right)} = \\frac{\\frac{p}{2}\\left(1 - \\frac{p}{4}\\right)}{1 - \\frac{p^2}{8}} = \\frac{p(4-p)}{8-p^2}$$<br>Setting $\\frac{p(4-p)}{8-p^2} = \\frac{5}{17}$:<br>$$17p(4-p) = 5(8-p^2) \\implies 12p^2 - 68p + 40 = 0 \\implies (3p-2)(p-5) = 0$$<br>Since $0 \\le p \\le 1$, $p = \\frac{2}{3}$."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "Using the value of $p$ found in part (a), find the probability that, out of $10$ randomly chosen players, exactly $3$ players were awarded an &ldquo;A&rdquo; rank.",
        type: "auto",
        mode: "number",
        answer: "120 * 26^7 / 27^10",
        placeholder: "3 s.f.",
        solution: "$\\mathrm{P}(\\text{A rank}) = p\\left(\\frac{p}{2}\\right)\\left(\\frac{p}{4}\\right) = \\frac{p^3}{8} = \\frac{1}{8}\\left(\\frac{2}{3}\\right)^3 = \\frac{1}{27}$.<br>Let $W \\sim \\mathrm{B}\\left(10, \\frac{1}{27}\\right)$.<br>$$\\mathrm{P}(W = 3) = {}^{10}C_3\\left(\\frac{1}{27}\\right)^3\\left(\\frac{26}{27}\\right)^7 = 0.0046812 \\approx 0.00468 \\text{ (3 s.f.)}$$"
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q8",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q8",
    category: "stats",
    topics: ["Permutations & Combinations"],
    stem: "A total of $8$ employees, including Celeste, Divya, Enqi and Farid, attend a meeting.",
    parts: [
      {
        label: "(a)",
        marks: 4,
        prompt: "The employees are seated in a circle. Find the number of different arrangements such that Celeste and Divya are seated next to each other, or Enqi and Farid are seated next to each other, but not both.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "1920",
        placeholder: "Integer",
        solution: "<strong>Method 1 (Slotting):</strong><br>Case 1 (C &amp; D together, E &amp; F separated): Arrange $4$ other people and the pair (C, D) in a circle in $\\frac{5!}{5}$ ways, arrange C &amp; D in $2!$ ways, then slot E &amp; F into $2$ of the $5$ gaps in ${}^5C_2 \\times 2!$ ways: $\\frac{5!}{5} \\times 2! \\times {}^5C_2 \\times 2! = 960$.<br>Case 2 (E &amp; F together, C &amp; D separated): Similarly, $960$ ways.<br>Total $= 2(960) = 1920$.<br><strong>Method 2 (Inclusion-Exclusion):</strong><br>$n(A) = \\frac{7!}{7}(2!) = 1440$, $n(B) = 1440$, $n(A \\cap B) = \\frac{6!}{6}(2!)(2!) = 480$.<br>Required ways $= 1440 + 1440 - 2(480) = 1920$."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "After the meeting, the $8$ employees divide themselves into three groups, of which two groups have exactly three employees and one group has exactly two employees. Celeste and Divya must not be in the same group.<br>Find the number of different ways to form the groups.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answer: "210",
        placeholder: "Integer",
        solution: "<strong>Method 1 (Complement):</strong><br>Unrestricted ways: $\\frac{{}^8C_3 \\times {}^5C_3 \\times {}^2C_2}{2!} = 280$.<br>C &amp; D in same group of $3$: ${}^6C_1 \\times {}^5C_3 \\times {}^2C_2 = 60$.<br>C &amp; D in same group of $2$: $\\frac{{}^6C_3 \\times {}^3C_3}{2!} = 10$.<br>Required ways $= 280 - 60 - 10 = 210$.<br><strong>Method 2 (Cases):</strong><br>(C in group of $2$, D in $3$): ${}^6C_1 \\times {}^5C_2 \\times {}^3C_3 = 60$; (D in $2$, C in $3$): $60$; (C and D in different groups of $3$): ${}^6C_2 \\times {}^4C_2 \\times {}^2C_2 = 90$. Total $= 60 + 60 + 90 = 210$."
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q9",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q9",
    category: "stats",
    topics: ["Correlation & Regression"],
    stem: "A property agent is investigating the relationship between the price per square metre of a terrace house and its distance from Central London. He collects information about $6$ terrace houses, and the data is represented in the table below; the distance, $x$, is in miles and the price per square metre, $y$, is in thousand-pound sterling.<div class='q-table-wrap'><table class='q-table'><tr><th>$x$</th><td>2.5</td><td>5</td><td>9</td><td>13</td><td>19</td><td>29</td></tr><tr><th>$y$</th><td>11.3</td><td>8.8</td><td>7.3</td><td>5.8</td><td>4.8</td><td>4.1</td></tr></table></div>",
    parts: [
      {
        label: "(a)",
        marks: 1,
        prompt: "Sketch a scatter diagram of the data.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 320 210" width="300" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif" font-size="10" fill="#2c2925" stroke="#2c2925"><line x1="30" y1="185" x2="305" y2="185" stroke-width="1.3"/><polyline points="299,181 305,185 299,189" fill="none" stroke-width="1.3"/><line x1="40" y1="195" x2="40" y2="15" stroke-width="1.3"/><polyline points="36,21 40,15 44,21" fill="none" stroke-width="1.3"/><text x="309" y="189" stroke="none" font-style="italic" font-family="Georgia,serif">x</text><text x="32" y="20" stroke="none" font-style="italic" font-family="Georgia,serif">y</text><text x="30" y="198" stroke="none" font-style="italic" font-family="Georgia,serif">O</text><g stroke="#4ca885" stroke-width="1.7"><path d="M 56.5 34.6 L 63.5 41.6 M 63.5 34.6 L 56.5 41.6"/><path d="M 76.5 67.1 L 83.5 74.1 M 83.5 67.1 L 76.5 74.1"/><path d="M 108.5 86.6 L 115.5 93.6 M 115.5 86.6 L 108.5 93.6"/><path d="M 140.5 106.1 L 147.5 113.1 M 147.5 106.1 L 140.5 113.1"/><path d="M 188.5 119.1 L 195.5 126.1 M 195.5 119.1 L 188.5 126.1"/><path d="M 268.5 128.2 L 275.5 135.2 M 275.5 128.2 L 268.5 135.2"/></g><text x="68" y="38" stroke="none">(2.5, 11.3)</text><text x="272" y="121" text-anchor="middle" stroke="none">(29, 4.1)</text></svg>`,
        solution: "Plot the $6$ points $(2.5, 11.3)$, $(5, 8.8)$, $(9, 7.3)$, $(13, 5.8)$, $(19, 4.8)$, and $(29, 4.1)$ on axes labelled $x$ and $y$ with origin $O$. As $x$ increases, $y$ decreases at a decreasing rate."
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "Determine which of the following models is the better fit to the data where $a$, $b$, $c$ and $d$ are constants.<br>Model (A): $y = \\frac{a}{x} + b$<br>Model (B): $y = c\\mathrm{e}^{-\\frac{x}{10}} + d$",
        type: "self",
        solution: "For Model (A) ($y = \\frac{a}{x} + b$), $r = 0.96367 \\approx 0.964$.<br>For Model (B) ($y = c\\mathrm{e}^{-\\frac{x}{10}} + d$), $r = 0.99412 \\approx 0.994$.<br>Since the $r$-value of Model (B) has an absolute value closer to $1$ than that of Model (A), Model (B) is a better fit to the data."
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "Find the regression equation for the model identified in part (b).",
        type: "self",
        solution: "Performing linear regression of $y$ on $\\mathrm{e}^{-\\frac{x}{10}}$:<br>$$y = 9.7274\\mathrm{e}^{-\\frac{x}{10}} + 3.3380 \\text{ (5 s.f.)}$$<br>$$y = 9.73\\mathrm{e}^{-\\frac{x}{10}} + 3.34 \\text{ (3 s.f.)}$$"
      },
      {
        label: "(d) Estimate",
        marks: 1,
        prompt: "Use your equation from part (c) to estimate the price per square metre (in pounds) for a terrace house that is $32$ miles from Central London, giving your answer correct to the nearest pound.",
        type: "auto",
        mode: "number",
        exactRequired: true,
        answers: ["3735", "3737"],
        placeholder: "Integer (nearest pound)",
        solution: "Substituting $x = 32$ into $y = 9.7274\\mathrm{e}^{-\\frac{x}{10}} + 3.3380$:<br>$$y = 9.7274\\mathrm{e}^{-\\frac{32}{10}} + 3.3380 = 3.73451\\text{ (thousand pounds)}$$<br>The estimated price per square metre is $3735$ pounds (nearest pound)."
      },
      {
        label: "(d) Reliability",
        marks: 1,
        prompt: "Explain whether your estimate in part (d) is reliable.",
        type: "self",
        solution: "Since $x = 32$ is not within the data range $[2.5, 29]$ (extrapolation), the estimate is not reliable."
      },
      {
        label: "(e)",
        marks: 2,
        prompt: "A new data point is added to the property agent&rsquo;s dataset. This new data point is for a terrace house $50$ miles from Central London and yet has a significantly higher price per square metre compared to other terrace houses in the vicinity. Explain how the addition of this data point may affect the gradient of the regression line from part (c).",
        type: "self",
        solution: "Since $50 > x$ for all $x$ in the dataset, $\\mathrm{e}^{-\\frac{50}{10}} < \\mathrm{e}^{-\\frac{x}{10}}$.<br>Thus, the additional point on the graph of $y$ against $\\mathrm{e}^{-\\frac{x}{10}}$ will appear near the $y$-axis to the left of all other points and high above the regression line. This causes the gradient of the regression line to decrease."
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q10",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q10",
    category: "stats",
    topics: ["Binomial Distribution", "Probability"],
    stem: "At the Central Manpower Base (CMPB) in Singapore, pre-enlistees undergo medical screening before National Service enlistment. Each day, a fixed number of randomly chosen pre-enlistees&rsquo; blood samples are screened for medical conditions that influence vocational deployment, and the number of blood samples found to have an abnormal haemoglobin level is denoted by $X$.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "State, in context, two assumptions needed for $X$ to be well modelled by a binomial distribution.",
        type: "self",
        solution: "1. The probability that a randomly chosen blood sample has an abnormal haemoglobin level is the same across all blood samples.<br>2. Whether a blood sample has an abnormal haemoglobin level is independent of whether any other blood sample has an abnormal haemoglobin level."
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Assume now that $X$ has the distribution $\\mathrm{B}(60, p)$.<br>Given that the most probable number of blood samples with an abnormal haemoglobin level is $2$, find <strong>exactly</strong> the possible range of values of $p$.",
        type: "self",
        solution: "Since $X = 2$ is the mode:<br>$\\mathrm{P}(X = 2) > \\mathrm{P}(X = 1)$:<br>$${}^{60}C_2\\, p^2(1-p)^{58} > {}^{60}C_1\\, p(1-p)^{59} \\implies 1770p > 60(1-p) \\implies \\frac{59}{2}p > 1 - p \\implies \\frac{61}{2}p > 1 \\implies p > \\frac{2}{61}$$<br>And $\\mathrm{P}(X = 2) > \\mathrm{P}(X = 3)$:<br>$${}^{60}C_2\\, p^2(1-p)^{58} > {}^{60}C_3\\, p^3(1-p)^{57} \\implies 1770(1-p) > 34220p \\implies 1 - p > \\frac{58}{3}p \\implies 1 > \\frac{61}{3}p \\implies p < \\frac{3}{61}$$<br>Hence $\\frac{2}{61} < p < \\frac{3}{61}$."
      },
      {
        label: "(c)",
        marks: 4,
        prompt: "In addition to haemoglobin levels, the same $60$ blood samples are also screened for Glucose-6-phosphate dehydrogenase (G6PD) deficiency. It is now given that for a randomly chosen blood sample, the probability that it has an abnormal haemoglobin level is $0.04$ and the probability that it has G6PD deficiency is $0.05$. It may be assumed that whether a blood sample has an abnormal haemoglobin level is independent of whether it has G6PD deficiency.<br>Find the probability that, in a randomly chosen day, more than $4$ blood samples exhibit at least one of the two medical conditions above.",
        type: "auto",
        mode: "number",
        answer: "0.616962",
        placeholder: "3 s.f.",
        solution: "Let $H$ be the event of abnormal haemoglobin levels and $G$ be the event of G6PD deficiency.<br>$$\\mathrm{P}(H \\cup G) = 1 - \\mathrm{P}(H' \\cap G') = 1 - \\mathrm{P}(H')\\mathrm{P}(G') = 1 - 0.96 \\times 0.95 = 0.088$$<br>Let $Y$ be the number of blood samples out of $60$ with at least one condition, so $Y \\sim \\mathrm{B}(60, 0.088)$.<br>$$\\mathrm{P}(Y > 4) = 1 - \\mathrm{P}(Y \\le 4) = 1 - 0.383038 = 0.61696 \\approx 0.617 \\text{ (3 s.f.)}$$"
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q11",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q11",
    category: "stats",
    topics: ["Normal Distribution"],
    stem: "A global luxury company produces two signature blends, Baca coffee and TWJ tea. The mass, in grams, of a Baca coffee gift pack follows the normal distribution $\\mathrm{N}(120, 5)$, and the mass, in grams, of a TWJ tea gift pack follows the normal distribution $\\mathrm{N}(100, 3)$.",
    parts: [
      {
        label: "(a)",
        marks: 1,
        prompt: "Given that the probability that a randomly chosen Baca coffee gift pack weighs more than $a$ grams is less than $0.9$, find the range of values of $a$.",
        type: "self",
        solution: "Let $C \\sim \\mathrm{N}(120, 5)$. Given $\\mathrm{P}(C > a) < 0.9$, by GC:<br>$a > 117.1343636$, so $a > 118$ (rounding up to 3 s.f. to ensure $\\mathrm{P}(C > a) < 0.9$)."
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "Find the probability that the total mass of two randomly chosen Baca coffee gift packs is within $47\\text{ g}$ of thrice the mass of one randomly chosen TWJ tea gift pack.",
        type: "auto",
        mode: "number",
        answer: "0.0162914",
        placeholder: "3 s.f.",
        solution: "Let $C_1, C_2$ be the masses of two Baca coffee gift packs and $T$ be the mass of one TWJ tea gift pack.<br>$$C_1 + C_2 - 3T \\sim \\mathrm{N}(2(120) - 3(100),\\; 2(5) + 3^2(3)) = \\mathrm{N}(-60, 37)$$<br>$$\\mathrm{P}(|C_1 + C_2 - 3T| \\le 47) = \\mathrm{P}(-47 \\le C_1 + C_2 - 3T \\le 47) = 0.0162914 \\approx 0.0163 \\text{ (3 s.f.)}$$"
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "State an assumption for the calculations in part (b) to be valid.",
        type: "self",
        solution: "The masses of all the gift packs are independent of each other."
      },
      {
        label: "(d)",
        marks: 3,
        prompt: "The Baca coffee and TWJ tea gift packs are sold in tin boxes. The masses, in grams, of the empty tin boxes are normally distributed such that $95\\%$ of them have a mass less than $307.4$ grams and $5\\%$ of them have a mass less than $292.6$ grams.<br>State the mean mass of the empty tin boxes and show that the standard deviation of the masses of the empty tin boxes is $4.50$ grams correct to $2$ decimal places.",
        type: "self",
        solution: "Let $B \\sim \\mathrm{N}(\\mu, \\sigma^2)$ be the mass of an empty tin box.<br>Since $\\mathrm{P}(B < 292.6) = 0.05$ and $\\mathrm{P}(B > 307.4) = 0.05$, by symmetry:<br>$$\\mu = \\frac{292.6 + 307.4}{2} = 300\\text{ g}$$<br>Standardising $\\mathrm{P}(B < 292.6) = 0.05$:<br>$$\\mathrm{P}\\left(Z < \\frac{292.6 - 300}{\\sigma}\\right) = 0.05 \\implies \\frac{-7.4}{\\sigma} = -1.64485 \\implies \\sigma = 4.49888 = 4.50\\text{ g (2 d.p.) (shown)}$$"
      },
      {
        label: "(e)",
        marks: 3,
        prompt: "A tin box is packed with $m$ Baca coffee gift packs and $n$ TWJ tea gift packs, for a total of $12$ gift packs altogether. Find the values of $m$ and $n$ that maximises the probability that the total mass of the tin box and its contents lies between $1.58\\text{ kg}$ and $1.62\\text{ kg}$.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "m =", answer: "5", exactRequired: true, placeholder: "Integer" },
          { label: "n =", answer: "7", exactRequired: true, placeholder: "Integer" }
        ],
        solution: "Let $W = B + C_1 + \\dots + C_m + T_1 + \\dots + T_n$. Since $m = 12 - n$:<br>$$W \\sim \\mathrm{N}\\left(300 + 120(12-n) + 100n,\\; 4.50^2 + 5(12-n) + 3n\\right) = \\mathrm{N}(1740 - 20n,\\; 80.25 - 2n)$$<br>By symmetry, $\\mathrm{P}(1580 < W < 1620)$ is maximised when $\\mathrm{E}(W) = \\frac{1580 + 1620}{2} = 1600$:<br>$$1740 - 20n = 1600 \\implies n = 7 \\implies m = 5$$<br>(Confirming via GC table, $n = 7$ gives the highest probability $0.986$.)"
      }
    ]
  },
  {
    id: "NJC-2026-P2-Q12",
    year: 2026,
    school: "NJC",
    paper: "2026 Prelim Paper 2",
    qNum: "Q12",
    category: "stats",
    topics: ["Hypothesis Testing", "Sampling & CLT"],
    stem: "A technology company states that its new smartwatch can last an average of $500$ minutes on a single charge when its Global Positioning System (GPS) mode is switched on continuously. A consumer association representative suspects that the stated mean battery life has been overstated.<br>The battery life of a smartwatch, $X$ minutes, after a full charge with GPS mode switched on continuously, may be assumed to be normally distributed. A random sample of $50$ smartwatches is tested, and the results are summarised as follows:<br>$$\\sum (x - 500) = -102 \\qquad \\sum (x - 500)^2 = 3408$$",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Calculate unbiased estimates of the population mean and variance of the battery lives of the smartwatches.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "Mean =", answer: "497.96", placeholder: "Exact or 3 s.f." },
          { label: "Variance =", answer: "79998/1225", placeholder: "Exact or 3 s.f." }
        ],
        solution: "Unbiased estimate of $\\mu$:<br>$$\\bar{x} = \\frac{-102}{50} + 500 = 497.96$$<br>Unbiased estimate of $\\sigma^2$:<br>$$s^2 = \\frac{1}{49}\\left(3408 - \\frac{(-102)^2}{50}\\right) = \\frac{79998}{1225} = 65.3044898 \\approx 65.3 \\text{ (3 s.f.)}$$"
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Test, at the $6\\%$ level of significance, whether the consumer association representative&rsquo;s suspicion is correct. You should state your hypotheses and define any symbols that you use.",
        type: "self",
        solution: "Let $\\mu$ denote the population mean battery life (in minutes) of the smartwatches.<br>$\\mathrm{H}_0: \\mu = 500$<br>$\\mathrm{H}_1: \\mu < 500$<br>Level of significance: $6\\%$<br>Under $\\mathrm{H}_0$, $\\bar{X} \\sim \\mathrm{N}\\left(500, \\frac{65.3044898}{50}\\right)$ approximately.<br>Using GC with $\\bar{x} = 497.96$, $p$-value $= 0.0371288 = 0.0371$ (3 s.f.) (or critical region $\\bar{x} \\le 498.22$).<br>Since $p$-value $\\le 0.06$, we reject $\\mathrm{H}_0$ and conclude that there is sufficient evidence at the $6\\%$ level of significance that the population mean battery life is less than $500$ minutes and that the consumer association representative&rsquo;s suspicion is correct."
      },
      {
        label: "(c)",
        marks: 1,
        prompt: "Explain, in the context of the question, the meaning of &lsquo;at the $6\\%$ level of significance&rsquo;.",
        type: "self",
        solution: "There is a probability of $0.06$ of rejecting the company&rsquo;s statement that the mean battery life is $500$ minutes (concluding that the mean battery life is less than $500$ minutes) when the mean battery life is in fact $500$ minutes."
      },
      {
        label: "(d)",
        marks: 1,
        prompt: "A quality manager is told only that the test in part (b) rejected the null hypothesis at the $6\\%$ significance level. He does not know the test statistic or the sample data.<br>Explain whether he can determine the conclusion of a test, at the same significance level, for whether the mean battery life differs from $500$ minutes.",
        type: "self",
        solution: "He cannot determine the conclusion of the test.<br>From part (b), $p$-value $\\le 0.06$. For the two-tailed test, the $p$-value is twice the one-tailed $p$-value from (b), which is at most $0.12$ and may or may not be $\\le 0.06$ (if $p$-value $\\le 0.03$ in (b), $\\mathrm{H}_0$ is rejected; if $0.03 < p\\text{-value} \\le 0.06$ in (b), $\\mathrm{H}_0$ is not rejected)."
      },
      {
        label: "(e)",
        marks: 4,
        prompt: "After a software update, the battery life of the smartwatch is no longer normally distributed. A large random sample of $n$ smartwatches is tested, and it is found that the battery life for this sample has mean $500.8$ minutes and variance $9\\text{ minutes}^2$.<br>A test at the $4\\%$ level of significance found sufficient evidence that the mean battery life of the smartwatches is greater than $500$ minutes. Find the set of possible values of $n$.",
        type: "self",
        solution: "$\\mathrm{H}_0: \\mu = 500$, $\\mathrm{H}_1: \\mu > 500$, level of significance: $4\\%$.<br>Since $n$ is large, by the Central Limit Theorem, under $\\mathrm{H}_0$, $\\bar{X} \\sim \\mathrm{N}\\left(500, \\frac{\\frac{n}{n-1}\\times 9}{n}\\right)$ approximately, and test statistic $Z = \\frac{\\bar{X} - 500}{\\sqrt{\\frac{9}{n-1}}} \\sim \\mathrm{N}(0, 1)$ approximately.<br>Critical region: $z \\ge 1.7506$.<br>Since $\\mathrm{H}_0$ is rejected:<br>$$\\frac{500.8 - 500}{\\sqrt{\\frac{9}{n-1}}} \\ge 1.7506 \\implies n \\ge 44.09$$<br>Hence the set of possible values of $n$ is $\\{n \\in \\mathbb{Z}^+ \\mid n \\ge 45\\}$ (or $n \\ge 45$, $n \\in \\mathbb{Z}^+$)."
      }
    ]
  }
]);
