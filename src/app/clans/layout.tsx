import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata = {
  title: "Study Clans",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="elevit-paper">
    <Navbar />
    {children}
    <Footer />
  </div>;
}
