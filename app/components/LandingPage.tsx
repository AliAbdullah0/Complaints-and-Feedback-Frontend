'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ResolveLogo } from './ResolveLogo';

export default function LandingPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotsCanvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStage, setActiveStage] = useState(1);
  const [dotsMode, setDotsMode] = useState('all');
  const [selectedRole, setSelectedRole] = useState(0);
  const [categoryResult, setCategoryResult] = useState('Service Quality');
  const [similarResult, setSimilarResult] = useState('No close match yet');

  // Animated canvas background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const r = window.devicePixelRatio || 1;

      if (w) {
        if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) {
          canvas.width = w * r;
          canvas.height = h * r;
        }
        ctx.setTransform(r, 0, 0, r, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const end = h * 0.34;
        for (let i = 0; i < 34; i++) {
          const y0 = h * 0.75 * ((i * 0.618) % 1);
          const at = (u: number) => {
            const e = u * u * (3 - 2 * u);
            return y0 + (end - y0) * e + Math.sin(u * 7 + i + t / 2600) * 22 * (1 - e);
          };

          ctx.beginPath();
          for (let k = 0; k <= 60; k++) {
            ctx.lineTo((w * k) / 60, at(k / 60));
          }
          ctx.strokeStyle = 'rgba(138, 164, 200, 0.16)';
          ctx.stroke();

          if (i % 3 === 0) {
            const u = (t / 14000 + i * 0.137) % 1;
            ctx.fillStyle = u > 0.75 ? '#7dab8b' : '#8aa4c8';
            ctx.fillRect(w * u - 1.5, at(u) - 1.5, 3, 3);
          }
        }
      }

      if (!still) {
        requestAnimationFrame(draw);
      }
    };

    draw(0);
    if (still) {
      window.addEventListener('resize', () => draw(0));
      return () => window.removeEventListener('resize', () => draw(0));
    }
  }, []);

  // Intersection observer for stages
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const n = Number((entry.target as HTMLElement).dataset.n);
          setActiveStage(n);
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );

    document.querySelectorAll('.stage').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Dots canvas animation
  useEffect(() => {
    const dotsCanvas = dotsCanvasRef.current;
    if (!dotsCanvas) return;

    const g = dotsCanvas.getContext('2d');
    if (!g) return;

    const N = 240;
    type DotBucket = readonly [string, number];
    const sets: Record<'st' | 'dp', readonly DotBucket[]> = {
      st: [['Submitted', 70], ['In progress', 96], ['Resolved', 74]],
      dp: [['Hostel', 72], ['Library', 56], ['Academic', 48], ['Admin', 36], ['Transport', 28]],
    };

    const pick = (set: readonly DotBucket[], j: number): [number, number] => {
      let k = 0;
      while (j >= set[k][1]) j -= set[k++][1];
      return [k, j];
    };

    const pts = [...Array(N)].map((_, i) => ({
      x: 0,
      y: 0,
      st: pick(sets.st, (i * 97) % N),
      dp: pick(sets.dp, (i * 53) % N),
    }));

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Initialize canvas size immediately
    const initCanvas = () => {
      const w = dotsCanvas.clientWidth;
      const h = dotsCanvas.clientHeight;
      const r = window.devicePixelRatio || 1;
      if (w && h) {
        dotsCanvas.width = w * r;
        dotsCanvas.height = h * r;
      }
    };

    // Small delay to ensure canvas is rendered
    setTimeout(initCanvas, 100);

    const drawDots = () => {
      const w = dotsCanvas.clientWidth;
      const h = dotsCanvas.clientHeight;
      const r = window.devicePixelRatio || 1;

      if (w && h) {
        if (dotsCanvas.width !== Math.round(w * r) || dotsCanvas.height !== Math.round(h * r)) {
          dotsCanvas.width = w * r;
          dotsCanvas.height = h * r;
        }
        g.setTransform(r, 0, 0, r, 0, 0);
        g.clearRect(0, 0, w, h);

        const set = dotsMode === 'st' || dotsMode === 'dp' ? sets[dotsMode] : undefined;
        const n = set ? set.length : 1;
        const max = set ? Math.max(...set.map((a) => a[1])) : N;
        const c = Math.min(dotsMode === 'all' ? 12 : 9, (w / n / 2 - 6) / Math.sqrt(max));

        pts.forEach((p, i) => {
          const [gr, k] = dotsMode === 'st' ? p.st : dotsMode === 'dp' ? p.dp : [0, i];
          const rad = c * Math.sqrt(k + 0.5);
          const a = k * 2.39996;
          const tx = (w * (gr + 0.5)) / n + rad * Math.cos(a);
          const ty = h / 2 - 16 + rad * Math.sin(a);
          const e = still ? 1 : 0.07;

          p.x += (tx - p.x) * e;
          p.y += (ty - p.y) * e;

          g.fillStyle = ['#8aa4c8', '#c4a267', '#7dab8b'][p.st[0]];
          g.beginPath();
          g.arc(p.x, p.y, Math.max(1.5, c * 0.38), 0, 7);
          g.fill();
        });

        g.textAlign = 'center';
        g.font = '12px Geist, sans-serif';
        g.fillStyle = '#8e9093';

        if (set) {
          set.forEach((a, k) => g.fillText(a[0] + ' ' + a[1], (w * (k + 0.5)) / n, h - 10));
        } else {
          g.fillText('Blue submitted, amber in progress, green resolved', w / 2, h - 10);
        }
      }

      requestAnimationFrame(drawDots);
    };

    drawDots();

    const handleResize = () => {
      initCanvas();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [dotsMode]);

  // Text analysis demo
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const rules: Array<[string, RegExp, string]> = [
      ['IT/Internet', /wifi|internet|network|portal/i, 'Poor internet connection in computer lab'],
      ['Infrastructure', /\bac\b|air cond|fan|light|broken|chair/i, 'Air conditioning not working in lab'],
      ['Hostel', /hostel|room|water|mess/i, 'Water supply in hostel block'],
      ['Academic', /exam|grade|result|class|teacher/i, 'Exam result missing'],
    ];

    const match = rules.find((a) => a[1].test(value));
    setCategoryResult(match ? match[0] : 'Service Quality');
    setSimilarResult(match ? match[2] : 'No close match yet');
  };

  const sampleComplaints = [
    { subject: 'Air conditioning not working in lab', status: 'In progress', statusClass: 'warn' },
    { subject: 'Library card not issued', status: 'Resolved', statusClass: 'ok' },
    { subject: 'Bus arrives late', status: 'Submitted', statusClass: 'new' },
  ];

  const staffComplaints = [
    { subject: 'Internet drops in computer lab', status: 'Unassigned', statusClass: '' },
    { subject: 'Water supply in hostel block', status: 'Administration', statusClass: '' },
    { subject: 'Exam result missing', status: 'Academic Affairs', statusClass: '' },
  ];

  const adminStats = [
    { label: 'Open', value: '166', statusClass: 'warn' },
    { label: 'Resolved', value: '74', statusClass: 'ok' },
    { label: 'Busiest department', value: 'Hostel', statusClass: '' },
  ];

  return (
    <div id="landing">
      {/* Hero Section */}
      <section className="hero">
        <canvas id="fx" ref={canvasRef} aria-hidden="true" />
        <div className="w">
          <header>
            <h2><ResolveLogo size={22} fontSize={15} /></h2>
            <nav className="tools">
              <a href="#how">How it works</a>
              <a href="#features">Features</a>
              <a href="#roles">Roles</a>
              <button onClick={() => router.push('/login')}>Sign in</button>
            </nav>
          </header>
          <div className="lead">
            <h1>Every complaint, followed through to resolved</h1>
            <p>Students report a problem once. Staff route it, answer it and close it, with the whole history in one place.</p>
            <div className="tools">
              <button className="p" onClick={() => router.push('/login')}>
                Submit a complaint
              </button>
              <button onClick={() => router.push('/login')}>Staff sign in</button>
            </div>
          </div>
          <div className="frame box">
            <div className="side">
              <span className="on">Complaints</span>
              <span>Dashboard</span>
              <span>Analytics</span>
            </div>
            <div id="preview">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="m">CMP-2026-00301</td>
                    <td>Laptop is working</td>
                    <td className="new">Submitted</td>
                    <td className="m">12/12/2026</td>
                  </tr>
                  <tr>
                    <td className="m">CMP-2026-00267</td>
                    <td>Air conditioning not working in lab</td>
                    <td className="ok">Resolved</td>
                    <td className="m">11/12/2026</td>
                  </tr>
                  <tr>
                    <td className="m">CMP-2026-00244</td>
                    <td>Maintenance request pending for weeks</td>
                    <td className="warn">In progress</td>
                    <td className="m">11/12/2026</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* How it works section */}
      <div className="sec" id="how">
        <div className="w">
          <h3>Follow one complaint from report to resolution</h3>
          <div className="story">
            <div>
              <div className={`stage ${activeStage >= 1 ? 'on' : ''}`} data-n="1">
                <h4>Submit</h4>
                <p>The student describes the problem and receives a reference number.</p>
              </div>
              <div className={`stage ${activeStage >= 2 ? 'on' : ''}`} data-n="2">
                <h4>Assign</h4>
                <p>Staff send it to the department that can fix it.</p>
              </div>
              <div className={`stage ${activeStage >= 3 ? 'on' : ''}`} data-n="3">
                <h4>Respond</h4>
                <p>Every reply stays on the record, visible to the student.</p>
              </div>
              <div className={`stage ${activeStage >= 4 ? 'on' : ''}`} data-n="4">
                <h4>Resolve</h4>
                <p>The case closes and remains searchable.</p>
              </div>
            </div>
            <div className="record box">
              <div className="rh">
                <p>CMP-2026-00267</p>
                <h2>Air conditioning not working in lab</h2>
              </div>
              <div className={`ev ${activeStage >= 1 ? 'on' : ''}`} data-n="1">
                <b className="new">Submitted</b>
                <p>The unit in the computer lab is not cooling.</p>
              </div>
              <div className={`ev ${activeStage >= 2 ? 'on' : ''}`} data-n="2">
                <b>Assigned</b>
                <p>Sent to Administration, category Infrastructure.</p>
              </div>
              <div className={`ev ${activeStage >= 3 ? 'on' : ''}`} data-n="3">
                <b className="warn">In progress</b>
                <p>A technician will inspect the unit.</p>
              </div>
              <div className={`ev ${activeStage >= 4 ? 'on' : ''}`} data-n="4">
                <b className="ok">Resolved</b>
                <p>Unit repaired. Case closed.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="sec alt" id="features">
        <div className="w">
          <h3>Every dot is a complaint</h3>
          <p>Regroup them to see where the work is piling up. Illustrative data.</p>
          <div className="tools tabs">
            <button className={`vw ${dotsMode === 'all' ? 'on' : ''}`} onClick={() => setDotsMode('all')}>
              All 240
            </button>
            <button className={`vw ${dotsMode === 'st' ? 'on' : ''}`} onClick={() => setDotsMode('st')}>
              By status
            </button>
            <button className={`vw ${dotsMode === 'dp' ? 'on' : ''}`} onClick={() => setDotsMode('dp')}>
              By department
            </button>
          </div>
          <canvas
            ref={dotsCanvasRef}
            id="dots"
            role="img"
            aria-label="240 sample complaints: 70 submitted, 96 in progress, 74 resolved"
          />
        </div>
      </div>

      {/* Text analysis demo */}
      <div className="sec">
        <div className="w">
          <h3>Type a problem. Watch it find its place.</h3>
          <input
            id="try"
            className="big"
            defaultValue="The wifi in the lab keeps dropping"
            aria-label="Describe a problem"
            onChange={handleInputChange}
          />
          <div className="out">
            <div>
              <p>Suggested category</p>
              <strong id="cat">{categoryResult}</strong>
            </div>
            <div>
              <p>Similar complaints</p>
              <div id="sim">
                <div className="line">
                  <span>{similarResult}</span>
                </div>
              </div>
            </div>
          </div>
          <p>A simple demo. The app uses its own text analysis.</p>
        </div>
      </div>

      {/* Roles section */}
      <div className="sec alt" id="roles">
        <div className="w">
          <h3>One system, three desks</h3>
          <div className="tools tabs">
            <button className={`dk ${selectedRole === 0 ? 'on' : ''}`} onClick={() => setSelectedRole(0)}>
              Student
            </button>
            <button className={`dk ${selectedRole === 1 ? 'on' : ''}`} onClick={() => setSelectedRole(1)}>
              Staff
            </button>
            <button className={`dk ${selectedRole === 2 ? 'on' : ''}`} onClick={() => setSelectedRole(2)}>
              Administrator
            </button>
          </div>
          <div className="deck">
            <motion.div
              className="win box"
              style={{
                transform: `translate(${(selectedRole - 0 + 3) % 3 * 40}px, ${-(selectedRole - 0 + 3) % 3 * 34}px) scale(${1 - (selectedRole - 0 + 3) % 3 * 0.03})`,
                zIndex: 3 - (selectedRole - 0 + 3) % 3,
                filter: `brightness(${1 - (selectedRole - 0 + 3) % 3 * 0.22})`,
              }}
              onClick={() => setSelectedRole(0)}
            >
              <div className="bt">My complaints</div>
              {sampleComplaints.map((item, i) => (
                <div key={i} className="line">
                  <span>{item.subject}</span>
                  <span className={item.statusClass}>{item.status}</span>
                </div>
              ))}
              <div className="field">Latest reply: a technician visit is planned.</div>
            </motion.div>
            <motion.div
              className="win box"
              style={{
                transform: `translate(${(selectedRole - 1 + 3) % 3 * 40}px, ${-(selectedRole - 1 + 3) % 3 * 34}px) scale(${1 - (selectedRole - 1 + 3) % 3 * 0.03})`,
                zIndex: 3 - (selectedRole - 1 + 3) % 3,
                filter: `brightness(${1 - (selectedRole - 1 + 3) % 3 * 0.22})`,
              }}
              onClick={() => setSelectedRole(1)}
            >
              <div className="bt">Complaint queue</div>
              {staffComplaints.map((item, i) => (
                <div key={i} className="line">
                  <span>{item.subject}</span>
                  <span className={item.statusClass}>{item.status}</span>
                </div>
              ))}
              <div className="field">Reply to the student and update the status.</div>
            </motion.div>
            <motion.div
              className="win box"
              style={{
                transform: `translate(${(selectedRole - 2 + 3) % 3 * 40}px, ${-(selectedRole - 2 + 3) % 3 * 34}px) scale(${1 - (selectedRole - 2 + 3) % 3 * 0.03})`,
                zIndex: 3 - (selectedRole - 2 + 3) % 3,
                filter: `brightness(${1 - (selectedRole - 2 + 3) % 3 * 0.22})`,
              }}
              onClick={() => setSelectedRole(2)}
            >
              <div className="bt">Analytics</div>
              {adminStats.map((item, i) => (
                <div key={i} className="line">
                  <span>{item.label}</span>
                  <span className={item.statusClass}>{item.value}</span>
                </div>
              ))}
              <div className="field">Export report as CSV. Manage users and categories.</div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* CTA section */}
      <div className="sec">
        <div className="w cta box">
          <div>
            <h3>Have something to report?</h3>
            <p>Sign in with your student account and get a reference number.</p>
          </div>
          <button className="p" onClick={() => router.push('/login')}>
            Submit a complaint
          </button>
        </div>
      </div>

      <footer className="w">
        <b><ResolveLogo size={20} /></b>
        <span>Complaint management for students and staff</span>
      </footer>
    </div>
  );
}
