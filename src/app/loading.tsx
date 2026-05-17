import Image from 'next/image';
import { LOGO } from '@/lib/constants/config';

export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        {/* Animated logo */}
        <div className="relative">
          <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 animate-pulse"
            style={{ border: '2px solid white' }}
          >
            <Image
              src={LOGO.roundw}
              alt={LOGO.title}
              width={56}
              height={56}
              className="rounded-full object-cover"
            />
          </div>
          {/* Ping ring */}
          <div className="absolute inset-0 rounded-full border border-primary/40 animate-ping" />
        </div>

        {/* Bouncing dots */}
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>

        <p className="text-gray-600 text-xs tracking-widest uppercase">
          Loading
        </p>
      </div>
    </div>
  );
}