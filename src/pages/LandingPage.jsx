import React from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics } from '../utils/queuePredictor';
import {
  ArrowRight,
  Clock,
  Ticket,
  UtensilsCrossed,
  CheckCircle2,
  ChefHat
} from 'lucide-react';

export default function LandingPage({ onOpenAuth }) {
  const { orders, menuItems, kitchenSlots } = useApp();

  const metrics = calculateQueueMetrics(orders, null, kitchenSlots);
  const featuredItems = menuItems
    .filter((item) => item.available !== false)
    .sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F6F7F4] text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#163A2E] text-white flex items-center justify-center font-extrabold text-sm tracking-tight">
              QB
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">
              QueueBite
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How it works
            </a>
            <a href="#menu" className="hover:text-slate-900 transition-colors">
              Menu
            </a>
            <a href="#queue" className="hover:text-slate-900 transition-colors">
              Live Queue
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 text-sm font-semibold bg-[#163A2E] hover:bg-[#1E4D3D] text-white rounded-xl transition-colors"
            >
              Register
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Order from your campus canteen without waiting in line.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Check today&apos;s menu, place your order in seconds, see your live wait time, and pick up your food right when your token is called at Counter 1.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-6 py-3.5 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>Create account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm rounded-xl border border-slate-200 transition-colors"
                >
                  Sign in
                </button>
              </div>
            </div>

            {/* Live Queue Snapshot Card */}
            <div id="queue" className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Right now</p>
                    <h2 className="text-lg font-bold text-slate-900">
                      Canteen Queue
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Open
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F6F7F4]">
                    <p className="text-xs font-medium text-slate-500 mb-1">Est. wait</p>
                    <p className="text-3xl font-bold text-[#163A2E]">
                      ~{metrics.estimatedWaitMinutes}
                      <span className="text-sm font-medium text-slate-500 ml-1">min</span>
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F6F7F4]">
                    <p className="text-xs font-medium text-slate-500 mb-1">Active orders</p>
                    <p className="text-3xl font-bold text-slate-900">
                      {metrics.activeQueueCount}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Now preparing</span>
                    <span className="font-semibold text-slate-900">
                      {metrics.currentServingToken}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Traffic</span>
                    <span className="font-semibold text-slate-900">
                      {metrics.rushStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Pickup point</span>
                    <span className="font-semibold text-slate-900">Counter 1</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-white border-y border-slate-200/80 py-14 sm:py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                How it works
              </h2>
              <p className="text-base text-slate-600">
                Simple ordering for both students and canteen staff.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: UtensilsCrossed,
                  title: '1. Choose your food',
                  desc: 'Browse fresh vegetarian dishes, filter by budget or prep time, and add items to your cart.'
                },
                {
                  icon: Ticket,
                  title: '2. Get your token',
                  desc: 'Online and counter walk-in orders share one fair FIFO queue with sequential token numbers.'
                },
                {
                  icon: Clock,
                  title: '3. Pick up on time',
                  desc: 'Track live status updates and walk over to Counter 1 once your order is marked ready.'
                }
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="p-6 rounded-2xl bg-[#F6F7F4] border border-slate-200/70 space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#E8F2ED] text-[#163A2E] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Menu Preview */}
        <section id="menu" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                On the menu today
              </h2>
              <p className="text-base text-slate-600">
                Sign in to place an order.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="text-sm font-semibold text-[#163A2E] hover:underline flex items-center gap-1"
            >
              <span>Order now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-medium text-slate-700 shadow-xs inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {item.prepTimeMinutes} min
                    </span>
                  </div>

                  <div className="p-5 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-base text-slate-900">
                        {item.name}
                      </h3>
                      <span className="font-bold text-base text-slate-900 shrink-0">
                        ₹{item.price}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="w-full py-2.5 px-4 bg-[#E8F2ED] hover:bg-[#163A2E] text-[#163A2E] hover:text-white font-semibold text-sm rounded-xl transition-colors"
                  >
                    Sign in to order
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="bg-[#163A2E] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready for your next break?
              </h2>
              <p className="text-base text-emerald-100/85 leading-relaxed">
                Create a student or staff account in under a minute.
              </p>
              <div className="flex flex-wrap gap-5 pt-1 text-sm text-emerald-100/90">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  Student ordering
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4 text-emerald-300" />
                  Staff kitchen board
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-6 py-3 bg-white hover:bg-emerald-50 text-[#163A2E] font-semibold text-sm rounded-xl transition-colors"
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl border border-white/20 transition-colors"
              >
                Sign in
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
          <p className="font-semibold text-slate-700">QueueBite</p>
          <p>Campus Canteen Ordering &amp; Live Queue</p>
        </div>
      </footer>
    </div>
  );
}
