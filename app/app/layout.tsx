import Sidebar from '@/components/Sidebar';
import AnimatedBackground from '@/components/AnimatedBackground';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Global Animated Background for all app pages - z-0 behind everything */}
      <AnimatedBackground />
      
      {/* Sidebar - z-50 on top */}
      <Sidebar />
      
      {/* Main content - z-10 above background */}
      <main className="relative z-10 ml-64 min-h-screen">
        <div className="text-white">
          {children}
        </div>
      </main>
    </>
  );
}
