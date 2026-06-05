import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  FileText,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Upload Once",
    description:
      "Upload your DOCX CV once. We store and parse it into a structured profile you can use for every application.",
  },
  {
    icon: Target,
    title: "Keyword Matching",
    description:
      "Our AI extracts every requirement from the job description and scores your CV against the ATS keywords.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Edits",
    description:
      "Get specific, honest text edits that incorporate missing keywords without fabricating experience.",
  },
  {
    icon: FileText,
    title: "Download Instantly",
    description:
      "Download your tailored CV as a properly formatted DOCX or PDF — ready to submit.",
  },
  {
    icon: TrendingUp,
    title: "Track Your Score",
    description:
      "See your match score before and after edits. Know exactly how competitive you are before applying.",
  },
  {
    icon: Zap,
    title: "Your Own API Key",
    description:
      "Bring your own OpenAI API key to remove rate limits and reduce costs. Or use the platform key.",
  },
];

const steps = [
  { step: "01", title: "Upload your CV", description: "Drop your DOCX file and we'll parse it automatically" },
  { step: "02", title: "Paste job description", description: "Copy the full job posting into our editor" },
  { step: "03", title: "AI analyzes the gap", description: "Get a match score and list of missing keywords" },
  { step: "04", title: "Download tailored CV", description: "Apply AI edits and export as DOCX or PDF" },
];

const pricing = [
  {
    name: "Starter",
    price: "Free",
    description: "Perfect for occasional job seekers",
    features: ["5 tailoring sessions/month", "Platform AI key", "DOCX download", "Basic match score"],
    cta: "Get started free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "For active job seekers",
    features: ["Unlimited sessions", "Bring your own API key", "PDF + DOCX download", "Detailed gap analysis", "Edit history"],
    cta: "Start Pro",
    highlighted: true,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">JOB_AGENT</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-24 max-w-6xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm px-4 py-2 rounded-full mb-8">
          <Sparkles className="w-4 h-4" />
          AI-powered CV tailoring in seconds
        </div>
        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight mb-6">
          Tailor your CV to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            every job
          </span>
          <br />in 60 seconds
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          Stop sending the same CV to every employer. JOB_AGENT uses AI to match your experience
          with job requirements and generates a tailored version — keyword-optimized and ATS-ready.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Start tailoring for free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 border border-gray-200 text-gray-700 px-8 py-4 rounded-xl text-lg font-medium hover:border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Sign in
          </Link>
        </div>

        {/* Score preview */}
        <div className="mt-16 max-w-3xl mx-auto bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 border border-gray-200">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-4xl font-bold text-red-500 mb-1">42%</div>
              <div className="text-sm text-gray-600">Before tailoring</div>
            </div>
            <div className="flex items-center justify-center">
              <ArrowRight className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <div className="text-4xl font-bold text-green-500 mb-1">87%</div>
              <div className="text-sm text-gray-600">After tailoring</div>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">Average improvement across 1,000+ sessions</p>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">How it works</h2>
          <p className="text-gray-600 text-center mb-12 max-w-xl mx-auto">
            Four simple steps from your existing CV to a perfectly tailored application.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {steps.map((s, idx) => (
              <div key={idx} className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-600">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">Everything you need</h2>
          <p className="text-gray-600 text-center mb-12 max-w-xl mx-auto">
            Built for job seekers who take their applications seriously.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="p-6 border border-gray-200 rounded-xl hover:border-blue-200 hover:bg-blue-50/30 transition-colors">
                <feature.icon className="w-8 h-8 text-blue-600 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">Simple pricing</h2>
          <p className="text-gray-600 text-center mb-12">Start free, upgrade when you need more.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pricing.map((plan, idx) => (
              <div
                key={idx}
                className={`p-8 rounded-2xl border-2 ${
                  plan.highlighted
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-200 bg-white"
                }`}
              >
                <h3 className={`text-xl font-bold mb-1 ${plan.highlighted ? "text-white" : "text-gray-900"}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-4xl font-bold ${plan.highlighted ? "text-white" : "text-gray-900"}`}>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className={plan.highlighted ? "text-blue-200" : "text-gray-500"}>
                      {plan.period}
                    </span>
                  )}
                </div>
                <p className={`text-sm mb-6 ${plan.highlighted ? "text-blue-100" : "text-gray-600"}`}>
                  {plan.description}
                </p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2 text-sm">
                      <CheckCircle
                        className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? "text-blue-200" : "text-green-500"}`}
                      />
                      <span className={plan.highlighted ? "text-blue-50" : "text-gray-700"}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`block text-center py-3 px-6 rounded-xl font-medium transition-colors ${
                    plan.highlighted
                      ? "bg-white text-blue-600 hover:bg-blue-50"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to land more interviews?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of job seekers who use JOB_AGENT to stand out.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Get started for free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">JOB_AGENT</span>
          </div>
          <p className="text-sm text-gray-500">© 2025 JOB_AGENT. Built with AI.</p>
        </div>
      </footer>
    </div>
  );
}
