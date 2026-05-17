import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import {
  Brain,
  ArrowRight,
  CheckCircle,
  MessageSquare,
  Eye,
  TrendingUp,
  Cpu,
  Network,
  Sparkles,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'AI & Machine Learning Solutions | Kenya & East Africa',
  description:
    'Custom AI and machine learning solutions for businesses in Kenya and East Africa. LLM integration, computer vision, NLP, intelligent automation, and multi-agent AI systems. Built with Claude, GPT-4, PyTorch, and LangChain.',
  keywords: [
    'AI solutions Kenya',
    'machine learning East Africa',
    'LLM integration Kenya',
    'GPT-4 Claude API Africa',
    'computer vision Kenya',
    'NLP solutions East Africa',
    'intelligent automation Kenya',
    'AI agents Africa',
    'predictive AI Kenya',
    'generative AI solutions East Africa',
    'RAG systems Kenya',
    'AI consulting Nairobi',
  ],
  openGraph: {
    title: 'AI & Machine Learning Solutions — Vix Technologies',
    description:
      'LLM integration, computer vision, intelligent automation, and AI agent systems for forward-thinking businesses in East Africa and globally.',
    url: `${SITE_URL}/solutions/ai-ml-solutions`,
    siteName: 'Vix Technologies',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Vix Technologies AI & ML Solutions' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI & Machine Learning Solutions — Vix Technologies',
    description:
      'Custom LLM integrations, computer vision, NLP, and AI agent systems for businesses across East Africa.',
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  alternates: {
    canonical: `${SITE_URL}/solutions/ai-ml-solutions`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const offerings = [
  {
    icon: MessageSquare,
    title: 'LLM Integration & Fine-tuning',
    description:
      'Integrate powerful language models like Claude, GPT-4, and Gemini into your products. Fine-tune models on your proprietary data for domain-specific excellence.',
    tags: ['Claude API', 'OpenAI', 'Gemini', 'Fine-tuning'],
  },
  {
    icon: Eye,
    title: 'Computer Vision',
    description:
      'Object detection, image classification, facial recognition, and document processing. Deploy vision AI at the edge or in the cloud.',
    tags: ['YOLO', 'TensorFlow', 'OpenCV', 'PyTorch'],
  },
  {
    icon: Brain,
    title: 'Custom ML Models',
    description:
      'End-to-end machine learning development — from data preparation and model training to deployment and monitoring in production.',
    tags: ['Scikit-learn', 'XGBoost', 'PyTorch', 'MLflow'],
  },
  {
    icon: Sparkles,
    title: 'Intelligent Automation',
    description:
      'AI-powered automation that handles repetitive tasks, processes documents, routes requests, and makes decisions — freeing your team for higher-value work.',
    tags: ['RPA', 'Document AI', 'Process Mining', 'Agents'],
  },
  {
    icon: TrendingUp,
    title: 'Predictive & Prescriptive AI',
    description:
      'Go beyond dashboards. Build AI systems that predict what will happen and prescribe what actions to take — before problems arise.',
    tags: ['Forecasting', 'Optimization', 'Simulation', 'Reinforcement Learning'],
  },
  {
    icon: Network,
    title: 'AI Agent Systems',
    description:
      'Multi-agent AI systems that reason, plan, and execute complex workflows autonomously. Built with the latest agentic AI frameworks.',
    tags: ['LangChain', 'CrewAI', 'AutoGen', 'RAG'],
  },
];

const capabilities = [
  {
    title: 'Natural Language Processing',
    items: [
      'Sentiment analysis',
      'Named entity recognition',
      'Text summarization',
      'Language translation',
      'Chatbot development',
      'Document intelligence',
    ],
  },
  {
    title: 'Computer Vision',
    items: [
      'Object detection & tracking',
      'Image classification',
      'OCR & document parsing',
      'Defect detection',
      'Facial recognition',
      'Medical image analysis',
    ],
  },
  {
    title: 'Predictive Analytics',
    items: [
      'Demand forecasting',
      'Churn prediction',
      'Risk scoring',
      'Anomaly detection',
      'Price optimization',
      'Recommendation systems',
    ],
  },
  {
    title: 'Generative AI',
    items: [
      'Custom LLM applications',
      'RAG systems',
      'AI content generation',
      'Code generation tools',
      'Image & media generation',
      'Multi-modal AI apps',
    ],
  },
];

const aiStack = [
  { category: 'LLM Providers', items: ['Anthropic Claude', 'OpenAI GPT-4', 'Google Gemini', 'Llama 3'] },
  { category: 'ML Frameworks', items: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'XGBoost'] },
  { category: 'AI Infrastructure', items: ['MLflow', 'Weights & Biases', 'Ray', 'Kubernetes'] },
  { category: 'Agent Frameworks', items: ['LangChain', 'CrewAI', 'AutoGen', 'LlamaIndex'] },
];

const futureAI = [
  {
    icon: Cpu,
    title: 'Edge AI Deployment',
    description: 'Running AI models directly on devices — phones, cameras, sensors — for ultra-low latency and offline capability.',
  },
  {
    icon: Network,
    title: 'Multi-Agent Orchestration',
    description: 'Coordinating multiple specialized AI agents working together to solve complex, multi-step business problems autonomously.',
  },
  {
    icon: Zap,
    title: 'Real-time AI Inference',
    description: 'Sub-millisecond AI predictions embedded directly into your business workflows and customer-facing applications.',
  },
];

export default function AiMlSolutionsPage() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative py-24 bg-gray-950 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(157,78,221,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(157,78,221,0.15) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-1/2 left-1/3 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-pink-600/10 rounded-full blur-3xl" />

        <Container className="relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-6">
              <Brain size={14} />
              AI & Machine Learning Solutions
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              The Future of Business{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                Is Intelligent
              </span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 leading-relaxed">
              AI is no longer a competitive advantage — it&apos;s a competitive
              necessity. We help forward-thinking businesses harness the full
              power of artificial intelligence to automate, predict, and
              innovate at scale.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-600/25"
              >
                Explore AI Solutions
                <ArrowRight size={18} />
              </Link>
              <Link
                href="#capabilities"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-gray-700 text-gray-300 font-semibold hover:border-purple-500 hover:text-purple-400 transition-colors"
              >
                View Capabilities
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Offerings */}
      <section className="py-24 bg-white">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              AI Solutions We Build
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              From intelligent chatbots to autonomous agent systems — we
              deploy AI where it creates the most business value.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {offerings.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4">
                    <Icon size={22} className="text-purple-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-md bg-purple-50 text-purple-600 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="py-24 bg-gray-950">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Full-Spectrum AI Capabilities
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Deep expertise across all major AI domains.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((cap) => (
              <div
                key={cap.title}
                className="p-6 rounded-2xl bg-white/5 border border-white/10"
              >
                <h4 className="text-white font-semibold mb-4">
                  {cap.title}
                </h4>
                <ul className="space-y-2">
                  {cap.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-gray-400 text-sm"
                    >
                      <CheckCircle size={13} className="text-purple-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Future of AI */}
      <section className="py-24 bg-white">
        <Container>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 border border-purple-200 text-purple-600 text-sm font-medium mb-4">
              <Sparkles size={14} />
              Where We&apos;re Headed
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Building for the AI-Native Future
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              We don&apos;t just implement today&apos;s AI — we architect systems
              ready for what&apos;s coming next.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {futureAI.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-8 rounded-2xl bg-gradient-to-b from-purple-50 to-white border border-purple-100 text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-purple-600 flex items-center justify-center mx-auto mb-4">
                    <Icon size={28} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Tech Stack */}
      <section className="py-24 bg-gray-950">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Our AI Stack
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiStack.map((stack) => (
              <div
                key={stack.category}
                className="p-6 rounded-2xl bg-white/5 border border-white/10"
              >
                <h4 className="text-white font-semibold mb-4">
                  {stack.category}
                </h4>
                <ul className="space-y-2">
                  {stack.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-gray-400 text-sm"
                    >
                      <CheckCircle size={13} className="text-purple-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
        <Container>
          <div className="text-center max-w-2xl mx-auto">
            <Brain size={40} className="text-white mx-auto mb-4 opacity-80" />
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Make Your Business Intelligent?
            </h2>
            <p className="text-purple-100 mb-8">
              Book a free AI strategy session. We&apos;ll identify the highest-ROI
              AI opportunities in your business and show you exactly how to
              capture them.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-purple-600 font-semibold hover:bg-purple-50 transition-colors"
            >
              Book Free AI Strategy Session
              <ArrowRight size={18} />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}