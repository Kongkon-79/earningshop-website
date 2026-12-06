import ContactForm from "./_components/contact-form";

export default function ContactPage() {
  return (
    <main id="main-content" lang="bn" tabIndex={-1} className="scroll-mt-24 bg-[#f7f7ef] px-4 py-8 text-slate-900 focus:outline-none sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl space-y-5">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold leading-snug sm:text-3xl">যোগাযোগ করুন</h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">অর্ডার, অ্যাকাউন্ট বা ওয়েবসাইট নিয়ে প্রশ্ন থাকলে বার্তা পাঠান।</p>
        </header>
        <ContactForm />
      </div>
    </main>
  );
}
