import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getSession, roleOf } from "@/lib/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const user = session && !session.user.isSuspended ? { name: session.user.name, email: session.user.email, image: session.user.image, role: roleOf(session.user) } : null;
  return (
    <>
      <Navbar user={user} />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
    </>
  );
}
