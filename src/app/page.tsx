import { Hero } from '@/components/home/Hero';
import { ServiceCards } from '@/components/home/ServiceCards';
import { WhyVix } from '@/components/home/WhyVix';
import { HowWeWork } from '@/components/home/HowWeWork';
import { Industries } from '@/components/home/Industries';

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServiceCards />
      <WhyVix />
      <HowWeWork />
      <Industries />
    </>
  );
}