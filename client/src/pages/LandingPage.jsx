import { Link } from 'react-router-dom';
import { ArrowRight, Layers, GitBranch, Code2, Download, ShieldCheck, Cpu } from 'lucide-react';
import Navbar from '../components/Navbar';

const features = [
  {
    icon: Cpu,
    title: 'Visual Stack Builder',
    desc: 'Configure frontend, backend, database, authentication, and folder architecture in a guided 5-step wizard.',
  },
  {
    icon: GitBranch,
    title: 'Dynamic Architecture Graph',
    desc: 'Inspect live React Flow diagrams showing how your UI, API routes, middleware, controllers, and MongoDB connect.',
  },
  {
    icon: Code2,
    title: 'Real Code Preview',
    desc: 'Browse the generated file tree, inspect source files, package.json, .env.example, and README before exporting.',
  },
  {
    icon: Download,
    title: 'Production-Ready ZIP',
    desc: 'Export a complete, installable MERN repository with matching client/server endpoints and documentation.',
  },
  {
    icon: ShieldCheck,
    title: 'Security Built In',
    desc: 'JWT authentication, bcrypt password hashing, Helmet headers, CORS, and Zod validation out of the box.',
  },
  {
    icon: Layers,
    title: 'Modular Templates',
    desc: 'Clean MVC or feature-based separation with zero placeholder stubs for selected features.',
  },
];

const stack = ['React 18', 'Vite', 'Tailwind CSS', 'Zustand', 'React Flow', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT'];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-xs font-medium text-blue-500 mb-6">
            Visual MERN Architecture & Boilerplate Generator
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl mx-auto leading-tight">
            Design your stack. Generate your code. Ship faster.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            StackForge turns your application requirements into a visualized MERN architecture, connected source code, and an installable ZIP repository.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 transition"
            >
              Start Building <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Sign In
            </Link>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-slate-200 dark:border-slate-800/80">
          <h2 className="text-2xl font-semibold text-center mb-10">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Configure Stack', desc: 'Select your project metadata, MERN technologies, and core features.' },
              { step: '02', title: 'Visualize & Preview', desc: 'Inspect the generated React Flow architecture and browse every source file.' },
              { step: '03', title: 'Export & Run', desc: 'Download the ZIP, install dependencies, and start your full-stack app.' },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                <span className="text-xs font-mono text-blue-500 font-semibold">{item.step}</span>
                <h3 className="text-lg font-semibold mt-2">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-slate-200 dark:border-slate-800/80">
          <h2 className="text-2xl font-semibold text-center mb-10">Built for Engineering Teams</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 hover:border-blue-500/40 transition">
                  <div className="w-10 h-10 rounded-lg bg-blue-600/10 text-blue-500 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-slate-200 dark:border-slate-800/80 text-center">
          <h2 className="text-xl font-semibold mb-6">Supported Technology Stack</h2>
          <div className="flex flex-wrap justify-center gap-2.5">
            {stack.map((tech) => (
              <span
                key={tech}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-sm text-slate-500">
        StackForge — Visual MERN Architecture & Boilerplate Generator
      </footer>
    </div>
  );
}
