window.registerQuestions([
  {
    id: "HCI-2026-P1-Q1",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q1",
    category: "pure",
    topics: ["Equations & Inequalities"],
    stem: "At a game show, Ming was given 20 multiple-choice questions. He gets 5 points if he answers a question correctly, gets a point if he does not answer a question and gets 2 points deducted if he answers a question wrongly. Ming answered at least a question wrongly and scored 52 points at the game show.",
    parts: [
      {
        label: "",
        marks: 4,
        prompt: "Find the number of questions he answered wrongly.",
        type: "auto",
        mode: "number",
        answer: "4",
        exactRequired: true,
        placeholder: "Integer value",
        solution: "Let $x$, $y$ and $z$ be the number of questions that Ming answered correctly, did not answer, and answered wrongly respectively, where $x, y, z$ are non-negative integers and $z \\ge 1$.<br>$$x + y + z = 20 \\quad \\text{(1)}$$ $$5x + y - 2z = 52 \\quad \\text{(2)}$$ Subtracting (1) from (2): $4x - 3z = 32 \\implies x = 8 + \\frac{3}{4}z$.<br>Substituting into (1): $y = 20 - z - \\left(8 + \\frac{3}{4}z\\right) = 12 - \\frac{7}{4}z$.<br>Since $y \\ge 0$: $12 - \\frac{7}{4}z \\ge 0 \\implies z \\le \\frac{48}{7} \\approx 6.86$.<br>Hence $1 \\le z \\le 6$. For $x$ and $y$ to be integers, $z$ must be divisible by $4$, so $z = 4$ (giving $x = 11$, $y = 5$).<br>Ming answered $4$ questions wrongly."
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q2",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q2",
    category: "pure",
    topics: ["Equations & Inequalities"],
    stem: "<em>Without the use of a calculator</em>,",
    parts: [
      {
        label: "(a)",
        marks: 4,
        prompt: "solve the inequality $$\\frac{2x^2 - 8x + 3}{x^2 - 4x - 1} \\ge 1.$$",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 280 78" width="280" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="15.0" y1="38.0" x2="265.0" y2="38.0" stroke-width="1.5"/><circle cx="75.0" cy="38.0" r="4" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><circle cx="140.0" cy="38.0" r="4" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="205.0" cy="38.0" r="4" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><text x="45.0" y="25.0" text-anchor="middle" stroke="none">+ve</text><text x="107.5" y="25.0" text-anchor="middle" stroke="none">−ve</text><text x="172.5" y="25.0" text-anchor="middle" stroke="none">−ve</text><text x="235.0" y="25.0" text-anchor="middle" stroke="none">+ve</text><text x="75.0" y="58.0" text-anchor="middle" stroke="none">2 − √5</text><text x="140.0" y="58.0" text-anchor="middle" stroke="none">2</text><text x="205.0" y="58.0" text-anchor="middle" stroke="none">2 + √5</text></svg>`,
        solution: "$$\\frac{2x^2 - 8x + 3}{x^2 - 4x - 1} - 1 \\ge 0 \\implies \\frac{2x^2 - 8x + 3 - (x^2 - 4x - 1)}{x^2 - 4x - 1} \\ge 0$$ $$\\implies \\frac{x^2 - 4x + 4}{x^2 - 4x - 1} \\ge 0 \\implies \\frac{(x - 2)^2}{(x - 2)^2 - 5} \\ge 0$$ $$\\implies \\frac{(x - 2)^2}{\\left[x - (2 + \\sqrt{5})\\right]\\left[x - (2 - \\sqrt{5})\\right]} \\ge 0.$$ Since $(x - 2)^2 \\ge 0$ for all $x \\in \\mathbb{R}$, equality holds at $x = 2$ (where the denominator is $-5 \\ne 0$), and otherwise we need $\\left[x - (2 + \\sqrt{5})\\right]\\left[x - (2 - \\sqrt{5})\\right] > 0$.<br>Therefore, $$x < 2 - \\sqrt{5} \\quad \\text{or} \\quad x = 2 \\quad \\text{or} \\quad x > 2 + \\sqrt{5}.$$"
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "deduce the solution of the inequality $$\\frac{2x^2 + 8x + 3}{x^2 + 4x - 1} \\ge 1.$$",
        type: "self",
        solution: "Replace $x$ with $-x$ in the inequality from part (a): $$\\frac{2(-x)^2 - 8(-x) + 3}{(-x)^2 - 4(-x) - 1} \\ge 1 \\iff \\frac{2x^2 + 8x + 3}{x^2 + 4x - 1} \\ge 1.$$ From part (a): $$-x < 2 - \\sqrt{5} \\quad \\text{or} \\quad -x = 2 \\quad \\text{or} \\quad -x > 2 + \\sqrt{5}.$$ Therefore, $$x < -2 - \\sqrt{5} \\quad \\text{or} \\quad x = -2 \\quad \\text{or} \\quad x > \\sqrt{5} - 2.$$"
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q3",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q3",
    category: "pure",
    topics: ["Integration", "Differentiation", "Graphs & Transformations"],
    diagramSvg: `<svg viewBox="0 0 300 210" width="300" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><path d="M 65,162 C 90,130 115,100 140,100 L 65,100 Z" fill="rgba(91,155,213,0.22)" stroke="none"/><path d="M 140,100 C 158,100 165,126 175,126 C 183,126 187,112 190,100 Z" fill="rgba(91,155,213,0.22)" stroke="none"/><path d="M 190,100 C 198,68 220,48 240,35 L 240,100 Z" fill="rgba(91,155,213,0.22)" stroke="none"/><line x1="20.0" y1="100.0" x2="282.0" y2="100.0"/><polyline points="275.9,103.5 282.0,100.0 275.9,96.5" fill="none"/><line x1="65.0" y1="195.0" x2="65.0" y2="16.0"/><polyline points="68.5,22.1 65.0,16.0 61.5,22.1" fill="none"/><path d="M 47,185 L 65,162 C 90,130 115,100 140,100 C 158,100 165,126 175,126 C 183,126 187,112 190,100 C 198,68 220,48 240,35" fill="none" stroke="#4a8fe7" stroke-width="2"/><line x1="240.0" y1="35.0" x2="240.0" y2="100.0" stroke-dasharray="4,3" opacity="0.8"/><circle cx="140.0" cy="100.0" r="2.5" fill="#2c2925" stroke="none"/><circle cx="190.0" cy="100.0" r="2.5" fill="#2c2925" stroke="none"/><circle cx="240.0" cy="100.0" r="2.5" fill="#2c2925" stroke="none"/><text x="58.0" y="114.0" text-anchor="end" stroke="none" font-style="italic">O</text><text x="280.0" y="114.0" text-anchor="end" stroke="none" font-style="italic">x</text><text x="56.0" y="18.0" text-anchor="end" stroke="none" font-style="italic">y</text><text x="134.0" y="92.0" text-anchor="middle" stroke="none" font-size="10">(3, 0)</text><text x="174.0" y="92.0" text-anchor="middle" stroke="none" font-size="10">(5, 0)</text><text x="240.0" y="115.0" text-anchor="middle" stroke="none" font-size="10">(7, 0)</text><text x="84.0" y="128.0" text-anchor="middle" stroke="none" font-style="italic">A</text><text x="171.0" y="115.0" text-anchor="middle" stroke="none" font-style="italic">B</text><text x="225.0" y="83.0" text-anchor="middle" stroke="none" font-style="italic">C</text><text x="242.0" y="26.0" text-anchor="middle" stroke="none" font-style="italic">y = g′(x)</text></svg>`,
    stem: "The diagram above shows the graph of $y = g'(x)$ and the regions $A$, $B$ and $C$. $A$ is the region enclosed by the graph, $x$-axis and $y$-axis. $B$ is the region enclosed by the graph and $x$-axis. $C$ is the region enclosed by the graph, $x$-axis and the line $x = 7$.<br>The areas of the regions $A$, $B$ and $C$ are $8$, $4.5$ and $4.5$ respectively. The Fundamental Theorem of Calculus states $$\\int_a^b f(x)\\,\\mathrm{d}x = F(b) - F(a),$$ where $F$ is any antiderivative of $f$.",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "It is given that $g(0) = 10$. By using the Fundamental Theorem of Calculus, find the value of $g(7)$.",
        type: "auto",
        mode: "number",
        answer: "2",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "By the Fundamental Theorem of Calculus, $$\\int_0^7 g'(x)\\,\\mathrm{d}x = g(7) - g(0).$$ Since regions $A$ and $B$ lie below the $x$-axis and region $C$ lies above the $x$-axis: $$g(7) - g(0) = -8 - 4.5 + 4.5 = -8.$$ Given $g(0) = 10$: $$g(7) = -8 + 10 = 2.$$"
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Let $h(x) = g(x^2 + 1)$. Given $g'(2) = -5$, find the gradient of the tangent to the graph of $h$ at the point $(1, a)$, where $a \\in \\mathbb{R}$. Hence find the equation of this tangent in terms of $a$.",
        type: "self",
        solution: "Differentiating using the chain rule: $$h'(x) = g'(x^2 + 1) \\cdot 2x.$$ At the point $(1, a)$, $x = 1$: $$h'(1) = g'(1^2 + 1) \\cdot 2(1) = 2\\,g'(2) = 2(-5) = -10.$$ Hence the gradient of the tangent at $(1, a)$ is $-10$.<br>Equation of the tangent at $(1, a)$: $$y - a = -10(x - 1) \\implies y = -10x + a + 10.$$"
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q4",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q4",
    category: "pure",
    topics: ["Sequences & Series"],
    stem: "The sum of the first $n$ terms, where $n \\ge 1$, of a geometric series is given by $$S_n = \\frac{5}{4}\\left[1 - \\left(-\\frac{1}{3}\\right)^n\\right].$$",
    parts: [
      {
        label: "(a)",
        marks: 4,
        prompt: "Write down the value of the sum to infinity of the geometric series and find the least value of $n$ such that the sum of the first $n$ terms and the sum to infinity differ by less than $10^{-3}$.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "Sum to infinity =", answer: "5/4", exactRequired: true, placeholder: "Exact value" },
          { label: "Least value of n =", answer: "7", exactRequired: true, placeholder: "Integer value" }
        ],
        solution: "As $n$ → ∞, $\\left(-\\frac{1}{3}\\right)^n$ → $0$, so $$S_∞ = \\frac{5}{4}.$$ Given $|S_∞ - S_n| < 0.001$: $$\\left|\\frac{5}{4} - \\frac{5}{4}\\left[1 - \\left(-\\frac{1}{3}\\right)^n\\right]\\right| < 0.001 \\implies \\frac{5}{4}\\left(\\frac{1}{3}\\right)^n < 0.001$$ $$\\implies \\left(\\frac{1}{3}\\right)^n < \\frac{4}{5000} \\implies n\\ln\\left(\\frac{1}{3}\\right) < \\ln\\left(\\frac{4}{5000}\\right)$$ Since $\\ln\\left(\\frac{1}{3}\\right) < 0$, $n > 6.49$.<br>Therefore, the least integer value of $n$ is $7$."
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Given that $u_k = k\\sum_{n=1}^{k} S_n$, find an expression for $u_k$ in terms of $k$ where $k \\in \\mathbb{Z}^+$.",
        type: "auto",
        mode: "expr",
        answer: "5*k^2/4 + 5*k/16*(1 - (-1/3)^k)",
        vars: { k: [1, 2, 3] },
        placeholder: "Expression in terms of k",
        solution: "$$u_k = k\\sum_{n=1}^{k} \\frac{5}{4}\\left[1 - \\left(-\\frac{1}{3}\\right)^n\\right] = k\\left[\\frac{5}{4}(k) - \\frac{5}{4}\\sum_{n=1}^{k} \\left(-\\frac{1}{3}\\right)^n\\right]$$ The sum $\\sum_{n=1}^k \\left(-\\frac{1}{3}\\right)^n$ is a geometric series with first term $-\\frac{1}{3}$, common ratio $-\\frac{1}{3}$ and $k$ terms: $$u_k = k\\left\\{\\frac{5k}{4} - \\frac{5}{4} \\cdot \\frac{-\\frac{1}{3}\\left[1 - \\left(-\\frac{1}{3}\\right)^k\\right]}{1 - \\left(-\\frac{1}{3}\\right)}\\right\\} = k\\left\\{\\frac{5k}{4} + \\frac{5}{16}\\left[1 - \\left(-\\frac{1}{3}\\right)^k\\right]\\right\\}$$ $$= \\frac{5k^2}{4} + \\frac{5k}{16}\\left[1 - \\left(-\\frac{1}{3}\\right)^k\\right].$$"
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q5",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q5",
    category: "pure",
    topics: ["Functions", "Graphs & Transformations"],
    stem: "The function $f$ is defined by $$f : x \\mapsto \\frac{x - 1}{x + 1}, \\quad \\text{where } x \\in \\mathbb{R} \\setminus \\{-1, 0, 1\\}.$$",
    parts: [
      {
        label: "(a)(i)",
        marks: 3,
        prompt: "State the range of $f$ and find the rule of $f^2$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 240 190" width="240" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="15.0" y1="100.0" x2="225.0" y2="100.0"/><polyline points="218.9,103.5 225.0,100.0 218.9,96.5" fill="none"/><line x1="120.0" y1="180.0" x2="120.0" y2="12.0"/><polyline points="123.5,18.1 120.0,12.0 116.5,18.1" fill="none"/><line x1="98.0" y1="15.0" x2="98.0" y2="178.0" stroke-dasharray="4,3" opacity="0.6"/><line x1="18.0" y1="78.0" x2="215.0" y2="78.0" stroke-dasharray="4,3" opacity="0.6"/><polyline points="21.0,65.4 26.5,64.5 32.0,63.3 37.5,62.0 43.0,60.4 48.5,58.4 54.0,56.0 59.5,52.9 65.0,48.7 70.5,42.8 76.0,34.0 81.5,19.3" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><polyline points="109.0,166.0 113.4,140.9 117.8,126.9 122.2,118.0 126.6,111.8 131.0,107.3 135.4,103.9 139.8,101.2 144.2,99.0 148.6,97.1 153.0,95.6 157.4,94.3 161.8,93.2 166.2,92.2 170.6,91.3 175.0,90.6 179.4,89.9 183.8,89.3 188.2,88.7 192.6,88.2 197.0,87.8 201.4,87.4 205.8,87.0" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="120.0" cy="122.0" r="3.5" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><circle cx="142.0" cy="100.0" r="3.5" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><text x="223.0" y="114.0" text-anchor="end" stroke="none" font-style="italic">x</text><text x="126.0" y="18.0" text-anchor="start" stroke="none" font-style="italic">y</text><text x="114.0" y="113.0" text-anchor="end" stroke="none" font-style="italic">O</text><text x="94.0" y="176.0" text-anchor="end" stroke="none" font-size="9.5">x = −1</text><text x="212.0" y="72.0" text-anchor="end" stroke="none" font-size="9.5">y = 1</text><text x="126.0" y="128.0" text-anchor="start" stroke="none" font-size="9.5">(0, −1)</text><text x="148.0" y="113.0" text-anchor="start" stroke="none" font-size="9.5">(1, 0)</text></svg>`,
        solution: "Since $f(x) = \\frac{x-1}{x+1} = 1 - \\frac{2}{x+1}$ and $x \\notin \\{-1, 0, 1\\}$, the horizontal asymptote $y = 1$ is not attained, $f(0) = -1$ is excluded, and $f(1) = 0$ is excluded.<br>$$R_f = \\mathbb{R} \\setminus \\{-1, 0, 1\\}.$$ $$f^2(x) = f(f(x)) = \\frac{\\frac{x-1}{x+1} - 1}{\\frac{x-1}{x+1} + 1} = \\frac{(x - 1) - (x + 1)}{(x - 1) + (x + 1)} = \\frac{-2}{2x} = -\\frac{1}{x}.$$ Rule of $f^2$: $f^2(x) = -\\frac{1}{x}$ for $x \\in \\mathbb{R} \\setminus \\{-1, 0, 1\\}$."
      },
      {
        label: "(a)(ii)",
        marks: 2,
        prompt: "Hence, or otherwise, show that $f^4(x) = x$.",
        type: "self",
        solution: "Using $f^2(x) = -\\frac{1}{x}$: $$f^4(x) = f^2(f^2(x)) = f^2\\left(-\\frac{1}{x}\\right) = -\\frac{1}{-\\frac{1}{x}} = x. \\text{ (shown)}$$"
      },
      {
        label: "(a)(iii)",
        marks: 2,
        prompt: "Find the exact value of $f^{2027}(5)$.",
        type: "auto",
        mode: "number",
        answer: "-3/2",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "Since $f^4(x) = x$ and $2027 = 506 \\times 4 + 3$: $$f^{2027}(5) = f^3\\left(f^{2024}(5)\\right) = f^3(5) = f^2(f(5)).$$ Since $f(5) = \\frac{5 - 1}{5 + 1} = \\frac{4}{6} = \\frac{2}{3}$ and $f^2(x) = -\\frac{1}{x}$: $$f^{2027}(5) = -\\frac{1}{2/3} = -\\frac{3}{2}.$$"
      },
      {
        label: "(b)",
        marks: 2,
        prompt: "The function $g$ is defined by $$g : x \\mapsto x^2 + a, \\quad \\text{where } x \\in \\mathbb{R} \\text{ and } a \\in \\mathbb{R}^+.$$ Find the range of $gf$ in terms of $a$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 240 190" width="240" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="25.0" y1="155.0" x2="215.0" y2="155.0"/><polyline points="208.9,158.5 215.0,155.0 208.9,151.5" fill="none"/><line x1="120.0" y1="175.0" x2="120.0" y2="15.0"/><polyline points="123.5,21.1 120.0,15.0 116.5,21.1" fill="none"/><polyline points="58.8,40.9 64.2,53.5 69.6,65.0 75.0,75.4 80.4,84.5 84.0,90.0 91.2,99.4 96.6,105.0 102.0,109.5 107.4,112.8 112.8,115.0 120.0,116.0 127.2,115.0 134.4,111.8 139.8,108.1 145.2,103.3 150.6,97.2 156.0,90.0 161.4,81.6 166.8,72.1 172.2,61.3 177.6,49.4" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="120.0" cy="116.0" r="3.5" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><circle cx="84.0" cy="90.0" r="3.5" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><circle cx="156.0" cy="90.0" r="3.5" fill="#fff" stroke="#4a8fe7" stroke-width="2"/><text x="213.0" y="168.0" text-anchor="end" stroke="none" font-style="italic">x</text><text x="126.0" y="20.0" text-anchor="start" stroke="none" font-style="italic">y</text><text x="114.0" y="168.0" text-anchor="end" stroke="none" font-style="italic">O</text><text x="126.0" y="122.0" text-anchor="start" stroke="none" font-size="9.5">(0, a)</text><text x="78.0" y="92.0" text-anchor="end" stroke="none" font-size="9.5">(−1, 1 + a)</text><text x="162.0" y="92.0" text-anchor="start" stroke="none" font-size="9.5">(1, 1 + a)</text><text x="178.0" y="42.0" text-anchor="start" stroke="none" font-size="10" font-style="italic">y = x² + a</text></svg>`,
        solution: "The domain of $g$ restricted to $R_f$ is $\\mathbb{R} \\setminus \\{-1, 0, 1\\}$.<br>For $g(x) = x^2 + a$:<br>- When $x = 0$ (excluded): $g(0) = a$.<br>- When $x = \\pm 1$ (excluded): $g(\\pm 1) = 1 + a$.<br>All values greater than $a$ except $1 + a$ are attained (e.g. $x = 1$ is excluded, and $x = -1$ is also excluded).<br>Hence $$R_{gf} = (a, ∞) \\setminus \\{1 + a\\} \\quad \\text{or} \\quad (a, a + 1) \\cup (1 + a, ∞).$$"
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q6",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q6",
    category: "pure",
    topics: ["Differentiation"],
    diagramSvg: `<svg viewBox="0 0 280 230" width="280" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><path d="M 85,190 A 75,20 0 0 0 235,190" fill="none" stroke-width="1.5"/><path d="M 85,190 A 75,20 0 0 1 235,190" fill="none" stroke-dasharray="4,3" opacity="0.65"/><line x1="160.0" y1="20.0" x2="85.0" y2="190.0" stroke-width="1.5"/><line x1="160.0" y1="20.0" x2="235.0" y2="190.0" stroke-width="1.5"/><line x1="160.0" y1="20.0" x2="160.0" y2="190.0" stroke-dasharray="4,3" opacity="0.7"/><path d="M 122.5,105 A 37.5,11 0 0 0 197.5,105" fill="none" stroke="#4a8fe7" stroke-width="1.5"/><path d="M 122.5,105 A 37.5,11 0 0 1 197.5,105" fill="none" stroke="#4a8fe7" stroke-dasharray="4,3" opacity="0.7"/><line x1="122.5" y1="105.0" x2="160.0" y2="190.0" stroke="#4a8fe7" stroke-width="1.5"/><line x1="197.5" y1="105.0" x2="160.0" y2="190.0" stroke="#4a8fe7" stroke-width="1.5"/><line x1="160.0" y1="105.0" x2="197.5" y2="105.0" stroke="#cf5652" stroke-width="1.3"/><text x="179.0" y="100.0" text-anchor="middle" stroke="none" font-style="italic">x</text><path d="M 147.1,49.3 A 32,32 0 0 0 160.0,52.0" fill="none"/><text x="152.0" y="63.0" text-anchor="middle" stroke="none" font-style="italic">θ</text><line x1="25.0" y1="20.0" x2="160.0" y2="20.0" stroke-dasharray="4,3" opacity="0.6"/><line x1="55.0" y1="105.0" x2="122.5" y2="105.0" stroke-dasharray="4,3" opacity="0.6"/><line x1="25.0" y1="190.0" x2="160.0" y2="190.0" stroke-dasharray="4,3" opacity="0.6"/><line x1="36.0" y1="105.0" x2="36.0" y2="20.0"/><polyline points="39.5,26.1 36.0,20.0 32.5,26.1" fill="none"/><line x1="36.0" y1="105.0" x2="36.0" y2="190.0"/><polyline points="32.5,183.9 36.0,190.0 39.5,183.9" fill="none"/><text x="29.0" y="109.0" text-anchor="end" stroke="none" font-style="italic">h</text><line x1="65.0" y1="147.5" x2="65.0" y2="105.0"/><polyline points="68.5,111.1 65.0,105.0 61.5,111.1" fill="none"/><line x1="65.0" y1="147.5" x2="65.0" y2="190.0"/><polyline points="61.5,183.9 65.0,190.0 68.5,183.9" fill="none"/><text x="58.0" y="151.0" text-anchor="end" stroke="none" font-style="italic">a</text></svg>`,
    stem: "[The volume of a cone of base radius $r$ and height $h$ is given by $V = \\frac{1}{3}\\pi r^2 h$.]<br>The diagram above shows a right circular hollow cone of negligible thickness with fixed height $h$ cm and fixed semi-vertical angle $\\theta$ radians standing on a horizontal ground. A smaller inverted right circular cone of height $a$ cm and base radius $x$ cm is inscribed in the cone as shown.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Show that the volume, $V\\text{ cm}^3$ of the smaller inverted cone is given by $$V = \\frac{\\pi x^2}{3}(h - x\\cot\\theta).$$",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 210 185" width="210" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><polygon points="105,18 105,95 145,95" fill="rgba(91,155,213,0.22)" stroke="#4a8fe7" stroke-width="1.5"/><line x1="105" y1="18" x2="40" y2="165"/><line x1="105" y1="18" x2="170" y2="165"/><line x1="40" y1="165" x2="170" y2="165"/><line x1="105" y1="18" x2="105" y2="165" stroke-dasharray="4,3" opacity="0.6"/><polyline points="105,88 112,88 112,95" fill="none"/><path d="M 105,52 A 34,34 0 0 0 120.7,48.2" fill="none"/><text x="115" y="61" text-anchor="middle" stroke="none" font-style="italic">θ</text><text x="125" y="109" text-anchor="middle" stroke="none" font-style="italic">x</text><text x="98" y="62" text-anchor="end" stroke="none" font-style="italic">h − a</text><text x="98" y="135" text-anchor="end" stroke="none" font-style="italic">a</text></svg>`,
        solution: "From the vertical cross-section above the inverted cone's base, the remaining height above the base is $h - a$: $$\\tan\\theta = \\frac{x}{h - a} \\implies h - a = \\frac{x}{\\tan\\theta} = x\\cot\\theta \\implies a = h - x\\cot\\theta.$$ Volume of the smaller inverted cone: $$V = \\frac{1}{3}\\pi x^2 a = \\frac{\\pi x^2}{3}(h - x\\cot\\theta). \\text{ (shown)}$$"
      },
      {
        label: "(b)",
        marks: 5,
        prompt: "As $x$ varies, use differentiation to find the stationary value of $V$ in terms of $\\pi$, $h$ and $\\theta$ and determine its nature.",
        type: "self",
        solution: "$$\\frac{\\mathrm{d}V}{\\mathrm{d}x} = \\frac{2}{3}\\pi x h - \\pi x^2\\cot\\theta.$$ At a stationary point, $\\frac{\\mathrm{d}V}{\\mathrm{d}x} = 0$: $$\\pi x\\left(\\frac{2h}{3} - x\\cot\\theta\\right) = 0.$$ Since $x > 0$, $x = \\frac{2h}{3\\cot\\theta} = \\frac{2}{3}h\\tan\\theta$.<br>Using the second derivative test: $$\\frac{\\mathrm{d}^2 V}{\\mathrm{d}x^2} = \\frac{2\\pi}{3}h - 2\\pi x\\cot\\theta.$$ When $x = \\frac{2}{3}h\\tan\\theta$: $$\\frac{\\mathrm{d}^2 V}{\\mathrm{d}x^2} = \\frac{2\\pi}{3}h - 2\\pi\\left(\\frac{2}{3}h\\tan\\theta\\right)\\cot\\theta = \\frac{2\\pi}{3}h - \\frac{4\\pi}{3}h = -\\frac{2\\pi}{3}h < 0 \\quad (\\text{since } h > 0).$$ Hence $V$ is a <strong>maximum</strong> when $x = \\frac{2}{3}h\\tan\\theta$.<br>Maximum stationary value of $V$: $$V = \\frac{\\pi\\left(\\frac{2}{3}h\\tan\\theta\\right)^2}{3}\\left(h - \\frac{2}{3}h\\tan\\theta\\cot\\theta\\right) = \\frac{4\\pi h^2\\tan^2\\theta}{27}\\left(\\frac{h}{3}\\right) = \\frac{4\\pi h^3}{81}\\tan^2\\theta.$$"
      },
      {
        label: "(c)",
        marks: 3,
        prompt: "Determine the exact rate at which $V$ is changing when $\\theta = \\frac{\\pi}{6}$, $h = 10$ and $x = 3$ given that $x$ is increasing at a rate of $0.2$ cm per second.",
        type: "auto",
        mode: "number",
        answer: "4*pi - 9*sqrt(3)*pi/5",
        exactRequired: true,
        placeholder: "Exact value",
        solution: "Given $\\frac{\\mathrm{d}x}{\\mathrm{d}t} = 0.2$: $$\\frac{\\mathrm{d}V}{\\mathrm{d}t} = \\frac{\\mathrm{d}V}{\\mathrm{d}x} \\times \\frac{\\mathrm{d}x}{\\mathrm{d}t} = \\left(\\frac{2}{3}\\pi x h - \\pi x^2\\cot\\theta\\right)\\frac{\\mathrm{d}x}{\\mathrm{d}t}.$$ Substituting $\\theta = \\frac{\\pi}{6}$, $h = 10$, $x = 3$, $\\cot\\left(\\frac{\\pi}{6}\\right) = \\sqrt{3}$: $$\\frac{\\mathrm{d}V}{\\mathrm{d}t} = \\left[\\frac{2}{3}\\pi(3)(10) - \\pi(3^2)\\sqrt{3}\\right] \\times 0.2 = (20\\pi - 9\\sqrt{3}\\pi)\\left(\\frac{1}{5}\\right) = 4\\pi - \\frac{9\\sqrt{3}\\pi}{5}\\text{ cm}^3\\text{/s}.$$"
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q7",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q7",
    category: "pure",
    topics: ["Complex Numbers"],
    stem: "<em>Do not use a calculator in answering this question.</em><br>The equation $\\mathrm{i}z^3 - 1 = 0$ has $3$ roots $z_1$, $z_2$ and $z_3$ which are represented by points $A$, $B$ and $C$ respectively on an Argand diagram. It is given that $z_1$ is purely imaginary and the real component of $z_2$ is positive.",
    parts: [
      {
        label: "(a)",
        marks: 4,
        prompt: "Find the exact values of $z_1$, $z_2$ and $z_3$.",
        type: "auto",
        mode: "complex-list",
        answer: ["i", "(sqrt(3)-i)/2", "(-sqrt(3)-i)/2"],
        placeholder: "Three exact roots separated by commas",
        solution: "Let $f(z) = \\mathrm{i}z^3 - 1$. Since $f(\\mathrm{i}) = \\mathrm{i}(\\mathrm{i})^3 - 1 = \\mathrm{i}(-\\mathrm{i}) - 1 = 0$, $z - \\mathrm{i}$ is a factor of $f(z)$.<br>Factorising: $$\\mathrm{i}z^3 - 1 = \\mathrm{i}(z^3 + \\mathrm{i}) = \\mathrm{i}(z - \\mathrm{i})(z^2 + \\mathrm{i}z - 1).$$ Solving $z^2 + \\mathrm{i}z - 1 = 0$: $$z = \\frac{-\\mathrm{i} \\pm \\sqrt{\\mathrm{i}^2 - 4(1)(-1)}}{2} = \\frac{-\\mathrm{i} \\pm \\sqrt{3}}{2}.$$ Using the given conditions ($z_1$ purely imaginary and $\\text{Re}(z_2) > 0$): $$z_1 = \\mathrm{i}, \\quad z_2 = \\frac{\\sqrt{3} - \\mathrm{i}}{2}, \\quad z_3 = \\frac{-\\sqrt{3} - \\mathrm{i}}{2}.$$"
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "Determine the modulus and the arguments of $z_1$, $z_2$ and $z_3$ where $-\\pi < \\arg(z) \\le \\pi$.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "|z_1| = |z_2| = |z_3| =", answer: "1", exactRequired: true, placeholder: "Exact modulus" },
          { label: "arg(z_1) =", answer: "pi/2", exactRequired: true, placeholder: "Exact radian value" },
          { label: "arg(z_2) =", answer: "-pi/6", exactRequired: true, placeholder: "Exact radian value" },
          { label: "arg(z_3) =", answer: "-5*pi/6", exactRequired: true, placeholder: "Exact radian value" }
        ],
        solution: "Moduli: $$|z_1| = 1, \\quad |z_2| = \\sqrt{\\left(\\frac{\\sqrt{3}}{2}\\right)^2 + \\left(-\\frac{1}{2}\\right)^2} = 1, \\quad |z_3| = \\sqrt{\\left(-\\frac{\\sqrt{3}}{2}\\right)^2 + \\left(-\\frac{1}{2}\\right)^2} = 1.$$ Arguments ($-\\pi < \\arg(z) \\le \\pi$):<br>- $z_1 = \\mathrm{i}$ lies on the positive imaginary axis: $\\arg(z_1) = \\frac{\\pi}{2}$.<br>- $z_2 = \\frac{\\sqrt{3} - \\mathrm{i}}{2}$ is in the 4th quadrant: $\\arg(z_2) = -\\tan^{-1}\\left(\\frac{1/2}{\\sqrt{3}/2}\\right) = -\\tan^{-1}\\left(\\frac{1}{\\sqrt{3}}\\right) = -\\frac{\\pi}{6}$.<br>- $z_3 = \\frac{-\\sqrt{3} - \\mathrm{i}}{2}$ is in the 3rd quadrant: $\\arg(z_3) = -\\pi + \\tan^{-1}\\left(\\frac{1}{\\sqrt{3}}\\right) = -\\pi + \\frac{\\pi}{6} = -\\frac{5\\pi}{6}$."
      },
      {
        label: "(c)",
        marks: 3,
        prompt: "Sketch $A$, $B$ and $C$ on an Argand diagram and state the geometrical shape of $ABC$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 240 230" width="240" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="15.0" y1="115.0" x2="225.0" y2="115.0"/><polyline points="218.9,118.5 225.0,115.0 218.9,111.5" fill="none"/><line x1="115.0" y1="215.0" x2="115.0" y2="15.0"/><polyline points="118.5,21.1 115.0,15.0 111.5,21.1" fill="none"/><circle cx="115.0" cy="115.0" r="72" fill="none" stroke-dasharray="4,3" opacity="0.55"/><polygon points="115.0,43.0 177.4,151.0 52.6,151.0" fill="rgba(91,155,213,0.22)" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="115.0" cy="43.0" r="3.5" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="177.4" cy="151.0" r="3.5" fill="#4a8fe7" stroke="#4a8fe7"/><circle cx="52.6" cy="151.0" r="3.5" fill="#4a8fe7" stroke="#4a8fe7"/><text x="223.0" y="129.0" text-anchor="end" stroke="none" font-style="italic">Re</text><text x="122.0" y="20.0" text-anchor="start" stroke="none" font-style="italic">Im</text><text x="109.0" y="128.0" text-anchor="end" stroke="none" font-style="italic">O</text><text x="124.0" y="40.0" text-anchor="start" stroke="none" font-size="10">A(0, 1)</text><text x="180.0" y="167.0" text-anchor="middle" stroke="none" font-size="10">B(√3/2, −1/2)</text><text x="52.0" y="167.0" text-anchor="middle" stroke="none" font-size="10">C(−√3/2, −1/2)</text></svg>`,
        solution: "The points $A(0, 1)$, $B\\left(\\frac{\\sqrt{3}}{2}, -\\frac{1}{2}\\right)$ and $C\\left(-\\frac{\\sqrt{3}}{2}, -\\frac{1}{2}\\right)$ all lie on the unit circle $|z| = 1$ with consecutive argument differences of $\\frac{2\\pi}{3}$.<br>Geometrical shape of $ABC$: <strong>equilateral triangle</strong>."
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q8",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q8",
    category: "pure",
    topics: ["Vectors"],
    stem: "The plane $\\Pi_1$ is defined by the equation $\\mathbf{r} \\cdot ((\\beta - 1)\\mathbf{i} + \\beta\\mathbf{j} + 2\\beta\\mathbf{k}) = -3$ where $\\beta$ is a real constant. A point $P$ has coordinates $(3, 1, -2)$.",
    parts: [
      {
        label: "(a)",
        marks: 1,
        prompt: "Verify that the point $P$ lies on $\\Pi_1$.",
        type: "self",
        solution: "$$\\begin{pmatrix} 3 \\\\ 1 \\\\ -2 \\end{pmatrix} \\cdot \\begin{pmatrix} \\beta - 1 \\\\ \\beta \\\\ 2\\beta \\end{pmatrix} = 3(\\beta - 1) + \\beta - 4\\beta = -3.$$ Since the position vector of $P$ satisfies the equation of $\\Pi_1$ for all real values of $\\beta$, $P$ lies on $\\Pi_1$. (verified)"
      },
      {
        label: "(b)",
        marks: 3,
        prompt: "The plane $\\Pi_2$ contains $P$ and is parallel to the vectors $\\begin{pmatrix} 1 \\\\ 1 \\\\ 2 \\end{pmatrix}$ and $\\begin{pmatrix} 1 \\\\ 3 \\\\ 4 \\end{pmatrix}$. Find, in terms of $\\beta$, the vector equation of the line $l$ where $\\Pi_1$ and $\\Pi_2$ meet.",
        type: "self",
        solution: "A normal vector to $\\Pi_2$ is $$\\begin{pmatrix} 1 \\\\ 1 \\\\ 2 \\end{pmatrix} \\times \\begin{pmatrix} 1 \\\\ 3 \\\\ 4 \\end{pmatrix} = \\begin{pmatrix} -2 \\\\ -2 \\\\ 2 \\end{pmatrix} = 2\\begin{pmatrix} -1 \\\\ -1 \\\\ 1 \\end{pmatrix}.$$ Taking $\\mathbf{n}_2 = \\begin{pmatrix} -1 \\\\ -1 \\\\ 1 \\end{pmatrix}$, a direction vector of the line of intersection $l$ is $$\\mathbf{n}_1 \\times \\mathbf{n}_2 = \\begin{pmatrix} \\beta - 1 \\\\ \\beta \\\\ 2\\beta \\end{pmatrix} \\times \\begin{pmatrix} -1 \\\\ -1 \\\\ 1 \\end{pmatrix} = \\begin{pmatrix} 3\\beta \\\\ 1 - 3\\beta \\\\ 1 \\end{pmatrix}.$$ Since $P(3, 1, -2)$ lies on both $\\Pi_1$ and $\\Pi_2$, $P$ lies on $l$.<br>Vector equation of $l$: $$\\mathbf{r} = \\begin{pmatrix} 3 \\\\ 1 \\\\ -2 \\end{pmatrix} + \\lambda\\begin{pmatrix} 3\\beta \\\\ 1 - 3\\beta \\\\ 1 \\end{pmatrix}, \\quad \\lambda \\in \\mathbb{R}.$$"
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "The plane $\\Pi_3$ has cartesian equation $x + 2y = 29 - 4z$. It is known that there is no common point of intersection between $\\Pi_1$, $\\Pi_2$ and $\\Pi_3$. Comment on the relationship between $l$ and $\\Pi_3$. Hence find the value of $\\beta$.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 260 135" width="260" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><ellipse cx="130" cy="95" rx="95" ry="24" fill="rgba(91,155,213,0.18)" stroke="#4a8fe7" stroke-width="1.5"/><line x1="35" y1="35" x2="225" y2="35" stroke="#4a8fe7" stroke-width="2"/><circle cx="155" cy="35" r="3" fill="#4a8fe7" stroke="#4a8fe7"/><line x1="125" y1="95" x2="125" y2="55" stroke="#cf5652" stroke-width="1.5"/><polyline points="128.5,61.1 125.0,55.0 121.5,61.1" fill="none" stroke="#cf5652"/><text x="42" y="27" text-anchor="start" stroke="none" font-style="italic">l</text><text x="155" y="25" text-anchor="middle" stroke="none" font-size="10">P(3, 1, −2)</text><text x="118" y="75" text-anchor="end" stroke="none" font-size="10">n₃ = (1, 2, 4)</text><text x="200" y="108" text-anchor="end" stroke="none" font-size="10">Π₃</text></svg>`,
        solution: "Since $\\Pi_1$, $\\Pi_2$ and $\\Pi_3$ have no common point of intersection, the line $l$ (where $\\Pi_1$ and $\\Pi_2$ meet) has no intersection point with $\\Pi_3$. Hence <strong>$l$ is parallel to $\\Pi_3$</strong> (and does not lie in $\\Pi_3$).<br>The normal to $\\Pi_3$ is $\\mathbf{n}_3 = \\begin{pmatrix} 1 \\\\ 2 \\\\ 4 \\end{pmatrix}$, which is perpendicular to the direction vector of $l$: $$\\begin{pmatrix} 3\\beta \\\\ 1 - 3\\beta \\\\ 1 \\end{pmatrix} \\cdot \\begin{pmatrix} 1 \\\\ 2 \\\\ 4 \\end{pmatrix} = 0$$ $$3\\beta + 2 - 6\\beta + 4 = 0 \\implies 3\\beta = 6 \\implies \\beta = 2.$$ (Note: we can also check $P$ does not lie on $\\Pi_3$, since $3 + 2(1) + 4(-2) = -3 \\ne 29$.)"
      },
      {
        label: "(d)",
        marks: 4,
        prompt: "It is now given that $\\beta = 3$. Given that a point $A$ lies on $\\Pi_3$ and $P$ is the foot of the perpendicular from $A$ to $\\Pi_1$, find the coordinates of $A$.",
        type: "auto",
        mode: "tuple",
        answer: [5, 4, 4],
        exactRequired: true,
        placeholder: "Coordinates (x, y, z)",
        solution: "When $\\beta = 3$, the normal to $\\Pi_1$ is $\\mathbf{n}_1 = \\begin{pmatrix} 2 \\\\ 3 \\\\ 6 \\end{pmatrix}$. Since $P$ is the foot of the perpendicular from $A$ to $\\Pi_1$, $A$ lies on the line $l_{AP}$ passing through $P(3, 1, -2)$ parallel to $\\mathbf{n}_1$: $$l_{AP} : \\mathbf{r} = \\begin{pmatrix} 3 \\\\ 1 \\\\ -2 \\end{pmatrix} + \\mu\\begin{pmatrix} 2 \\\\ 3 \\\\ 6 \\end{pmatrix}, \\quad \\mu \\in \\mathbb{R}.$$ Since $A$ also lies on $\\Pi_3$: $$\\begin{pmatrix} 3 + 2\\mu \\\\ 1 + 3\\mu \\\\ -2 + 6\\mu \\end{pmatrix} \\cdot \\begin{pmatrix} 1 \\\\ 2 \\\\ 4 \\end{pmatrix} = 29$$ $$3 + 2\\mu + 2 + 6\\mu - 8 + 24\\mu = 29 \\implies 32\\mu = 32 \\implies \\mu = 1.$$ Hence $\\mathbf{a} = \\begin{pmatrix} 3 \\\\ 1 \\\\ -2 \\end{pmatrix} + \\begin{pmatrix} 2 \\\\ 3 \\\\ 6 \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ 4 \\\\ 4 \\end{pmatrix}$, so the coordinates of $A$ are $(5, 4, 4)$."
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q9",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q9",
    category: "pure",
    topics: ["Maclaurin Series", "Differentiation"],
    stem: "",
    parts: [
      {
        label: "(a)",
        marks: 3,
        prompt: "Expand $\\frac{1}{\\sqrt{1 + 3x}}$ in ascending powers of $x$, up to and including the term in $x^2$. State the range of values of $x$ for which the expansion is valid.",
        type: "self",
        solution: "$$\\frac{1}{\\sqrt{1 + 3x}} = (1 + 3x)^{-\\frac{1}{2}} = 1 + \\left(-\\frac{1}{2}\\right)(3x) + \\frac{\\left(-\\frac{1}{2}\\right)\\left(-\\frac{3}{2}\\right)}{2}(3x)^2 + \\dots$$ $$= 1 - \\frac{3}{2}x + \\frac{27}{8}x^2 + \\dots$$ The expansion is valid for $|3x| < 1$, i.e. $-\\frac{1}{3} < x < \\frac{1}{3}$."
      },
      {
        label: "(b)",
        marks: 4,
        prompt: "It is given that $y + xy = 2 + \\sin x$ and $y = f(x)$. Find the Maclaurin series for $f(x)$, up to and including the term in $x^2$.",
        type: "auto",
        mode: "expr",
        answer: "2 - x + x^2",
        vars: { x: [1, 2, 3] },
        placeholder: "Polynomial in x up to x^2",
        solution: "<strong>Method 1 (Standard series):</strong> $$y = \\frac{2 + \\sin x}{1 + x} = (2 + \\sin x)(1 + x)^{-1}$$ $$= (2 + x + \\dots)(1 - x + x^2 + \\dots) = 2 - x + x^2 + \\dots$$<br><strong>Method 2 (Implicit differentiation):</strong><br>At $x = 0$: $y(0) = 2 + \\sin 0 = 2$.<br>Differentiating w.r.t. $x$: $(1 + x)\\frac{\\mathrm{d}y}{\\mathrm{d}x} + y = \\cos x$. At $x = 0$: $\\frac{\\mathrm{d}y}{\\mathrm{d}x} + 2 = 1 \\implies \\frac{\\mathrm{d}y}{\\mathrm{d}x} = -1$.<br>Differentiating again: $(1 + x)\\frac{\\mathrm{d}^2 y}{\\mathrm{d}x^2} + 2\\frac{\\mathrm{d}y}{\\mathrm{d}x} = -\\sin x$. At $x = 0$: $\\frac{\\mathrm{d}^2 y}{\\mathrm{d}x^2} + 2(-1) = 0 \\implies \\frac{\\mathrm{d}^2 y}{\\mathrm{d}x^2} = 2$.<br>Hence $f(x) = 2 - x + \\frac{2}{2!}x^2 + \\dots = 2 - x + x^2 + \\dots$"
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "Use your results from parts (a) and (b) to find the Maclaurin series for $\\frac{f(x)}{\\sqrt{1 + 3x}}$, up to and including the term in $x^2$.",
        type: "auto",
        mode: "expr",
        answer: "2 - 4*x + 37/4*x^2",
        vars: { x: [1, 2, 3] },
        placeholder: "Polynomial in x up to x^2",
        solution: "$$\\frac{f(x)}{\\sqrt{1 + 3x}} \\approx (2 - x + x^2)\\left(1 - \\frac{3}{2}x + \\frac{27}{8}x^2\\right)$$ $$= 2 - 3x + \\frac{27}{4}x^2 - x + \\frac{3}{2}x^2 + x^2 + \\dots = 2 - 4x + \\frac{37}{4}x^2 + \\dots$$"
      },
      {
        label: "(d)",
        marks: 3,
        prompt: "Given that $\\theta$ is sufficiently small for $\\theta^5$ and higher powers of $\\theta$ to be neglected, show that $$\\frac{f(\\sin^2\\theta)}{\\sqrt{1 + 3\\sin^2\\theta}} \\approx p + q\\theta^2 + r\\theta^4$$ where $p$, $q$ and $r$ are constants to be determined.",
        type: "auto",
        mode: "multi-field",
        fields: [
          { label: "p =", answer: "2", exactRequired: true, placeholder: "Integer value" },
          { label: "q =", answer: "-4", exactRequired: true, placeholder: "Integer value" },
          { label: "r =", answer: "127/12", placeholder: "Exact or 3 s.f." }
        ],
        solution: "Since $\\theta$ is small, $\\sin\\theta \\approx \\theta - \\frac{\\theta^3}{6}$, so $$x = \\sin^2\\theta \\approx \\left(\\theta - \\frac{\\theta^3}{6}\\right)^2 \\approx \\theta^2 - \\frac{\\theta^4}{3}.$$ Substituting into the result from part (c): $$\\frac{f(\\sin^2\\theta)}{\\sqrt{1 + 3\\sin^2\\theta}} \\approx 2 - 4\\left(\\theta^2 - \\frac{\\theta^4}{3}\\right) + \\frac{37}{4}\\left(\\theta^2 - \\frac{\\theta^4}{3}\\right)^2$$ $$= 2 - 4\\theta^2 + \\frac{4}{3}\\theta^4 + \\frac{37}{4}\\theta^4 + \\dots = 2 - 4\\theta^2 + \\frac{127}{12}\\theta^4 + \\dots$$ Hence $p = 2$, $q = -4$ and $r = \\frac{127}{12}$ (or $10.6$ to 3 s.f.)."
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q10",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q10",
    category: "pure",
    topics: ["Sequences & Series"],
    stem: "",
    parts: [
      {
        label: "(a)(i)",
        marks: 3,
        prompt: "When Jane was born on 1st January 2000, her grandmother decided to open a savings account for her that earns a fixed rate of $0.5\\%$ interest per month. A deposit of $k$ dollars is made at the start of every month, with the first deposit made on the day Jane was born. Interest is calculated on the total amount in the account at the end of every month, with the first interest added on the last day of January 2000.<br>Show that the total amount in Jane's account the day just before she turned $7$ years old is $201(1.005^{84} - 1)k$ dollars.",
        type: "self",
        solution: "The day before Jane turned $7$ years old corresponds to $7 \\times 12 = 84$ completed months.<br>The $84$ monthly deposits earn interest for $84, 83, \\dots, 1$ months respectively, so the total amount $A_{84}$ (in dollars) is: $$A_{84} = 1.005^{84}k + 1.005^{83}k + \\dots + 1.005k.$$ Summing the geometric series with first term $1.005k$, common ratio $1.005$ and $84$ terms: $$A_{84} = \\frac{1.005k(1.005^{84} - 1)}{1.005 - 1} = 201(1.005^{84} - 1)k \\text{ dollars. (shown)}$$"
      },
      {
        label: "(a)(ii)",
        marks: 2,
        prompt: "Determine the least integer value of $k$ such that the total amount in Jane's account the day just before she turned $18$ would be at least $30\\,000$ dollars.",
        type: "auto",
        mode: "number",
        answer: "78",
        exactRequired: true,
        placeholder: "Integer value",
        solution: "The day before Jane turned $18$ years old corresponds to $18 \\times 12 = 216$ months.<br>$$A_{216} = 201(1.005^{216} - 1)k \\ge 30\\,000 \\implies k \\ge \\frac{30\\,000}{201(1.005^{216} - 1)} \\approx 77.06.$$ Thus, the least integer value of $k$ is $78$."
      },
      {
        label: "(b)(i)",
        marks: 4,
        prompt: "On 1st January 2018, she decided to withdraw $20\\,000$ dollars from the savings account and put it in another account that earns a fixed rate of $0.6\\%$ interest per month. Every year on her birthday starting from 1st January 2019, she withdrew $1800$ dollars to buy herself a gift. Interest is calculated on the total amount in the account at the end of every month, with the first interest added on the last day of January 2018.<br>Determine the number of years she will be able to withdraw $1800$ dollars to buy herself a gift.",
        type: "auto",
        mode: "number",
        answer: "24",
        exactRequired: true,
        placeholder: "Integer value",
        solution: "After the 1st withdrawal of $1800$ dollars (on 1st Jan 2019), the amount left is $1.006^{12}(20\\,000) - 1800$ dollars.<br>After $n$ withdrawals of $1800$ dollars, the amount left (in dollars) is: $$1.006^{12n}(20\\,000) - 1800\\left(1.006^{12(n-1)} + 1.006^{12(n-2)} + \\dots + 1\\right)$$ $$= 1.006^{12n}(20\\,000) - 1800\\left(\\frac{1.006^{12n} - 1}{1.006^{12} - 1}\\right).$$ Using GC to check when the balance becomes non-positive (or less than $1800$ at year-end):<br>For $n = 24$, amount left after the 24th withdrawal is $744.17$ dollars ($> 0$).<br>For $n = 25$, amount would be $-1000.44$ dollars ($< 0$).<br>Hence Jane can withdraw $1800$ dollars for $24$ years."
      },
      {
        label: "(b)(ii)",
        marks: 2,
        prompt: "Jane will close the account at the end of the same year after her last withdrawal of $1800$ dollars. How much will she get upon closing the account? Give your answer to the nearest cent.",
        type: "auto",
        mode: "number",
        answer: "799.56",
        dp: 2,
        placeholder: "Amount in dollars (2 d.p.)",
        solution: "Immediately after her 24th withdrawal of $1800$ dollars, the balance is: $$1.006^{12(24)}(20\\,000) - 1800\\left(\\frac{1.006^{12(24)} - 1}{1.006^{12} - 1}\\right) = 744.174756\\dots\\text{ dollars.}$$ At the end of that year ($12$ months of interest at $0.6\\%$ per month), the closing amount is: $$744.174756\\dots \\times 1.006^{12} = 799.5593\\dots \\approx 799.56\\text{ dollars.}$$"
      }
    ]
  },
  {
    id: "HCI-2026-P1-Q11",
    year: 2026,
    school: "HCI",
    paper: "2026 Prelim Paper 1",
    qNum: "Q11",
    category: "pure",
    topics: ["Differential Equations", "Graphs & Transformations"],
    stem: "A botanist is monitoring the temperature, $\\theta$ (in degrees Celsius), of a specialised greenhouse at time $t$ hours after noon. The temperature of the greenhouse is affected by the external environment and an automated internal cooling system. The rate of change of temperature of the greenhouse is modeled by the differential equation $$\\frac{\\mathrm{d}\\theta}{\\mathrm{d}t} = -\\frac{1}{10}(\\theta - 20) - k(\\theta - 20)^2,$$ where $k$ is a positive constant. At noon, the temperature of the greenhouse is $25°\\text{C}$. It is known that if the temperature of the greenhouse is $22°\\text{C}$, it would decrease at a rate of $0.26°\\text{C}$ per hour.",
    parts: [
      {
        label: "(a)",
        marks: 2,
        prompt: "Show that $k = \\frac{3}{200}$.",
        type: "self",
        solution: "When $\\theta = 22$, $\\frac{\\mathrm{d}\\theta}{\\mathrm{d}t} = -0.26$: $$-0.26 = -\\frac{1}{10}(22 - 20) - k(22 - 20)^2$$ $$-0.26 = -0.2 - 4k \\implies 4k = 0.06 \\implies k = \\frac{0.06}{4} = \\frac{3}{200}. \\text{ (shown)}$$"
      },
      {
        label: "(b)",
        marks: 6,
        prompt: "By using the substitution $u = \\theta - 20$, solve the differential equation to show that $$\\theta = 20 + \\frac{20}{7\\mathrm{e}^{0.1t} - 3}.$$",
        type: "self",
        solution: "With $k = \\frac{3}{200}$ and $u = \\theta - 20$, we have $\\frac{\\mathrm{d}u}{\\mathrm{d}t} = \\frac{\\mathrm{d}\\theta}{\\mathrm{d}t}$: $$\\frac{\\mathrm{d}u}{\\mathrm{d}t} = -\\frac{1}{10}u - \\frac{3}{200}u^2 = -\\frac{u(20 + 3u)}{200}.$$ Separating variables: $$\\int \\frac{200}{u(20 + 3u)}\\,\\mathrm{d}u = \\int -1\\,\\mathrm{d}t$$ Using partial fractions: $$\\int \\left(\\frac{10}{u} - \\frac{30}{20 + 3u}\\right)\\mathrm{d}u = -t + C$$ $$10\\ln|u| - 10\\ln|20 + 3u| = -t + C \\implies \\ln\\left|\\frac{u}{20 + 3u}\\right| = -\\frac{1}{10}t + C'$$ $$\\frac{u}{20 + 3u} = A\\mathrm{e}^{-0.1t}, \\quad \\text{where } A = \\pm\\mathrm{e}^{C'}.$$ At $t = 0$, $\\theta = 25 \\implies u = 5$: $$\\frac{5}{20 + 15} = A \\implies A = \\frac{1}{7}.$$ Therefore: $$\\frac{u}{20 + 3u} = \\frac{1}{7}\\mathrm{e}^{-0.1t} \\implies \\frac{20 + 3u}{u} = 7\\mathrm{e}^{0.1t} \\implies \\frac{20}{u} = 7\\mathrm{e}^{0.1t} - 3$$ $$u = \\frac{20}{7\\mathrm{e}^{0.1t} - 3} \\implies \\theta = 20 + \\frac{20}{7\\mathrm{e}^{0.1t} - 3}. \\text{ (shown)}$$"
      },
      {
        label: "(c)",
        marks: 2,
        prompt: "The cooling system triggers an alarm if the temperature of the greenhouse drops below $21°\\text{C}$. Find the time, to the nearest minute, when this alarm will be triggered.",
        type: "self",
        solution: "Set $\\theta < 21$: $$20 + \\frac{20}{7\\mathrm{e}^{0.1t} - 3} < 21 \\implies \\frac{20}{7\\mathrm{e}^{0.1t} - 3} < 1.$$ Since $7\\mathrm{e}^{0.1t} - 3 > 0$ for $t \\ge 0$: $$7\\mathrm{e}^{0.1t} - 3 > 20 \\implies 7\\mathrm{e}^{0.1t} > 23 \\implies t > 10\\ln\\left(\\frac{23}{7}\\right) \\approx 11.896\\text{ hours.}$$ Converting the fractional hours to minutes: $0.89584 \\times 60 = 53.75 \\approx 54$ minutes.<br>Starting from noon ($12:00$ pm), $11$ hours $54$ minutes later is <strong>11:54 pm</strong> (or $2354$ hours)."
      },
      {
        label: "(d)",
        marks: 2,
        prompt: "Sketch the graph of $\\theta$ against $t$, clearly labelling the coordinates of any intercepts and the equations of any asymptotes.",
        type: "self",
        solutionSvg: `<svg viewBox="0 0 280 175" width="280" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,serif" font-size="11" fill="#2c2925" stroke="#2c2925"><line x1="25.0" y1="155.0" x2="265.0" y2="155.0"/><polyline points="258.9,158.5 265.0,155.0 258.9,151.5" fill="none"/><line x1="45.0" y1="165.0" x2="45.0" y2="10.0"/><polyline points="48.5,16.1 45.0,10.0 41.5,16.1" fill="none"/><line x1="45.0" y1="45.0" x2="255.0" y2="45.0" stroke-dasharray="4,3" opacity="0.65"/><polyline points="45.0,17.5 60.0,26.7 75.0,32.1 90.0,35.7 105.0,38.1 120.0,39.8 135.0,41.1 150.0,42.0 165.0,42.8 180.0,43.3 195.0,43.7 210.0,44.0 225.0,44.2 240.0,44.4 255.0,44.5" fill="none" stroke="#4a8fe7" stroke-width="2" stroke-linejoin="round"/><circle cx="45.0" cy="17.5" r="3" fill="#4a8fe7" stroke="#4a8fe7"/><text x="39.0" y="166.0" text-anchor="end" stroke="none">0</text><text x="264.0" y="168.0" text-anchor="end" stroke="none" font-style="italic">t</text><text x="52.0" y="15.0" text-anchor="start" stroke="none" font-style="italic">θ</text><text x="53.0" y="24.0" text-anchor="start" stroke="none" font-size="10">(0, 25)</text><text x="255.0" y="60.0" text-anchor="end" stroke="none" font-size="10">θ = 20</text></svg>`,
        solution: "For $t \\ge 0$, the graph starts at the $\\theta$-intercept $(0, 25)$ and decreases strictly towards the horizontal asymptote $\\theta = 20$ as $t$ → ∞."
      }
    ]
  }
]);
