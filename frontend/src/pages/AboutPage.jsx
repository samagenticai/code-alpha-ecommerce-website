import React from 'react';
import { ArrowRight, Award, ShieldCheck, Sparkles, Truck } from '../components/Icons';

const principles = [
  {
    icon: Sparkles,
    title: 'Thoughtful curation',
    text: 'Fewer, better products so your shortlist feels clear and confident.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest quality',
    text: 'Transparent details, verified materials, and products built for daily use.',
  },
  {
    icon: Truck,
    title: 'Considered delivery',
    text: 'Careful packing and trackable dispatch from checkout to your door.',
  },
  {
    icon: Award,
    title: 'Made to last',
    text: 'Products chosen for a long useful life, not just a first impression.',
  },
];

export function AboutPage({ onNavigate }) {
  return (
    <div className="mx-auto max-w-[1180px] text-[#1c2421]">
      <section className="grid min-h-[500px] items-center gap-10 py-12 sm:gap-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#e86f56]">The NovaCart standard</span>
          <h1 className="mt-3 max-w-[540px] font-display text-[clamp(3rem,5.5vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.055em] text-[#17201c]">
            Better things for <em className="not-italic text-[#e86f56]">everyday living.</em>
          </h1>
          <p className="mt-5 max-w-[470px] text-base leading-7 text-[#59635e] sm:text-[1.05rem]">
            NovaCart is a considered collection of technology, tools, and essentials chosen for the way they look, work, and last.
          </p>
          <button onClick={() => onNavigate('/shop')} className="mt-7 inline-flex items-center justify-center gap-2 rounded-md bg-[#e86f56] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_18px_rgba(232,111,86,0.2)] transition hover:-translate-y-0.5 hover:bg-[#cf5942]">
            <span>Explore the collection</span><ArrowRight size={18} className="shrink-0" />
          </button>
        </div>
        <div className="relative rotate-2 rounded-[14px] bg-[#e8ebe4] p-3 shadow-[0_24px_60px_rgba(29,37,32,0.15)] transition duration-300 hover:rotate-0">
          <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&auto=format&fit=crop&q=85" alt="NovaCart studio workspace" className="aspect-[1.15/1] w-full rounded-[9px] object-cover saturate-[0.78]" />
          <span className="absolute bottom-7 right-[-1rem] inline-flex items-center gap-2 rounded-md border border-[#e4e6e1] bg-white px-3 py-2 text-xs font-bold text-[#17201c] shadow-[0_14px_30px_rgba(29,37,32,0.1)]"><Sparkles size={15} className="shrink-0 text-[#e86f56]" /> Curated with intention</span>
        </div>
      </section>

      <section className="border-t border-[#e4e6e1] py-14 sm:py-20">
        <div className="grid items-center gap-10 sm:gap-16 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#e86f56]">A quieter way to shop</span>
            <h2 className="mt-2 max-w-[560px] font-display text-4xl font-extrabold leading-tight tracking-[-0.045em] text-[#17201c] sm:text-5xl">Less noise. More things worth keeping.</h2>
            <p className="mt-5 max-w-[570px] leading-7 text-[#59635e]">Founded in 2026, NovaCart began with a simple belief: online shopping should help you make better decisions, not more decisions.</p>
            <p className="mt-4 max-w-[570px] leading-7 text-[#59635e]">Every product earns its place through design, performance, and real usefulness. From the keyboard you type on to the headphones that shape your day, these are objects made to become part of your routine.</p>
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#e4e6e1] pt-6">
              <div><strong className="block font-display text-3xl font-extrabold tracking-[-0.04em] text-[#17201c]">100%</strong><span className="mt-1 block max-w-[110px] text-[0.7rem] leading-tight text-[#87908a]">Authenticity guarantee</span></div>
              <div><strong className="block font-display text-3xl font-extrabold tracking-[-0.04em] text-[#17201c]">4.9/5</strong><span className="mt-1 block max-w-[110px] text-[0.7rem] leading-tight text-[#87908a]">Verified customer rating</span></div>
              <div><strong className="block font-display text-3xl font-extrabold tracking-[-0.04em] text-[#17201c]">48h</strong><span className="mt-1 block max-w-[110px] text-[0.7rem] leading-tight text-[#87908a]">Priority dispatch</span></div>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl bg-[#eef0ea]"><img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80" alt="NovaCart design studio" className="aspect-square w-full object-cover saturate-[0.7] transition duration-500 hover:scale-[1.035]" /></div>
        </div>
      </section>

      <section className="border-t border-[#e4e6e1] py-14 sm:py-20">
        <div className="mb-8 sm:flex sm:items-end sm:justify-between sm:gap-8">
          <div><span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#e86f56]">What guides us</span><h2 className="mt-2 max-w-[500px] font-display text-4xl font-extrabold leading-tight tracking-[-0.04em] text-[#17201c] sm:text-5xl">A standard you can feel in every detail.</h2></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({ icon: Icon, title, text }) => (
            <article key={title} className="min-h-[220px] rounded-[10px] border border-[#e4e6e1] bg-white p-5 shadow-[0_1px_2px_rgba(29,37,32,0.05)] transition duration-300 hover:-translate-y-1 hover:border-[#efb0a2] hover:shadow-[0_14px_30px_rgba(29,37,32,0.1)]">
              <div className="mb-9 inline-flex h-[42px] w-[42px] items-center justify-center rounded-[9px] bg-[#fff0eb] text-[#e86f56]"><Icon size={21} className="shrink-0" /></div>
              <h3 className="font-display text-base font-bold text-[#17201c]">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-[#59635e]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mb-12 flex flex-col gap-6 rounded-xl bg-[#17201c] px-6 py-8 shadow-[0_14px_30px_rgba(29,37,32,0.1)] sm:mb-20 sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-10">
        <div><span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#ffad9b]">Find your next favourite</span><h3 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">Ready to experience the NovaCart standard?</h3><p className="mt-2 text-sm text-[#b8c0ba]">Browse our catalog or explore our latest curated releases.</p></div>
        <button onClick={() => onNavigate('/shop')} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#e86f56] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#cf5942]"><span>Start Shopping</span><ArrowRight size={18} className="shrink-0" /></button>
      </section>
    </div>
  );
}
